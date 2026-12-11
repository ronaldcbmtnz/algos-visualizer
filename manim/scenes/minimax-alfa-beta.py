"""Video de minimax con poda α-β (T45).

Sigue el guion de la guía de contenido (§7) con el mismo árbol que la demo de la página: b = 2,
d = 3 y hojas 5, 2, 8, 1, 4, 3, 9, 6. Render: ``.\\manim\\render.ps1 minimax-alfa-beta``

Guion (unos 70 s, sin voz):
  1. Portada.
  2. El problema: MAX y MIN se turnan; minimax mira todas las hojas.
  3. La idea en acción: la poda en E (una hoja) y en C (todo G, con el 9).
  4. El resultado y el costo: 5 de 8 hojas; con el mejor orden, unas 2√N de las N.
  5. Cortinilla algosMATCOM.

Estados (guía visual §3): el nodo que se decide va en «actual»; lo ya evaluado, «visitado»; lo
podado, «descartado»; y el camino principal, al final, «aceptado».
"""

from manim import (
    DOWN,
    LEFT,
    RIGHT,
    UP,
    Animation,
    Create,
    FadeIn,
    FadeOut,
    FadeTransform,
    LaggedStart,
    VGroup,
    there_and_back,
)

from estilo import (
    INK_MUTED,
    MIN_SIZE,
    SMALL_SIZE,
    AlgosScene,
    MathTex,
    Node,
    StateName,
    layout_tree,
    legend,
    mono,
    text,
    tree_edge,
)

LEAVES = [5, 2, 8, 1, 4, 3, 9, 6]
NAMES = "ABCDEFG"  # nodos internos, en orden de niveles: los mismos nombres que en la web
INTERNAL = len(NAMES)
LEVELS = ["MAX", "MIN", "MAX", "hojas"]
LEVEL_GAP = 1.3
ROOT = UP * 2.35 + RIGHT * 0.55  # deja sitio a la izquierda para los rótulos de nivel


def parent(v: int) -> int:
    """Padre en la numeración por niveles (hijos de v: 2v + 1 y 2v + 2)."""
    return (v - 1) // 2


