"""Video de Miller-Rabin (T46): delatar a un compuesto sin buscarle divisores.

Guion (unos 70 s, sin voz; guía de contenido §7):
  1. Portada.
  2. La costumbre de los primos: módulo un primo, solo 1 y −1 tienen cuadrado 1. Con 13, antes del
     1 hay un −1.
  3. El ejemplo de la demo: 561 con la base 2 da 263, 166, 67, 1. El 67 lo delata.
  4. Algunas bases mienten (50), pero pocas: 10 de 560. Con k bases al azar, error ≤ 4^(−k).
  5. Cortinilla algosMATCOM.

Los residuos y las bases mentirosas se calculan aquí, no están escritos a mano.

Estados (guía visual §3), como en la demo: lo ya calculado es «visitado»; el residuo que se mira,
«actual»; la base que pasa, «aceptado»; el testigo, «conflicto».

Render: ``.\\manim\\render.ps1 miller-rabin``
"""

from manim import DOWN, LEFT, RIGHT, UP, Arrow, Circle, FadeIn, FadeOut, LaggedStart, MathTex, VGroup

from estilo import INK, INK_MUTED, OUTLINE, SMALL_SIZE, STATES, AlgosScene, Cell, legend, mono, text


def chain(n: int, a: int) -> tuple[int, int, list[int]]:
    """d, s y los residuos a^(d·2^r) mod n con r de 0 a s."""
    d, s = n - 1, 0
    while d % 2 == 0:
        d, s = d // 2, s + 1
    return d, s, [pow(a, d * 2**r, n) for r in range(s + 1)]


def passes(n: int, a: int) -> bool:
    """Si la base a pasa la prueba con n."""
    _, s, xs = chain(n, a)
    return xs[0] == 1 or n - 1 in xs[:s]


class ChainRow(VGroup):
    """Residuos en celdas, con su potencia encima y flechas «al cuadrado» entre ellas."""

    def __init__(self, n: int, a: int, count: int) -> None:
        d, _, xs = chain(n, a)
        self.cells = VGroup(*(Cell(x, side=1.15) for x in xs[:count])).arrange(RIGHT, buff=1.0)
        self.powers = VGroup(
            *(
                MathTex(f"{a}^{{{d * 2**r}}}", font_size=36, color=INK_MUTED).next_to(cell, UP, buff=0.2)
                for r, cell in enumerate(self.cells)
            )
        )
        self.arrows = VGroup()
        for left, right in zip(self.cells, self.cells[1:]):
            arrow = Arrow(
                left.get_right(), right.get_left(), buff=0.12, color=INK_MUTED, stroke_width=4, tip_length=0.18
            )
            label = MathTex(r"x^2", font_size=30, color=INK_MUTED).next_to(arrow, UP, buff=0.08)
            self.arrows.add(VGroup(arrow, label))
        super().__init__(self.cells, self.powers, self.arrows)


