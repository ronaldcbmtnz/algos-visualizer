"""Estilo común de los videos de algosMATCOM (T31; REQ-5.1, RNF-7; guía visual §7).

Toda escena empieza con ``from estilo import *`` y hereda de ``AlgosScene``. Así los videos usan
la misma paleta, las mismas fuentes y las mismas señales de estado que la web:

- **Paleta:** se lee de ``src/styles/palette.json`` (tema claro, porque el video no cambia de
  tema). Nunca se escribe un color a mano.
- **Fuentes:** Atkinson Hyperlegible Next para la prosa y JetBrains Mono para valores y código,
  registradas desde ``manim/fuentes/``. Las fórmulas van con ``MathTex``.
- **Estados:** ``Cell`` dibuja cada estado con su color y su señal redundante, igual que
  ``StateMark`` en la web (guía visual §3).
- **Narración:** no hay voz (REQ-5.6); ``AlgosScene.say`` escribe el texto en pantalla y lo deja
  el tiempo justo para leerlo.
- **Identidad:** ``AlgosScene.end_card`` cierra cada video con la cortinilla «algosMATCOM».
"""

from __future__ import annotations

import json
import math
import re
import textwrap
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from pathlib import Path
from typing import Literal, Self, get_args
from xml.sax.saxutils import escape

import manimpango
import numpy as np
from manim import (
    BOLD,
    DOWN,
    LEFT,
    ORIGIN,
    RIGHT,
    UP,
    AnimationGroup,
    Circle,
    Create,
    CubicBezier,
    DashedLine,
    DashedVMobject,
    FadeIn,
    FadeOut,
    GrowFromCenter,
    LaggedStart,
    Line,
    ManimColor,
    MarkupText,
    MathTex,
    Mobject,
    Rectangle,
    RoundedRectangle,
    Scene,
    Square,
    Tex,
    Text,
    VGroup,
    VMobject,
    config,
)

# --------------------------------------------------------------------------------------------
# Rutas
# --------------------------------------------------------------------------------------------

MANIM_DIR = Path(__file__).resolve().parent
REPO_DIR = MANIM_DIR.parent
PALETTE_PATH = REPO_DIR / "src" / "styles" / "palette.json"
FONTS_DIR = MANIM_DIR / "fuentes"

# --------------------------------------------------------------------------------------------
# Paleta (fuente única: palette.json)
# --------------------------------------------------------------------------------------------

_PALETTE = json.loads(PALETTE_PATH.read_text(encoding="utf-8"))
_THEME = _PALETTE["themes"]["light"]

PAPER = ManimColor(_THEME["paper"])
SURFACE = ManimColor(_THEME["surface"])
SUNKEN = ManimColor(_THEME["sunken"])
INK = ManimColor(_THEME["ink"])
INK_MUTED = ManimColor(_THEME["inkMuted"])
LINE = ManimColor(_THEME["line"])
LINE_STRONG = ManimColor(_THEME["lineStrong"])
OUTLINE = ManimColor(_THEME["outline"])
PRIMARY = ManimColor(_THEME["primary"])
ON_PRIMARY = ManimColor(_THEME["onPrimary"])

StateName = Literal[
    "current", "comparing", "frontier", "visited", "accepted", "conflict", "discarded", "hint"
]


@dataclass(frozen=True)
class StateStyle:
    """Color de un estado, el color del texto encima y su nombre visible en las leyendas."""

    fill: ManimColor
    on: ManimColor
    label: str


STATES: dict[StateName, StateStyle] = {
    name: StateStyle(
        fill=ManimColor(_PALETTE["states"][name]["light"]["fill"]),
        on=ManimColor(_PALETTE["states"][name]["light"]["on"]),
        label=_PALETTE["states"][name]["label"],
    )
    for name in get_args(StateName)
}

# --------------------------------------------------------------------------------------------
# Fuentes
# --------------------------------------------------------------------------------------------

FONT_SANS = "Atkinson Hyperlegible Next"
FONT_MONO = "JetBrains Mono"

