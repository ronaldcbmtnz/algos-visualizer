"""Video de la envolvente convexa (T42): la cadena monótona de Andrew y por qué n log n es óptimo.

Guion (unos 75 s, sin voz; guía de contenido §7):
  1. Portada: el problema de la goma elástica.
  2. El ejemplo: los nueve puntos de la demo, nombrados de izquierda a derecha con un barrido.
  3. La idea en acción: la cadena inferior; si el camino gira a la derecha, el punto sobra. La
     superior, igual de derecha a izquierda. La envolvente.
  4. La cota inferior: los números sobre la parábola y = x² salen ordenados en la envolvente, así
     que calcularla no puede costar menos que ordenar: Ω(n log n).
  5. Cortinilla algosMATCOM.

Estados (guía visual §3), los mismos que la demo: el punto que llega es «actual»; la cadena en
construcción, «frontera»; un punto que sale, «conflicto» y luego «visitado»; la envolvente,
«aceptado».

Render: ``.\\manim\\render.ps1 envolvente-convexa``
"""

from manim import (
    DOWN,
    LEFT,
    RIGHT,
    UP,
    Circle,
    Create,
    DashedLine,
    FadeIn,
    FadeOut,
    Line,
    ParametricFunction,
    VGroup,
)

from estilo import (
    INK,
    INK_MUTED,
    LINE_STRONG,
    OUTLINE,
    SMALL_SIZE,
    STATES,
    STROKE,
    STROKE_CURRENT,
    SURFACE,
    AlgosScene,
    MathTex,
    legend,
    mono,
    text,
)

# Los puntos de la demo, ya ordenados por (x, y): A … I.
POINTS = [(2, 6), (4, 2), (5, 9), (7, 5), (9, 1), (10, 7), (12, 11), (13, 4), (16, 7)]
NAMES = "ABCDEFGHI"
UNIT = 0.45


def at(x: float, y: float):
    """De coordenadas de la rejilla a la escena."""
    return ((x - 9) * UNIT, (y - 6) * UNIT, 0)


class Dot(VGroup):
    """Punto con estado: círculo con el color del estado, contorno y su nombre."""

    def __init__(self, x: float, y: float, name: str) -> None:
        self.disc = Circle(radius=0.15).move_to(at(x, y))
        self.label = mono(name, size=SMALL_SIZE, bold=True).next_to(self.disc, UP + RIGHT, buff=0.04)
        # ✕ de «conflicto» (su señal redundante, guía visual §3), dibujada con trazos.
        h = 0.09
        self.cross = VGroup(
            Line((-h, -h, 0), (h, h, 0), stroke_color=INK, stroke_width=STROKE),
            Line((-h, h, 0), (h, -h, 0), stroke_color=INK, stroke_width=STROKE),
        ).next_to(self.disc, DOWN + LEFT, buff=0.02)
        super().__init__(self.disc, self.label, self.cross)
        self.set_state(None)

    def set_state(self, state):
        self.cross.set_stroke(opacity=1 if state == "conflict" else 0)
        if state is None:
            self.disc.set_fill(SURFACE, opacity=1).set_stroke(LINE_STRONG, width=STROKE)
        else:
            width = STROKE_CURRENT if state == "current" else STROKE
            border = INK if state == "current" else OUTLINE
            self.disc.set_fill(STATES[state].fill, opacity=1).set_stroke(border, width=width)
        return self


def edge(a: Dot, b: Dot, state: str) -> Line:
    """Segmento entre dos puntos con el color del estado (aceptado, más grueso)."""
    width = 8 if state == "accepted" else 5
    line = Line(a.disc.get_center(), b.disc.get_center(), stroke_color=STATES[state].fill, stroke_width=width)
    return line.set_z_index(-1)


