"""Video de KMP (T40): buscar un patrón sin retroceder nunca en el texto.

Guion (unos 75 s, sin voz; guía de contenido §7):
  1. Portada: el problema.
  2. El ejemplo: buscar «ababa» en «abababacababa»; la búsqueda ingenua vuelve atrás.
  3. La idea en acción: tras una coincidencia, lo leído ya es el principio del patrón, así que se
     desliza el patrón y se sigue donde se iba. Ante la «c», el patrón se desliza dos veces y el
     texto no retrocede.
  4. De dónde salen los saltos: la tabla π, calculada solo con el patrón.
  5. El costo: como mucho 2n comparaciones, Θ(n + m), y nadie puede bajar de Ω(n + m).
  6. Cortinilla algosMATCOM.

Estados (guía visual §3), los mismos que la demo de la web: lo que ya coincide y sigue alineado
es «frontera» (candidato); las dos letras que se comparan, «comparando»; un fallo, «conflicto»;
lo ya leído, «visitado»; una aparición, «aceptado». Las apariciones encontradas llevan el fondo
de marcador «pista».

Render: ``.\\manim\\render.ps1 kmp``
"""

from manim import DOWN, LEFT, RIGHT, UP, DashedLine, FadeIn, FadeOut, VGroup

from estilo import (
    INK,
    INK_MUTED,
    SMALL_SIZE,
    STROKE,
    AlgosScene,
    CellRow,
    MathTex,
    highlight,
    legend,
    mono,
    text,
)

TEXT = "abababacababa"
PATTERN = "ababa"
PI = [0, 0, 1, 2, 3]
SIDE = 0.78


def vertical_link(top, bottom) -> VGroup:
    """Línea discontinua con «=?» entre una letra del texto y la del patrón que está debajo."""
    line = DashedLine(top.get_bottom(), bottom.get_top(), stroke_width=STROKE, stroke_color=INK, dash_length=0.08)
    tag = mono("=?", size=SMALL_SIZE, bold=True).next_to(line, RIGHT, buff=0.08)
    return VGroup(line, tag)