_FONT_FILES = {
    FONT_SANS: FONTS_DIR / "atkinson-hyperlegible-next" / "AtkinsonHyperlegibleNext-Variable.ttf",
    FONT_MONO: FONTS_DIR / "jetbrains-mono" / "JetBrainsMono-Variable.ttf",
}


def _register_fonts() -> None:
    """Registra las fuentes del proyecto; sin ellas, Pango usaría otra fuente sin avisar."""
    for family, path in _FONT_FILES.items():
        if not path.is_file():
            raise FileNotFoundError(f"Falta la fuente «{family}» en {path} (ver docs/guia-manim.md).")
        if not manimpango.register_font(str(path)):
            raise RuntimeError(f"No se pudo registrar la fuente «{family}» ({path}).")
    missing = [family for family in _FONT_FILES if family not in manimpango.list_fonts()]
    if missing:
        raise RuntimeError(f"Pango no encuentra las fuentes: {', '.join(missing)}.")


_register_fonts()

# Escala tipográfica (font_size de Manim). A 1280×720, 1 punto ≈ 1,33 px; con el video a 700 px
# de ancho en la página, MIN_SIZE se ve a unos 16 px, el mínimo legible.
TITLE_SIZE = 60
HEADING_SIZE = 44
BODY_SIZE = 34
SMALL_SIZE = 26
MIN_SIZE = 22

# Valores por defecto: todo texto nace con la fuente y la tinta del proyecto.
Text.set_default(font=FONT_SANS, color=INK, font_size=BODY_SIZE)
MarkupText.set_default(font=FONT_SANS, color=INK, font_size=BODY_SIZE)
MathTex.set_default(color=INK)
Tex.set_default(color=INK)

# --------------------------------------------------------------------------------------------
# Lienzo: fondo de papel y márgenes de seguridad del 5 % (guía visual §7)
# --------------------------------------------------------------------------------------------

config.background_color = PAPER

SAFE_X = config.frame_width * 0.05
SAFE_Y = config.frame_height * 0.05
SAFE_WIDTH = config.frame_width - 2 * SAFE_X
SAFE_HEIGHT = config.frame_height - 2 * SAFE_Y

# Grosores de trazo: 1 unidad de stroke_width ≈ 0,9 px a 720p. Son los de StateMark (1,5 y
# 3 px a 44 px de celda) escalados a una celda de 1 unidad (90 px).
STROKE = 3.0
STROKE_CURRENT = 6.0


def fit_safe(mobject: Mobject, *, width: float = SAFE_WIDTH, height: float = SAFE_HEIGHT) -> Mobject:
    """Reduce ``mobject`` si no cabe en el área segura (nunca lo agranda)."""
    factor = min(1.0, width / max(mobject.width, 1e-6), height / max(mobject.height, 1e-6))
    return mobject.scale(factor)


# --------------------------------------------------------------------------------------------
# Texto
# --------------------------------------------------------------------------------------------


# Atkinson Hyperlegible Next no trae el alfabeto griego (solo π y Ω), y Pango no sabe tomar los
# glifos que faltan de otra fuente: sin esto, «α-β» saldría como cajas con el código del carácter.
_GREEK_NOT_IN_SANS = re.compile(r"[Ͱ-ΨΪ-ορ-Ͽ]+")


def text(content: str, *, size: float = BODY_SIZE, color: ManimColor = INK, bold: bool = False) -> Text:
    """Prosa con Atkinson Hyperlegible Next; las letras griegas que no tiene, con JetBrains Mono."""
    weight = BOLD if bold else "NORMAL"
    if not _GREEK_NOT_IN_SANS.search(content):
        return Text(content, font=FONT_SANS, font_size=size, color=color, weight=weight)
    markup = _GREEK_NOT_IN_SANS.sub(
        lambda m: f'<span font_family="{FONT_MONO}">{m.group(0)}</span>', escape(content)
    )
    return MarkupText(markup, font=FONT_SANS, font_size=size, color=color, weight=weight)