class MinimaxAlfaBeta(AlgosScene):
    nodes: dict[int, Node]
    edges: dict[int, VGroup]

    def edge_to(self, v: int, state: StateName | None) -> Animation:
        """Cambia el estado de la arista que llega a v (de su padre a v)."""
        old = self.edges[v]
        self.edges[v] = tree_edge(self.nodes[parent(v)], self.nodes[v], state)
        return FadeTransform(old, self.edges[v])

    def prune(self, subtree: list[int]) -> None:
        """Poda esos nodos (con sus aristas): discontinuos y atenuados."""
        self.play(
            *(self.nodes[u].animate.set_state("discarded") for u in subtree),
            *(self.edge_to(u, "discarded") for u in subtree),
            run_time=0.8,
        )

    def construct(self) -> None:
        self.title_card(
            "Minimax con poda α-β",
            "Elige la mejor jugada sin mirar las ramas que no importan.",
        )

        # --- 2. El problema ------------------------------------------------------------------
        children = {v: [2 * v + 1, 2 * v + 2] for v in range(INTERNAL)}
        pos = layout_tree(children, sibling_gap=1.15, level_gap=LEVEL_GAP)
        self.nodes = {
            v: Node("" if v < INTERNAL else LEAVES[v - INTERNAL]).move_to(ROOT + pos[v]) for v in pos
        }
        self.edges = {v: tree_edge(self.nodes[parent(v)], self.nodes[v]) for v in pos if v > 0}
        names = VGroup(
            *(
                mono(NAMES[v], size=MIN_SIZE, color=INK_MUTED, bold=True).next_to(
                    self.nodes[v], LEFT, buff=0.14
                )
                for v in range(INTERNAL)
            )
        )
        levels = VGroup(
            *(
                text(label, size=MIN_SIZE, color=INK_MUTED, bold=True).move_to(
                    (-5.7, ROOT[1] - k * LEVEL_GAP, 0)
                )
                for k, label in enumerate(LEVELS)
            )
        )
        key = legend(["current", "visited", "discarded", "accepted"]).move_to(UP * 3.35)

        self.play(
            LaggedStart(*(Create(e) for e in self.edges.values()), lag_ratio=0.04),
            LaggedStart(*(FadeIn(n, scale=0.8) for n in self.nodes.values()), lag_ratio=0.04),
            FadeIn(levels),
            FadeIn(names),
            run_time=1.8,
        )
        self.say("MAX y MIN se turnan. Las hojas: lo que gana MAX.")
        self.say("Minimax mira las 8 hojas. ¿Hacen falta todas?")
        self.play(FadeIn(key), run_time=0.5)

        # --- 3. La idea en acción: la rama izquierda (B) --------------------------------------
        n = self.nodes
        self.play(n[3].animate.set_state("current"), run_time=0.4)
        self.play(n[7].animate.set_state("visited"), n[8].animate.set_state("visited"), run_time=0.6)
        self.play(
            n[3].animate.set_value(5).set_state("visited"),
            n[1].animate.set_value("≤5"),
            run_time=0.6,
        )
        self.say("D vale 5: en B, MIN ya puede forzar 5.")
        self.play(n[4].animate.set_state("current"), run_time=0.4)
        self.play(n[9].animate.set_state("visited"), n[4].animate.set_value("≥8"), run_time=0.6)
        self.say("E vale al menos 8: MIN nunca irá a E.")
        self.prune([10])
        self.say("Su última hoja ya no importa: se poda.")
        self.play(
            n[4].animate.set_state("visited"),
            n[1].animate.set_value(5).set_state("visited"),
            run_time=0.6,
        )
        alpha = mono("α = 5", size=SMALL_SIZE, bold=True).next_to(n[0], RIGHT, buff=0.3)
        self.play(n[0].animate.set_value("≥5"), FadeIn(alpha, shift=LEFT * 0.1), run_time=0.6)
        self.say("MAX ya tiene 5 asegurado en la raíz.")

        # --- La rama derecha (C) ---------------------------------------------------------------
        self.play(n[5].animate.set_state("current"), run_time=0.4)
        self.play(n[11].animate.set_state("visited"), n[12].animate.set_state("visited"), run_time=0.6)
        self.play(
            n[5].animate.set_value(4).set_state("visited"),
            n[2].animate.set_value("≤4").set_state("current"),
            run_time=0.6,
        )
        self.say("C vale como mucho 4: menos que el 5 asegurado.")
        self.say("MAX nunca elegirá C: todo G sobra.")
        # El 9 late un instante antes de podarse: es el mayor valor del árbol.
        self.play(n[13].animate.scale(1.3), rate_func=there_and_back, run_time=0.8)
        self.prune([6, 13, 14])
        self.say("Ni siquiera miramos el 9, el mayor valor.")
        self.play(n[2].animate.set_state("visited"), run_time=0.4)

        # --- 4. El resultado y el costo --------------------------------------------------------
        principal = [0, 1, 3, 7]
        # Una sola animación por nodo: dos .animate sobre el mismo nodo se pisarían.
        self.play(
            n[0].animate.set_value(5).set_state("accepted"),
            *(n[v].animate.set_state("accepted") for v in principal[1:]),
            *(self.edge_to(v, "accepted") for v in principal[1:]),
            FadeOut(alpha),
            run_time=0.9,
        )
        self.say("El juego vale 5, y miramos 5 de 8 hojas.")

        self.clear_caption()
        tree = VGroup(*self.nodes.values(), *self.edges.values(), names, levels, key)
        self.play(FadeOut(tree), run_time=0.6)
        intro = text("Con el mejor orden, α-β mira solo")
        formula = MathTex(
            r"b^{\lceil d/2 \rceil} + b^{\lfloor d/2 \rfloor} - 1 \;\approx\; 2\sqrt{N}",
            font_size=60,
        )
        outro = text("de las N hojas que mira minimax.", color=INK_MUTED)
        size = SMALL_SIZE + 4
        example = VGroup(
            text("Con N = 4096:", size=size, color=INK_MUTED),
            mono("minimax 4096", size=size, bold=True),
            mono("α-β 127", size=size, bold=True),
        ).arrange(RIGHT, buff=0.55)
        VGroup(intro, formula, outro, example).arrange(DOWN, buff=0.45)
        self.play(FadeIn(intro, shift=UP * 0.15), run_time=0.6)
        self.play(FadeIn(formula, shift=UP * 0.15), run_time=0.8)
        self.play(FadeIn(outro), run_time=0.5)
        self.wait(2.5)
        self.play(FadeIn(example, shift=UP * 0.1), run_time=0.6)
        self.wait(3.0)

        # --- 5. Cortinilla ---------------------------------------------------------------------
        self.end_card()