class Kmp(AlgosScene):
    def construct(self) -> None:
        self.title_card(
            "Knuth-Morris-Pratt (KMP)",
            "Busca un patrón en un texto sin retroceder nunca en el texto.",
        )

        # --- 2. El ejemplo y la búsqueda ingenua -------------------------------------------
        row = CellRow(list(TEXT), side=SIDE, gap=0.08).move_to(UP * 1.35)
        t_name = mono("T", bold=True).next_to(row.cells, LEFT, buff=0.3)
        pat = CellRow(list(PATTERN), side=SIDE, gap=0.08, indices=False)
        p_name = mono("P", bold=True)
        self.pat_group = VGroup(p_name, pat)
        self.pat, self.row = pat, row
        self.place(0)
        key = legend(["frontier", "comparing", "visited", "conflict", "accepted"]).to_edge(UP, buff=0.45)

        self.play(FadeIn(t_name), FadeIn(row, lag_ratio=0.05), run_time=1.0)
        self.play(FadeIn(self.pat_group, shift=UP * 0.2), FadeIn(key), run_time=0.8)
        self.say("Buscamos el patrón P dentro del texto T.", hold=2.4)

        # Primera aparición, en la posición 0: cinco coincidencias seguidas.
        for k in range(5):
            self.compare(k, k, equal=True, quick=True)
        marks = [highlight(VGroup(*row.cells[0:5]), pad=0.07)]
        self.play(FadeIn(marks[0]), *(c.animate.set_state("accepted") for c in pat.cells), run_time=0.6)
        self.say("Una aparición en la posición 0.", hold=2.0)

        # Lo que haría la búsqueda ingenua: volver a T[1].
        self.play(*(c.animate.set_state(None) for c in pat.cells), run_time=0.3)
        self.play(*self.slide(1), row[1].animate.set_state("current"), run_time=0.7)
        self.say("La búsqueda ingenua vuelve atrás y relee T[1], T[2]…")
        self.play(*self.slide(0), row[1].animate.set_state(None), run_time=0.6)

        # --- 3. La idea en acción ----------------------------------------------------------
        self.play(
            *(row[k].animate.set_state("frontier") for k in range(2, 5)),
            *(pat[k].animate.set_state("frontier") for k in range(2, 5)),
            row[0].animate.set_state("visited"),
            row[1].animate.set_state("visited"),
            run_time=0.6,
        )
        self.say("Pero «aba», lo último leído, ya es el principio de P.")
        self.play(*self.slide(2, ["frontier"] * 3 + [None] * 2), run_time=0.9)
        self.say("Deslizamos P y seguimos justo donde íbamos.", hold=2.6)
        self.compare(5, 3, equal=True)
        self.compare(6, 4, equal=True)
        marks.append(highlight(VGroup(*row.cells[2:7]), pad=0.07))
        self.play(FadeIn(marks[1]), *(c.animate.set_state("accepted") for c in pat.cells), run_time=0.6)
        self.say("Otra aparición, solapada, sin releer nada.", hold=2.4)

        # La «c»: tres comparaciones con T[7]; el patrón se desliza dos veces.
        self.play(
            *self.slide(4, ["frontier"] * 3 + [None] * 2),
            *(row[k].animate.set_state("visited") for k in range(2, 4)),
            run_time=0.8,
        )
        self.compare(7, 3, equal=False)
        self.say("Ante un fallo, el patrón se desliza; el texto no retrocede.")
        self.play(*self.slide(6, ["frontier"] + [None] * 4), run_time=0.7)
        self.compare(7, 1, equal=False)
        self.play(*self.slide(7, [None] * 5), run_time=0.7)
        self.compare(7, 0, equal=False)

        self.play(*self.slide(8), *(row[k].animate.set_state("visited") for k in range(4, 8)), run_time=0.7)
        for k in range(5):
            self.compare(8 + k, k, equal=True, quick=True)
        marks.append(highlight(VGroup(*row.cells[8:13]), pad=0.07))
        self.play(FadeIn(marks[2]), *(c.animate.set_state("accepted") for c in pat.cells), run_time=0.6)
        self.say("Tres apariciones, leyendo cada letra del texto una sola vez.", hold=2.8)

        # --- 4. La tabla π -----------------------------------------------------------------
        self.play(*(FadeOut(m) for m in (row, t_name, self.pat_group, key, *marks)), run_time=0.6)
        self.clear_caption()
        p_row = CellRow(list(PATTERN), side=SIDE, gap=0.08)
        pi_row = CellRow([str(v) for v in PI], side=SIDE, gap=0.08, indices=False)
        table = VGroup(p_row, pi_row).arrange(DOWN, buff=0.25).move_to(UP * 0.9)
        labels = VGroup(
            mono("P", bold=True).next_to(p_row.cells, LEFT, buff=0.3),
            mono("π", bold=True).next_to(pi_row.cells, LEFT, buff=0.3),
        )
        meaning = text("π[i]: largo del borde más largo de P[0..i]", size=SMALL_SIZE + 4, color=INK_MUTED)
        meaning.next_to(table, DOWN, buff=0.45)
        self.play(FadeIn(table), FadeIn(labels), run_time=0.8)
        self.play(FadeIn(meaning, shift=UP * 0.1), run_time=0.5)
        self.say("Los saltos salen de la tabla π, que solo mira el patrón.")
        self.play(
            *(p_row[k].animate.set_state("frontier") for k in (0, 1, 2)),
            pi_row[4].animate.set_state("current"),
            run_time=0.6,
        )
        self.say("π[4] = 3: «aba» empieza y termina «ababa».", hold=3.0)

        # --- 5. El costo -------------------------------------------------------------------
        self.play(*(FadeOut(m) for m in (table, labels, meaning)), run_time=0.6)
        self.clear_caption()
        cost = VGroup(
            text("Cada comparación avanza el texto o desliza el patrón:"),
            MathTex(r"\le 2n \ \text{comparaciones} \;\Rightarrow\; \Theta(n + m)", font_size=58),
            text("Y ningún algoritmo puede bajar de Ω(n + m): hay que leer la entrada.", color=INK_MUTED, size=SMALL_SIZE + 4),
        ).arrange(DOWN, buff=0.55)
        self.play(FadeIn(cost[0], shift=UP * 0.15), run_time=0.6)
        self.play(FadeIn(cost[1], shift=UP * 0.15), run_time=0.8)
        self.wait(2.8)
        self.play(FadeIn(cost[2]), run_time=0.6)
        self.wait(3.2)

        # --- 6. Cortinilla -----------------------------------------------------------------
        self.end_card()

    # ---------------------------------------------------------------------------------------

    def place(self, shift: int) -> None:
        """Coloca el patrón bajo el texto, empezando en la letra ``shift``."""
        self.pat_group[1].cells.align_to(self.row[shift], LEFT)
        self.pat_group[1].cells.next_to(self.row.indices, DOWN, buff=0.75, coor_mask=(0, 1, 0))
        self.pat_group[0].next_to(self.pat_group[1].cells, LEFT, buff=0.3)

    def slide(self, shift: int, states: list | None = None) -> list:
        """Animaciones que deslizan el patrón hasta la letra ``shift`` del texto.

        Cada celda se mueve con su propio ``.animate`` (y, si se da, cambia de estado en la misma
        animación): mezclar el ``.animate`` del grupo con el de sus celdas haría que uno pisara
        al otro.
        """
        delta = self.row[shift].get_left()[0] - self.pat[0].get_left()[0]
        moves = []
        for k in range(len(self.pat)):
            anim = self.pat[k].animate.shift(RIGHT * delta)
            if states is not None:
                anim = anim.set_state(states[k])
            moves.append(anim)
        moves.append(self.pat_group[0].animate.shift(RIGHT * delta))
        return moves

    def compare(self, i: int, q: int, *, equal: bool, quick: bool = False) -> None:
        """Compara T[i] con P[q]: las dos en «comparando» con «=?», y luego el resultado."""
        top, bottom = self.row[i], self.pat[q]
        link = vertical_link(top, bottom)
        run = 0.25 if quick else 0.45
        self.play(
            top.animate.set_state("comparing"),
            bottom.animate.set_state("comparing"),
            FadeIn(link),
            run_time=run,
        )
        if not quick:
            self.wait(0.4)
        if equal:
            self.play(
                top.animate.set_state("frontier"),
                bottom.animate.set_state("frontier"),
                FadeOut(link),
                run_time=run,
            )
        else:
            self.play(top.animate.set_state("conflict"), FadeOut(link), run_time=run)
            self.wait(0.3)
            self.play(top.animate.set_state("visited" if q == 0 else None), bottom.animate.set_state(None), run_time=0.3)