def mono(content: str, *, size: float = BODY_SIZE, color: ManimColor = INK, bold: bool = False) -> Text:
    """Valores, índices y código con JetBrains Mono."""
    return Text(content, font=FONT_MONO, font_size=size, color=color, weight=BOLD if bold else "NORMAL")


def wrap(content: str, width: int = 52) -> str:
    """Parte un texto en líneas de como mucho ``width`` caracteres (Text no ajusta solo).

    Las líneas salen equilibradas: con las mismas que haría falta, todas de longitud parecida,
    para que no quede una palabra sola en la última.

    >>> wrap("Al terminar, m = 11 es el máximo. Nunca volvimos atrás.")
    'Al terminar, m = 11 es el\\nmáximo. Nunca volvimos atrás.'
    """
    lines = textwrap.wrap(content, width=width, break_long_words=False)
    target = math.ceil(len(content) / len(lines)) if lines else width
    while target < width:
        balanced = textwrap.wrap(content, width=target, break_long_words=False)
        if len(balanced) <= len(lines):
            return "\n".join(balanced)
        target += 1
    return "\n".join(lines)


def highlight(target: Mobject, *, pad: float = 0.08) -> Rectangle:
    """Fondo de marcador del estado «pista» detrás de un texto (su única forma permitida)."""
    marker = Rectangle(
        width=target.width + 2 * pad,
        height=target.height + 2 * pad,
        stroke_width=0,
        fill_color=STATES["hint"].fill,
        fill_opacity=1,
    )
    return marker.move_to(target).set_z_index(target.z_index - 1)


# --------------------------------------------------------------------------------------------
# Celdas con estado (las mismas señales que StateMark en la web)
# --------------------------------------------------------------------------------------------

CELL_SIDE = 1.0
CELL_GAP = 0.1
CELL_FONT_SIZE = 32


def _hatch(side: float, spacing: float, color: ManimColor) -> VGroup:
    """Rayado diagonal (estado «visitado») recortado a un cuadrado de lado ``side``."""
    half = side / 2
    lines = VGroup()
    # Rectas x − y = c con pendiente 1, cortadas contra el cuadrado [−half, half]².
    steps = math.floor(2 * half / spacing)
    for k in range(-steps, steps + 1):
        c = k * spacing
        start = (max(-half, -half + c), max(-half, -half - c), 0)
        end = (min(half, half + c), min(half, half - c), 0)
        if math.dist(start, end) > 1e-3:
            lines.add(Line(start, end, stroke_width=3.0, stroke_color=color))
    return lines


def _cross(size: float, color: ManimColor, width: float) -> VGroup:
    """Aspa ✕ dibujada con trazos (no depende de que la fuente tenga el glifo)."""
    h = size / 2
    return VGroup(
        Line((-h, -h, 0), (h, h, 0), stroke_width=width, stroke_color=color),
        Line((-h, h, 0), (h, -h, 0), stroke_width=width, stroke_color=color),
    )


def _hatch_circle(radius: float, spacing: float, color: ManimColor) -> VGroup:
    """Rayado diagonal (estado «visitado») recortado a un círculo de radio ``radius``."""
    lines = VGroup()
    # Rectas x − y = c: con u = x + y, el corte con x² + y² = r² da u = ±√(2r² − c²).
    steps = math.floor(math.sqrt(2) * radius / spacing)
    for k in range(-steps, steps + 1):
        c = k * spacing
        s = math.sqrt(max(0.0, 2 * radius**2 - c**2))
        if s > 1e-3:
            start = ((-s + c) / 2, (-s - c) / 2, 0)
            end = ((s + c) / 2, (s - c) / 2, 0)
            lines.add(Line(start, end, stroke_width=3.0, stroke_color=color))
    return lines


