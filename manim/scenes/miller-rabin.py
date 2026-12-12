"""Video de Miller–Rabin y su mapa de testigos (T46).

Guion de unos 45 s, sin voz:
  1. Portada.
  2. Descomponer n − 1 y probar una base con potencias modulares.
  3. El mapa: 2047 engaña a la base 2, pero la base 3 es testigo.
  4. Conclusión probabilística y cortinilla algosMATCOM.

Render: ``.\\manim\\render.ps1 miller-rabin``. No se publica mientras no se renderice y revise.
"""

from manim import DOWN, LEFT, RIGHT, UP, FadeIn, FadeOut, VGroup

from estilo import INK_MUTED, SMALL_SIZE, AlgosScene, Cell, MathTex, legend, mono, text


class MillerRabin(AlgosScene):
    def construct(self) -> None:
        self.title_card(
            "Miller–Rabin",
            "Un testigo puede demostrar que un número es compuesto.",
        )

        decomposition = MathTex(r"n-1=d\,2^s", font_size=56).move_to(UP * 1.9)
        example = MathTex(r"2046=1023\cdot2", font_size=46).next_to(decomposition, DOWN, buff=0.35)
        self.play(FadeIn(decomposition), FadeIn(example), run_time=0.8)
        self.say("Descomponemos n menos uno y elevamos al cuadrado residuos modulares.")
        self.wait(2.0)

        liar = VGroup(
            Cell("2047", "visited", side=0.72),
            Cell("2", "visited", side=0.72),
            Cell("pasa", "accepted", side=1.6),
        ).arrange(RIGHT, buff=0.22)
        witness = VGroup(
            Cell("2047", "visited", side=0.72),
            Cell("3", "current", side=0.72),
            Cell("testigo", "conflict", side=1.6),
        ).arrange(RIGHT, buff=0.22).next_to(liar, DOWN, buff=0.28)
        liar[2].label.scale(0.7)
        witness[2].label.scale(0.48)
        headings = VGroup(
            mono("n", size=SMALL_SIZE, color=INK_MUTED, bold=True).move_to(
                liar[0].get_center() + UP * 1.05
            ),
            mono("a", size=SMALL_SIZE, color=INK_MUTED, bold=True).move_to(
                liar[1].get_center() + UP * 1.05
            ),
            mono("resultado", size=SMALL_SIZE, color=INK_MUTED, bold=True).move_to(
                liar[2].get_center() + UP * 1.05
            ),
        )
        table = VGroup(headings, liar, witness).move_to(UP * 0.45)
        labels = VGroup(
            mono("mentiroso fuerte", size=SMALL_SIZE, color=INK_MUTED),
            mono("compuesto", size=SMALL_SIZE, color=INK_MUTED),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.2).next_to(witness, RIGHT, buff=0.45)
        key = legend(["visited", "accepted", "conflict"]).move_to(UP * 3.25)
        self.play(FadeOut(VGroup(decomposition, example)), run_time=0.5)
        self.play(FadeIn(key), FadeIn(table), run_time=0.8)
        self.play(FadeIn(labels, shift=LEFT * 0.1), run_time=0.4)
        self.say("En el mapa, 2047 engaña a la base dos.")
        self.wait(2.0)
        self.say("La base tres sí es testigo: 2047 es compuesto.")

        conclusion = VGroup(
            MathTex(r"\Pr(\text{error})\leq 4^{-k}", font_size=48),
            text("con k bases aleatorias independientes", size=SMALL_SIZE + 2, color=INK_MUTED),
        ).arrange(DOWN, buff=0.25).move_to(UP * 0.5)
        self.play(FadeOut(VGroup(key, table, labels)), run_time=0.5)
        self.play(FadeIn(conclusion, shift=UP * 0.1), run_time=0.6)
        self.say("Si todas pasan, decimos probablemente primo, nunca primo con certeza.")
        self.wait(2.0)
        self.wait(2.5)
        self.clear_caption()
        self.play(FadeOut(conclusion), run_time=0.5)
        self.end_card()