class EnvolventeConvexa(AlgosScene):
    def construct(self) -> None:
        self.title_card(
            "Envolvente convexa",
            "La «goma elástica» que rodea un conjunto de puntos.",
        )

        # --- 2. El ejemplo y el barrido -------------------------------------------------------
        dots = [Dot(x, y, NAMES[i]) for i, (x, y) in enumerate(POINTS)]
        for d in dots:
            d.label.set_opacity(0)
        key = legend(["current", "frontier", "conflict", "visited", "accepted"]).to_edge(UP, buff=0.45)
        self.play(*(FadeIn(d.disc, scale=0.6) for d in dots), FadeIn(key), run_time=1.0)
        self.say("¿Qué puntos quedan en el borde de la goma?", hold=2.4)

        sweep = DashedLine(at(0, -1), at(0, 13), stroke_color=INK_MUTED, stroke_width=2, dash_length=0.12)
        self.play(FadeIn(sweep), run_time=0.4)
        for i, (x, _) in enumerate(POINTS):
            self.play(sweep.animate.move_to(at(x, 6)), dots[i].label.animate.set_opacity(1), run_time=0.3)
        self.play(FadeOut(sweep), run_time=0.3)
        self.say("Primero, los ordenamos de izquierda a derecha: A … I.", hold=2.6)

        # --- 3. La cadena inferior ------------------------------------------------------------
        self.say("Construimos la parte de abajo: siempre girando a la izquierda.", hold=2.8)
        stack: list[int] = []
        edges: list[Line] = []
        explained = False
        for p in range(len(POINTS)):
            self.play(dots[p].animate.set_state("current"), run_time=0.3)
            while len(stack) >= 2:
                a, b = stack[-2], stack[-1]
                (ax, ay), (bx, by), (px, py) = POINTS[a], POINTS[b], POINTS[p]
                if (bx - ax) * (py - ay) - (by - ay) * (px - ax) > 0:
                    break
                trial = edge(dots[b], dots[p], "conflict")
                self.play(Create(trial), dots[b].animate.set_state("conflict"), run_time=0.4)
                if not explained:
                    self.say(f"El camino {NAMES[a]}, {NAMES[b]}, {NAMES[p]} gira a la derecha: {NAMES[b]} sobra.", hold=2.6)
                    self.clear_caption()
                    explained = True
                self.play(
                    FadeOut(trial),
                    FadeOut(edges.pop()),
                    dots[b].animate.set_state("visited"),
                    run_time=0.4,
                )
                stack.pop()
            if stack:
                new = edge(dots[stack[-1]], dots[p], "frontier")
                edges.append(new)
                self.play(Create(new), dots[p].animate.set_state("frontier"), run_time=0.35)
            else:
                self.play(dots[p].animate.set_state("frontier"), run_time=0.2)
            stack.append(p)
        lower = list(stack)

        # --- La cadena superior, de derecha a izquierda ---------------------------------------
        self.say("Lo mismo de derecha a izquierda da la parte de arriba.", hold=2.2)
        upper = [8, 6, 2, 0]  # I G C A, como en la demo
        top_edges = [edge(dots[a], dots[b], "frontier") for a, b in zip(upper, upper[1:])]
        self.play(
            *(Create(e) for e in top_edges),
            *(dots[i].animate.set_state("frontier") for i in upper),
            run_time=1.2,
        )
        hull = lower[:-1] + upper[:-1]
        self.play(
            *(e.animate.set_stroke(STATES["accepted"].fill, width=8) for e in edges + top_edges),
            *(dots[i].animate.set_state("accepted") for i in hull),
            *(dots[i].animate.set_state("visited") for i in range(len(POINTS)) if i not in hull),
            run_time=0.8,
        )
        self.say("Ordenar cuesta n log n; las cadenas, solo lineal.", hold=2.6)

        # --- 4. La cota inferior: la parábola -------------------------------------------------
        self.play(*(FadeOut(m) for m in (*dots, *edges, *top_edges, key)), run_time=0.6)
        self.clear_caption()
        numbers = [3, 1, 4, 2]
        row = VGroup(*(mono(str(v), bold=True) for v in numbers)).arrange(RIGHT, buff=0.6).to_edge(UP, buff=0.9)
        self.play(FadeIn(row), run_time=0.5)
        self.say("¿Se puede mejorar? Pon números sobre la parábola y = x².", hold=3.0)

        def par(x: float):
            return (x * 1.25 - 3.1, x * x * 0.23 - 2.1, 0)

        curve = ParametricFunction(lambda t: par(t), t_range=(0.6, 4.4), stroke_color=LINE_STRONG, stroke_width=3)
        marks = [Dot(0, 0, str(v)) for v in numbers]
        for v, m in zip(numbers, marks):
            m.disc.move_to(par(v))
            m.label.next_to(m.disc, UP + LEFT, buff=0.04)
        self.play(Create(curve), run_time=0.8)
        self.play(
            *(row[k].animate.move_to(marks[k].label) for k in range(4)),
            *(FadeIn(m.disc, scale=0.6) for m in marks),
            run_time=1.0,
        )
        self.remove(*row)
        self.add(*(m.label for m in marks))
        order = sorted(range(4), key=lambda k: numbers[k])
        chain = [edge(marks[a], marks[b], "accepted") for a, b in zip(order, order[1:])]
        closing = edge(marks[order[-1]], marks[order[0]], "accepted")
        self.play(
            *(m.animate.set_state("accepted") for m in marks),
            *(Create(e) for e in chain),
            Create(closing),
            run_time=1.0,
        )
        self.say("Todos quedan en la envolvente, y en orden: 1, 2, 3, 4.", hold=2.8)

        self.play(*(FadeOut(m) for m in (*marks, *chain, closing, curve)), run_time=0.6)
        self.clear_caption()
        cost = VGroup(
            text("Calcular la envolvente sirve para ordenar:"),
            MathTex(
                r"T_{\text{ordenar}}(n) \le T_{\text{envolvente}}(n) + O(n)"
                r"\;\Rightarrow\; \Omega(n \log n)",
                font_size=50,
            ),
            text("Así que Andrew, con n log n, es óptimo.", color=INK_MUTED, size=SMALL_SIZE + 4),
        ).arrange(DOWN, buff=0.55)
        self.play(FadeIn(cost[0], shift=UP * 0.15), run_time=0.6)
        self.play(FadeIn(cost[1], shift=UP * 0.15), run_time=0.8)
        self.wait(3.0)
        self.play(FadeIn(cost[2]), run_time=0.6)
        self.wait(2.6)

        # --- 5. Cortinilla --------------------------------------------------------------------
        self.end_card()