class _StateMark(VGroup):
    """Base de ``Cell`` y ``Node``: una forma con su valor y las señales de estado de la web.

    - sin estado: superficie con contorno ``lineStrong``;
    - con estado: su color, contorno ``outline`` y el texto en su color ``on``;
    - «actual»: borde de tinta grueso;
    - «visitado»: rayado diagonal;
    - «aceptado»: trazo doble;
    - «conflicto»: insignia ✕ en la esquina;
    - «descartado»: contorno discontinuo y opacidad del 50 %.

    La estructura interna no cambia con el estado (solo colores y opacidades), así que
    ``self.play(mark.animate.set_state("current"))`` anima el cambio sin saltos.
    """

    def _build(
        self,
        shape: VMobject,
        dashed: VMobject,
        hatch: VGroup,
        inner: VMobject,
        value: str | int,
        font_size: float,
        badge_at: np.ndarray,
        size: float,
        state: StateName | None,
    ) -> None:
        self.state: StateName | None = None
        self.shape = shape
        self.dashed = dashed
        self.hatch = hatch
        self.inner = inner
        self.font_size = font_size
        self.label = mono(str(value), size=font_size, bold=True).move_to(shape)
        badge_disc = Circle(radius=size * 0.2, fill_color=SURFACE, fill_opacity=1, stroke_color=INK)
        self.badge = VGroup(badge_disc, _cross(size * 0.16, INK, STROKE)).move_to(badge_at)
        VGroup.__init__(self, shape, hatch, inner, dashed, self.label, self.badge)
        self.set_state(state)

    def set_state(self, state: StateName | None) -> Self:
        """Cambia el estado; devuelve la figura para encadenar (y para ``.animate``)."""
        if state == "hint":
            raise ValueError("El estado «pista» solo se usa como fondo de texto: usa highlight().")
        self.state = state
        style = STATES[state] if state is not None else None
        fill = style.fill if style else SURFACE
        border = INK if state == "current" else (OUTLINE if style else LINE_STRONG)
        discarded = state == "discarded"

        self.shape.set_fill(fill, opacity=1)
        self.shape.set_stroke(
            border, width=STROKE_CURRENT if state == "current" else STROKE, opacity=0 if discarded else 1
        )
        self.dashed.set_stroke(OUTLINE, width=STROKE, opacity=1 if discarded else 0)
        self.hatch.set_stroke(opacity=0.35 if state == "visited" else 0)
        self.inner.set_stroke(OUTLINE, width=STROKE, opacity=1 if state == "accepted" else 0)
        self.label.set_fill(style.on if style else INK, opacity=1)
        self.badge.set_opacity(1 if state == "conflict" else 0)
        # «Descartado» se atenúa entero, como el grupo con opacity 0,5 de la web.
        if discarded:
            for part in (self.shape, self.label):
                part.set_opacity(0.5)
            self.dashed.set_stroke(opacity=0.5)
        return self

    def set_value(self, value: str | int) -> Self:
        """Cambia el texto de dentro (también con ``.animate``), con el color de su estado."""
        self.label.become(mono(str(value), size=self.font_size, bold=True).move_to(self.shape))
        self.label.text = str(value)  # become() copia los glifos, no el texto
        return self.set_state(self.state)


class Cell(_StateMark):
    """Celda cuadrada con un valor y un estado, como ``StateMark`` con ``shape="rect"``."""

    def __init__(self, value: str | int, state: StateName | None = None, *, side: float = CELL_SIDE) -> None:
        self.side = side
        self.box = Square(side_length=side)
        self._build(
            shape=self.box,
            dashed=DashedVMobject(Square(side_length=side), num_dashes=16, dashed_ratio=0.55),
            hatch=_hatch(side, spacing=side / 6, color=STATES["visited"].on),
            inner=Square(side_length=side * 0.84, fill_opacity=0),
            value=value,
            font_size=CELL_FONT_SIZE * side / CELL_SIDE,
            badge_at=self.box.get_corner(UP + RIGHT) + side * 0.05 * (DOWN + LEFT),
            size=side,
            state=state,
        )


NODE_RADIUS = 0.36
NODE_FONT_SIZE = 28


