"""Video de A* (T44): buscar el camino mínimo con una pista de lo que falta.

Guion (unos 70 s, sin voz; guía de contenido §7):
  1. Portada.
  2. El problema: en el mapa de la demo, G está a 4 casillas de S, pero hay un muro en medio.
  3. La idea: f = g + h es lo que promete cada casilla. A* explora siempre la menor f, y la f que
     sale nunca baja: 4, 6, 8. Al llegar a G, nada promete menos.
  4. Con y sin pista: el mismo mapa con Manhattan y con h = 0 (Dijkstra), 13 casillas frente a 30.
  5. Cortinilla algosMATCOM.

La escena ejecuta A* de verdad, con los mismos empates que la web, así que los números y el orden
son los de la demo.

Estados (guía visual §3): lo descubierto es «frontera»; la casilla que se expande, «actual»; lo ya
expandido, «visitado»; el camino, «aceptado».

Render: ``.\\manim\\render.ps1 a-estrella``
"""

from manim import DOWN, LEFT, RIGHT, UP, FadeIn, FadeOut, MathTex, Square, VGroup

from estilo import INK, INK_MUTED, SMALL_SIZE, AlgosScene, Cell, legend, mono, text

MAP = [".......", "...#...", ".S.#.G.", "...#...", "......."]
START, GOAL = (2, 1), (2, 5)


def search(informed: bool) -> tuple[list[tuple], list[tuple[int, int]]]:
    """A* sobre MAP. Devuelve [(casilla, f, [(vecina nueva, f)…])…] en orden, y el camino."""

    def h(p):
        return abs(p[0] - GOAL[0]) + abs(p[1] - GOAL[1]) if informed else 0

    g, parent, closed, frontier, log = {START: 0}, {}, set(), {START}, []
    while frontier:
        u = min(frontier, key=lambda p: (g[p] + h(p), h(p), p))
        frontier.remove(u)
        closed.add(u)
        found = []
        if u != GOAL:
            for dr, dc in ((-1, 0), (0, 1), (1, 0), (0, -1)):
                v = (u[0] + dr, u[1] + dc)
                inside = 0 <= v[0] < len(MAP) and 0 <= v[1] < len(MAP[0])
                if not inside or MAP[v[0]][v[1]] == "#" or v in closed:
                    continue
                if g[u] + 1 < g.get(v, 99):
                    g[v], parent[v] = g[u] + 1, u
                    frontier.add(v)
                    found.append((v, g[v] + h(v)))
        log.append((u, g[u] + h(u), found))
        if u == GOAL:
            path = [u]
            while path[-1] != START:
                path.append(parent[path[-1]])
            return log, path[::-1]
    raise ValueError("El mapa del video debe tener camino.")


class Board(VGroup):
    """El mapa: muros en tinta sólida y una celda por casilla libre."""

    def __init__(self, side: float) -> None:
        self.cells: dict[tuple[int, int], Cell] = {}
        super().__init__()
        for r, row in enumerate(MAP):
            for c, symbol in enumerate(row):
                if symbol == "#":
                    item = Square(side_length=side, stroke_width=0).set_fill(INK, opacity=1)
                else:
                    item = Cell("" if symbol == "." else symbol, side=side)
                    self.cells[r, c] = item
                self.add(item.move_to((c * (side + 0.06), -r * (side + 0.06), 0)))
        self.center()

    def reveal(self, p: tuple[int, int], f: int):
        """Animación: la casilla entra en la frontera y muestra su f (S y G conservan su letra)."""
        cell = self.cells[p]
        if p in (START, GOAL):
            return cell.animate.set_state("frontier")
        # Una celda nueva encima: animar un texto vacío hasta el número dejaría un rastro.
        shown = Cell(str(f), "frontier", side=cell.side).move_to(cell)
        self.cells[p] = shown
        self.add(shown)
        return FadeIn(shown)