class MillerRabin(AlgosScene):
    def reveal(self, row: ChainRow, last_state: str) -> None:
        """Muestra la cadena residuo a residuo; el último queda en `last_state`."""
        for r, cell in enumerate(row.cells):
            final = r == len(row.cells) - 1
            cell.set_state(last_state if final else "current")
            parts = [FadeIn(cell), FadeIn(row.powers[r])]
            if r > 0:
                parts += [FadeIn(row.arrows[r - 1]), row.cells[r - 1].animate.set_state("visited")]
            self.play(*parts, run_time=0.6)
            self.wait(0.35)

    def construct(self) -> None:
        self.title_card("Miller-Rabin", "¿Es primo? Interroga al número en vez de buscarle divisores.")
        key = legend(["current", "visited", "accepted", "conflict"]).to_edge(UP, buff=0.4)

        # --- 2. La costumbre de los primos ----------------------------------------------------
        rule = MathTex(r"x^2 \equiv 1 \pmod{p} \;\Rightarrow\; x \equiv \pm 1", font_size=60, color=INK)
        rule.move_to(UP * 0.6)
        self.play(FadeIn(rule, shift=UP * 0.1), run_time=0.7)
        self.say("Con un primo, solo 1 y −1 tienen cuadrado 1.", hold=3.2)

        self.play(rule.animate.scale(0.62).move_to(UP * 2.35), FadeIn(key), run_time=0.6)
        title = mono("n = 13", bold=True).move_to(UP * 1.5)
        thirteen = ChainRow(13, 2, 3).move_to(DOWN * 0.35)
        self.play(FadeIn(title), run_time=0.4)
        self.say("Elevamos al cuadrado una y otra vez, hasta el 1.", hold=0.6)
        self.reveal(thirteen, "current")
        minus = MathTex(r"12 \equiv -1", font_size=36, color=INK).next_to(thirteen.cells[1], DOWN, buff=0.25)
        self.play(thirteen.cells[1].animate.set_state("accepted"), FadeIn(minus), run_time=0.5)
        self.say("Justo antes del 1 hay un −1: 13 se comporta como un primo.", hold=3.2)

        # --- 3. El ejemplo de la demo ---------------------------------------------------------
        self.play(FadeOut(thirteen), FadeOut(minus), FadeOut(title), run_time=0.5)
        title = mono("n = 561, base 2", bold=True).move_to(UP * 1.5)
        big = ChainRow(561, 2, 4).move_to(DOWN * 0.35)
        self.play(FadeIn(title), run_time=0.4)
        self.say("Ahora 561. ¿Será primo?", hold=0.8)
        self.reveal(big, "current")
        self.play(big.cells[2].animate.set_state("conflict"), run_time=0.5)
        self.say("67 al cuadrado da 1, pero 67 no es ni 1 ni −1.", hold=3.2)
        self.say("Pillado: 561 es compuesto, y 2 es un testigo.", hold=3.0)

        # --- 4. Las bases mentirosas ----------------------------------------------------------
        self.play(FadeOut(big), FadeOut(title), run_time=0.5)
        title = mono("n = 561, base 50", bold=True).move_to(UP * 1.5)
        liar = ChainRow(561, 50, 1).move_to(DOWN * 0.35)
        minus = MathTex(r"560 \equiv -1", font_size=36, color=INK).next_to(liar.cells[0], DOWN, buff=0.25)
        self.play(FadeIn(title), run_time=0.4)
        self.reveal(liar, "accepted")
        self.play(FadeIn(minus), run_time=0.4)
        self.say("Con la base 50 parece primo: esa base miente.", hold=2.8)

        self.play(FadeOut(VGroup(liar, minus, title, rule, key)), run_time=0.5)
        n = 561
        dots, liars = VGroup(), VGroup()
        for a in range(1, n):
            lies = passes(n, a)
            dot = Circle(radius=0.12 if lies else 0.07)
            dot.set_fill(STATES["current" if lies else "conflict"].fill, opacity=1)
            dot.set_stroke(INK if lies else OUTLINE, width=3 if lies else 0)
            dot.move_to((((a - 1) % 40 - 19.5) * 0.28, (6.5 - (a - 1) // 40) * 0.28 + 0.9, 0))
            (liars if lies else dots).add(dot)
        self.play(FadeIn(dots), run_time=0.8)
        self.say("Las 560 bases posibles: casi todas lo delatan.", hold=2.2)
        self.play(LaggedStart(*(FadeIn(dot, scale=2) for dot in liars), lag_ratio=0.12), run_time=1.4)
        self.say(f"Solo mienten {len(liars)}. Y nunca pasa de 1 de cada 4.", hold=3.0)

        self.play(FadeOut(dots), FadeOut(liars), run_time=0.5)
        bound = VGroup(
            text("Con k bases al azar, un compuesto se cuela con"),
            MathTex(r"\Pr[\text{error}] \le 4^{-k}", font_size=72, color=INK),
            text("k = 20: menos de uno entre un billón", size=SMALL_SIZE + 4, color=INK_MUTED),
        ).arrange(DOWN, buff=0.5).move_to(UP * 0.5)
        self.play(FadeIn(bound[0]), run_time=0.5)
        self.play(FadeIn(bound[1], shift=UP * 0.1), run_time=0.6)
        self.play(FadeIn(bound[2]), run_time=0.5)
        self.say("«Compuesto» es seguro; «primo», casi seguro.", hold=3.6)

        # --- 5. Cortinilla --------------------------------------------------------------------
        self.end_card()