class Node(_StateMark):
    """Nodo circular con un valor y un estado (árboles), como ``StateMark`` con ``shape="circle"``."""

    def __init__(
        self, value: str | int = "", state: StateName | None = None, *, radius: float = NODE_RADIUS
    ) -> None:
        self.radius = radius
        self.disc = Circle(radius=radius)
        self._build(
            shape=self.disc,
            dashed=DashedVMobject(Circle(radius=radius), num_dashes=18, dashed_ratio=0.55),
            hatch=_hatch_circle(radius, spacing=radius / 3, color=STATES["visited"].on),
            inner=Circle(radius=radius * 0.8, fill_opacity=0),
            value=value,
            font_size=NODE_FONT_SIZE * radius / NODE_RADIUS,
            badge_at=self.disc.get_center() + radius * 0.72 * (UP + RIGHT),
            size=2 * radius,
            state=state,
        )


def tree_edge(a: Mobject, b: Mobject, state: StateName | None = None) -> VGroup:
    """Arista de borde a borde entre dos nodos, con el aspecto de ``Edge`` en la web:
    neutra en ``lineStrong``; con estado, en su color; «aceptado» con trazo doble y «descartado»
    discontinua y atenuada."""
    start, end = a.get_center(), b.get_center()
    direction = (end - start) / np.linalg.norm(end - start)
    p = start + direction * getattr(a, "radius", a.width / 2)
    q = end - direction * getattr(b, "radius", b.width / 2)
    if state == "accepted":
        return VGroup(
            Line(p, q, stroke_color=STATES["accepted"].fill, stroke_width=STROKE * 2.4),
            Line(p, q, stroke_color=SURFACE, stroke_width=STROKE * 0.8),
        )
    if state == "discarded":
        line = DashedLine(p, q, dash_length=0.12, stroke_color=LINE_STRONG, stroke_width=STROKE)
        return VGroup(line.set_stroke(opacity=0.5))
    color = STATES[state].fill if state is not None else LINE_STRONG
    return VGroup(Line(p, q, stroke_color=color, stroke_width=STROKE + (1 if state else 0)))


def layout_tree(
    children: Mapping[int, Sequence[int]],
    root: int = 0,
    *,
    sibling_gap: float = 1.15,
    level_gap: float = 1.3,
) -> dict[int, np.ndarray]:
    """Coloca un árbol como ``layoutTree`` de la web: las hojas en columnas consecutivas y cada
    padre centrado sobre sus hijos. La raíz queda en y = 0, cada nivel ``level_gap`` más abajo, y
    el conjunto centrado en x = 0."""
    xs: dict[int, float] = {}
    ys: dict[int, float] = {}
    leaves = 0

    def place(v: int, depth: int) -> None:
        nonlocal leaves
        kids = children.get(v, ())
        ys[v] = -depth * level_gap
        if not kids:
            xs[v] = leaves * sibling_gap
            leaves += 1
            return
        for kid in kids:
            place(kid, depth + 1)
        xs[v] = (xs[kids[0]] + xs[kids[-1]]) / 2

    place(root, 0)
    shift = (max(xs.values()) + min(xs.values())) / 2
    return {v: np.array([xs[v] - shift, ys[v], 0.0]) for v in xs}


class CellRow(VGroup):
    """Fila de celdas (arreglo o cadena) con los índices debajo, como ``ArrayRow``."""

    def __init__(
        self,
        values: list[str | int] | str,
        *,
        states: dict[int, StateName] | None = None,
        side: float = CELL_SIDE,
        gap: float = CELL_GAP,
        indices: bool = True,
    ) -> None:
        states = states or {}
        self.cells = VGroup(*(Cell(v, states.get(i), side=side) for i, v in enumerate(values)))
        self.cells.arrange(RIGHT, buff=gap)
        self.indices = VGroup(
            *(
                mono(str(i), size=MIN_SIZE, color=INK_MUTED).next_to(cell, DOWN, buff=0.15)
                for i, cell in enumerate(self.cells)
            )
        )
        super().__init__(self.cells, *([self.indices] if indices else []))

    def __getitem__(self, index: int) -> Cell:  # type: ignore[override]
        return self.cells[index]

    def __len__(self) -> int:
        return len(self.cells)


