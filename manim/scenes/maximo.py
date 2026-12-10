"""Video de la plantilla: el máximo de un arreglo (T35).

Es la escena de referencia para los videos de los algoritmos: sigue el guion de la guía de
contenido (§7) y usa solo lo que ofrece ``estilo.py``. Render: ``.\\manim\\render.ps1 maximo``

Guion (unos 50 s, sin voz):
  1. Portada: el problema.
  2. El ejemplo: A = [4, 9, 2, 7, 11, 5].
  3. La idea en acción: m guarda el mayor visto; cada elemento se compara una vez con m.
  4. El resultado y el costo: n − 1 comparaciones, y ningún algoritmo de comparaciones usa menos.
  5. Cortinilla algosMATCOM.

Estados (guía visual §3): la celda que se mira es «actual»; ella y m se «comparan»; el máximo
provisional es «frontera» (candidato); lo ya mirado, «visitado»; el máximo final, «aceptado».
"""

from manim import DOWN, LEFT, RIGHT, UP, FadeIn, FadeOut, Transform, VGroup

from estilo import (
    INK_MUTED,
    SMALL_SIZE,
    AlgosScene,
    Cell,
    CellRow,
    MathTex,
    compare_link,
    legend,
    mono,
    text,
)

VALUES = [4, 9, 2, 7, 11, 5]


class Maximo(AlgosScene):
    def construct(self) -> None:
        self.title_card(
            "Máximo de un arreglo",
            "Encuentra el mayor elemento mirando cada uno una sola vez.",
        )

        # --- 2. El ejemplo ------------------------------------------------------------------
        row = CellRow(VALUES).move_to(DOWN * 0.2 + RIGHT * 1.2)
        name = mono("A", bold=True).next_to(row.cells, LEFT, buff=0.35)
        m_cell = Cell(VALUES[0], "frontier")
        m_name = mono("m", bold=True)
        m_group = VGroup(m_name, m_cell).arrange(RIGHT, buff=0.25)
        m_group.next_to(name, LEFT, buff=1.0).align_to(row.cells, DOWN)
        key = legend(["comparing", "frontier", "visited", "accepted"])
        key.to_edge(UP, buff=0.6)

        self.play(FadeIn(name), FadeIn(row, lag_ratio=0.1), run_time=1.0)
        self.say("¿Cuál es el mayor? ¿Hace falta ordenar los números?")

        # --- 3. La idea en acción -----------------------------------------------------------
        self.play(FadeIn(key), FadeIn(m_group, shift=RIGHT * 0.2), row[0].animate.set_state("frontier"))
        self.say("m guarda el mayor elemento visto hasta ahora.")

        best = 0
        for i in range(1, len(VALUES)):
            value = VALUES[i]
            link = compare_link(m_cell, row[i], bend=0.45 + 0.12 * i)
            self.play(
                row[i].animate.set_state("comparing"),
                m_cell.animate.set_state("comparing"),
                FadeIn(link),
                run_time=0.5,
            )
            if i <= 2 or value > VALUES[best]:
                verdict = "supera" if value > VALUES[best] else "no supera"
                self.say(f"¿{value} > {VALUES[best]}?  {value} {verdict} a m.", hold=1.4)
            else:
                self.wait(0.5)

            if value > VALUES[best]:
                # Nuevo máximo provisional: el anterior queda visitado y m cambia de valor.
                new_m = Cell(value, "frontier").move_to(m_cell)
                self.play(
                    Transform(m_cell, new_m),
                    row[best].animate.set_state("visited"),
                    row[i].animate.set_state("frontier"),
                    FadeOut(link),
                    run_time=0.7,
                )
                best = i
            else:
                self.play(
                    m_cell.animate.set_state("frontier"),
                    row[i].animate.set_state("visited"),
                    FadeOut(link),
                    run_time=0.5,
                )

        # --- 4. El resultado y el costo -----------------------------------------------------
        self.play(row[best].animate.set_state("accepted"), m_cell.animate.set_state("accepted"))
        self.say(f"Al terminar, m = {VALUES[best]} es el máximo. Nunca volvimos atrás.")

        self.play(*(FadeOut(mob) for mob in (row, name, m_group, key)), run_time=0.6)
        self.clear_caption()
        cost = VGroup(
            text("Cada elemento, salvo el primero, se compara una vez con m:"),
            MathTex(r"n - 1 \ \text{comparaciones} \;=\; \Theta(n)", font_size=60),
            text("Y ningún algoritmo que solo compare puede usar menos.", color=INK_MUTED, size=SMALL_SIZE + 4),
        ).arrange(DOWN, buff=0.55)
        self.play(FadeIn(cost[0], shift=UP * 0.15), run_time=0.6)
        self.play(FadeIn(cost[1], shift=UP * 0.15), run_time=0.8)
        self.wait(2.5)
        self.play(FadeIn(cost[2]), run_time=0.6)
        self.wait(3.0)

        # --- 5. Cortinilla ------------------------------------------------------------------
        self.end_card()
