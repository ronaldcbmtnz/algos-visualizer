"""Video de A* con cuatro heurísticas (T44).

Guion de unos 45 s, sin voz:
  1. Portada y mapa con muros.
  2. La prioridad f = g + h.
  3. Manhattan encuentra el desvío sin sobrestimar y deja el camino óptimo.
  4. h = 0 explora como Dijkstra; las cuatro heurísticas conservan el costo.
  5. Cortinilla algosMATCOM.

Render: ``.\\manim\\render.ps1 a-estrella``. No se publica mientras no se renderice y revise.
"""

from manim import DOWN, LEFT, RIGHT, UP, FadeIn, FadeOut, VGroup

from estilo import INK_MUTED, SMALL_SIZE, AlgosScene, Cell, MathTex, legend, mono, text

MAP = [
    ["S", ".", ".", "."],
    ["#", "#", ".", "#"],
    [".", ".", ".", "G"],
]


class AEstrella(AlgosScene):
    def construct(self) -> None:
        self.title_card(
            "A* (A estrella)",
            "Busca un camino mínimo con una estimación de lo que falta.",
        )

        cells = {
            (row, column): Cell(value, side=0.62)
            for row, values in enumerate(MAP)
            for column, value in enumerate(values)
        }
        rows = VGroup(
            *(
                VGroup(*(cells[row, column] for column in range(4))).arrange(RIGHT, buff=0.05)
                for row in range(3)
            )
        ).arrange(DOWN, buff=0.05)
        key = legend(["frontier", "current", "accepted"]).move_to(UP * 3.25)
        formula = MathTex(r"f(u)=g(u)+h(u)", font_size=54).next_to(rows, RIGHT, buff=1.0)
        labels = VGroup(
            mono("g: costo recorrido", size=SMALL_SIZE, color=INK_MUTED),
            mono("h: costo estimado", size=SMALL_SIZE, color=INK_MUTED),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.15).next_to(formula, DOWN, buff=0.3)

        self.play(FadeIn(rows), FadeIn(key), run_time=1.0)
        self.say("Las paredes bloquean; el robot busca desde S hasta G.")
        self.wait(1.5)
        self.play(FadeIn(formula, shift=UP * 0.1), FadeIn(labels), run_time=0.6)
        self.say("A* prioriza el costo recorrido más lo que estima que falta.")
        self.wait(1.5)

        for position in ((0, 0), (0, 1), (0, 2), (1, 2), (2, 2), (2, 3)):
            self.play(cells[position].animate.set_state("current"), run_time=0.25)
            self.play(cells[position].animate.set_state("accepted"), run_time=0.2)
        self.say("Manhattan guía el desvío sin sobrestimar el camino.")
        self.say("El camino tiene cinco pasos y es óptimo.")
        self.wait(2.0)

        self.play(*(cell.animate.set_state(None) for cell in cells.values()), run_time=0.4)
        self.play(cells[0, 0].animate.set_state("frontier"), run_time=0.3)
        self.say("Con h = 0, A* explora como Dijkstra.")
        summary = text(
            "h=0, Manhattan, euclídea y Chebyshev conservan el costo mínimo.",
            size=SMALL_SIZE + 3,
        ).move_to(DOWN * 2.7)
        self.play(FadeIn(summary, shift=UP * 0.1), run_time=0.5)
        self.wait(2.5)
        self.wait(2.0)
        self.play(FadeOut(VGroup(rows, key, formula, labels, summary)), run_time=0.6)
        self.clear_caption()
        self.end_card()