def pointer(target: Mobject, name: str, *, color: ManimColor = INK) -> VGroup:
    """Marcador bajo una celda (i, j…): una flecha corta hacia arriba y su nombre."""
    arrow = VGroup(
        Line(DOWN * 0.32, ORIGIN, stroke_width=STROKE, stroke_color=color),
        Line(ORIGIN, (-0.1, -0.12, 0), stroke_width=STROKE, stroke_color=color),
        Line(ORIGIN, (0.1, -0.12, 0), stroke_width=STROKE, stroke_color=color),
    )
    label = mono(name, size=SMALL_SIZE, color=color, bold=True).next_to(arrow, DOWN, buff=0.08)
    group = VGroup(arrow, label)
    return group.next_to(target, DOWN, buff=0.55)


def compare_link(a: Mobject, b: Mobject, *, bend: float = 0.6) -> VGroup:
    """Arco discontinuo con «=?» entre dos elementos comparados (señal del estado «comparando»)."""
    start, end = a.get_top() + UP * 0.08, b.get_top() + UP * 0.08
    lift = UP * bend * 4 / 3  # puntos de control de la Bézier: el vértice queda a `bend`
    curve = CubicBezier(start, start + lift, end + lift, end)
    curve.set_stroke(INK, width=STROKE)
    arc = DashedVMobject(curve, num_dashes=max(6, int(curve.get_arc_length() / 0.12)))
    tag = mono("=?", size=SMALL_SIZE, bold=True).next_to(curve.point_from_proportion(0.5), UP, buff=0.08)
    return VGroup(arc, tag)


def legend(states: list[StateName], *, size: float = SMALL_SIZE) -> VGroup:
    """Leyenda horizontal: una celda mínima de cada estado con su nombre visible."""
    items = VGroup()
    for name in states:
        swatch = Cell("", name, side=0.42)
        items.add(VGroup(swatch, text(STATES[name].label, size=size, color=INK_MUTED)).arrange(RIGHT, buff=0.15))
    return items.arrange(RIGHT, buff=0.45)


# --------------------------------------------------------------------------------------------
# Logotipo (el mismo dibujo que public/favicon.svg, con los colores de la paleta)
# --------------------------------------------------------------------------------------------


def logo(size: float = 1.6) -> VGroup:
    """Cuadro morado con tres nodos (aceptado, actual, comparando) unidos por dos aristas."""
    unit = size / 32  # el favicon mide 32 × 32

    def at(x: float, y: float) -> tuple[float, float, float]:
        return ((x - 16) * unit, (16 - y) * unit, 0)

    tile = RoundedRectangle(width=size, height=size, corner_radius=7 * unit, stroke_width=0)
    tile.set_fill(PRIMARY, opacity=1)
    edges = VMobject(stroke_color=PAPER, stroke_width=2.2 * unit * 100)
    edges.set_points_as_corners([at(10, 22), at(16, 10), at(22, 22)])
    nodes = VGroup(
        *(
            Circle(radius=3.6 * unit, fill_color=STATES[state].fill, fill_opacity=1).set_stroke(
                PAPER, width=1.6 * unit * 100
            ).move_to(at(x, y))
            for state, (x, y) in (("accepted", (10, 22)), ("current", (16, 10)), ("comparing", (22, 22)))
        )
    )
    return VGroup(tile, edges, nodes)


# --------------------------------------------------------------------------------------------
# Escena base
# --------------------------------------------------------------------------------------------


def reading_time(content: str) -> float:
    """Segundos para leer un texto con calma: 1 s más 0,3 s por palabra, y al menos 2 s."""
    return max(2.0, 1.0 + 0.3 * len(content.split()))