class AEstrella(AlgosScene):
    def construct(self) -> None:
        self.title_card("A* (A estrella)", "El camino más corto, con una pista de lo que falta.")

        # --- 2. El problema -------------------------------------------------------------------
        log, path = search(informed=True)
        board = Board(side=0.82).move_to(LEFT * 2.9 + UP * 0.55)
        key = legend(["frontier", "current", "visited", "accepted"]).to_edge(UP, buff=0.4)
        self.play(FadeIn(board), run_time=0.8)
        self.say("De S a G hay 4 pasos… pero un muro corta el paso.", hold=2.8)

        # --- 3. La idea en acción -------------------------------------------------------------
        formula = MathTex(r"f = g + h", font_size=72, color=INK)
        meaning = VGroup(
            text("g: pasos dados desde S", size=SMALL_SIZE, color=INK_MUTED),
            text("h: pasos que faltan, sin contar muros", size=SMALL_SIZE, color=INK_MUTED),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.18)
        idea = VGroup(formula, meaning).arrange(DOWN, buff=0.4).move_to(RIGHT * 3.6 + UP * 0.9)
        self.play(FadeIn(idea, shift=UP * 0.1), FadeIn(key), run_time=0.7)
        self.say("f es lo que promete cada casilla, en el mejor caso.", hold=3.0)
        self.say("Exploramos siempre la que menos promete costar.", hold=2.6)

        self.play(board.cells[START].animate.set_state("frontier"), run_time=0.3)
        level = log[0][1]
        notes = {6: "Nada con f = 4: el camino de 4 no existe.", 8: "Tampoco de 6. Rodeamos el muro con f = 8."}
        for u, f, found in log:
            if f > level:
                level = f
                self.say(notes[f], hold=2.2)
            cell = board.cells[u]
            self.play(cell.animate.set_state("current"), run_time=0.28)
            if found:
                self.play(*(board.reveal(v, fv) for v, fv in found), run_time=0.32)
            self.play(cell.animate.set_state("visited"), run_time=0.18)
        self.play(*(board.cells[p].animate.set_state("accepted") for p in path), run_time=0.7)
        self.say("Llegamos a G con f = 8, y nada promete menos: es el mínimo.", hold=3.4)

        # --- 4. Con y sin pista ---------------------------------------------------------------
        self.play(FadeOut(board), FadeOut(idea), run_time=0.5)
        self.say("¿Y sin pista, con h = 0? Es Dijkstra.", hold=0.6)
        runs = []
        for informed, title, x in ((True, "A*, con Manhattan", -3.3), (False, "Dijkstra, h = 0", 3.3)):
            small = Board(side=0.66).move_to(RIGHT * x + UP * 0.15)
            name = text(title, size=SMALL_SIZE + 2, bold=True).next_to(small, UP, buff=0.25)
            runs.append((small, name, search(informed)))
        self.play(*(FadeIn(m) for small, name, _ in runs for m in (small, name)), run_time=0.7)
        longest = max(len(steps) for _, _, (steps, _) in runs)
        for k in range(longest):
            moves = []
            for small, _, (steps, _) in runs:
                if k < len(steps):
                    u, _, found = steps[k]
                    moves.append(small.cells[u].animate.set_state("visited"))
                    moves += [small.reveal(v, fv) for v, fv in found]
            self.play(*moves, run_time=0.3)
        counts = [
            mono(f"{len(steps)} casillas", size=SMALL_SIZE + 6, bold=True).next_to(small, DOWN, buff=0.25)
            for small, _, (steps, _) in runs
        ]
        self.play(
            *(small.cells[p].animate.set_state("accepted") for small, _, (_, way) in runs for p in way),
            *(FadeIn(c) for c in counts),
            run_time=0.8,
        )
        self.say("El mismo costo, 8, mirando menos de la mitad.", hold=3.6)

        # --- 5. Cortinilla --------------------------------------------------------------------
        self.end_card()