class AlgosScene(Scene):
    """Escena con la portada, la narración en pantalla y la cortinilla de algosMATCOM."""

    caption: Mobject | None = None

    def title_card(self, title: str, subtitle: str | None = None) -> None:
        """Portada de unos 3 s: título, una línea de contexto y un subrayado de color."""
        heading = text(title, size=TITLE_SIZE, bold=True)
        rule = Line(LEFT, RIGHT, stroke_color=PRIMARY, stroke_width=8)
        rule.set_width(min(heading.width, 3.0)).next_to(heading, DOWN, buff=0.3).align_to(heading, LEFT)
        parts = [heading, rule]
        if subtitle:
            parts.append(text(wrap(subtitle, 48), size=BODY_SIZE, color=INK_MUTED).next_to(rule, DOWN, buff=0.35).align_to(heading, LEFT))
        card = fit_safe(VGroup(*parts)).move_to(ORIGIN)
        self.play(FadeIn(heading, shift=UP * 0.2), run_time=0.8)
        self.play(Create(rule), *(FadeIn(p) for p in parts[2:]), run_time=0.7)
        self.wait(1.3 if not subtitle else reading_time(subtitle))
        self.play(FadeOut(card), run_time=0.5)

    def say(self, content: str, *, hold: float | None = None, color: ManimColor = INK) -> None:
        """Narración en pantalla: sustituye el texto anterior y espera lo necesario para leerlo."""
        # Text alinea a la izquierda las líneas de un texto partido: se centran una a una.
        new = VGroup(*(text(line, size=BODY_SIZE, color=color) for line in wrap(content).split("\n")))
        new.arrange(DOWN, buff=0.18)
        new.move_to((0, -config.frame_height / 2 + SAFE_Y + new.height / 2, 0))
        animations = [FadeIn(new, shift=UP * 0.1)]
        if self.caption is not None:
            animations.insert(0, FadeOut(self.caption, shift=UP * 0.1))
        self.play(*animations, run_time=0.5)
        self.caption = new
        self.wait(hold if hold is not None else reading_time(content))

    def clear_caption(self) -> None:
        """Retira la narración actual."""
        if self.caption is not None:
            self.play(FadeOut(self.caption), run_time=0.4)
            self.caption = None

    def end_card(self) -> None:
        """Cortinilla final (RNF-7): logotipo animado y el nombre «algosMATCOM»."""
        rest = [m for m in self.mobjects]
        if rest:
            self.play(*(FadeOut(m) for m in rest), run_time=0.5)
        self.caption = None
        mark = logo()
        tile, edges, nodes = mark
        name = text("algosMATCOM", size=TITLE_SIZE, bold=True)
        tagline = text("Algoritmos explicados paso a paso", size=SMALL_SIZE, color=INK_MUTED)
        words = VGroup(name, tagline).arrange(DOWN, aligned_edge=LEFT, buff=0.2)
        VGroup(mark, words).arrange(RIGHT, buff=0.5).move_to(ORIGIN)
        self.play(GrowFromCenter(tile), run_time=0.5)
        self.play(
            AnimationGroup(
                Create(edges, run_time=0.6),
                LaggedStart(*(GrowFromCenter(n) for n in nodes), lag_ratio=0.25, run_time=0.7),
                lag_ratio=0.3,
            ),
            FadeIn(name, shift=RIGHT * 0.2, run_time=0.8),
        )
        self.play(FadeIn(tagline), run_time=0.4)
        self.wait(1.6)


__all__ = [
    # Paleta y estados
    "PAPER", "SURFACE", "SUNKEN", "INK", "INK_MUTED", "LINE", "LINE_STRONG", "OUTLINE",
    "PRIMARY", "ON_PRIMARY", "STATES", "StateName", "StateStyle",
    # Tipografía y lienzo
    "FONT_SANS", "FONT_MONO", "TITLE_SIZE", "HEADING_SIZE", "BODY_SIZE", "SMALL_SIZE", "MIN_SIZE",
    "SAFE_X", "SAFE_Y", "SAFE_WIDTH", "SAFE_HEIGHT", "STROKE", "STROKE_CURRENT", "fit_safe",
    "text", "mono", "wrap", "highlight",
    # Primitivas
    "CELL_SIDE", "CELL_GAP", "Cell", "CellRow", "pointer", "compare_link", "legend", "logo",
    "NODE_RADIUS", "Node", "tree_edge", "layout_tree",
    # Escena
    "reading_time", "AlgosScene",
]
