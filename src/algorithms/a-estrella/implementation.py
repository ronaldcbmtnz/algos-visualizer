"""A* en una rejilla: camino mínimo de S a G con un montículo.

Mismos nombres que el pseudocódigo. Una casilla es un par (fila, columna) y cada paso, en
horizontal o en vertical, cuesta 1.
"""

from heapq import heappop, heappush
from math import hypot

Casilla = tuple[int, int]

HEURISTICAS = {
    "cero": lambda df, dc: 0,
    "manhattan": lambda df, dc: df + dc,
    "euclidea": lambda df, dc: hypot(df, dc),
    "chebyshev": lambda df, dc: max(df, dc),
}


def buscar(mapa: list[str], simbolo: str) -> Casilla:
    """Posición de un símbolo del mapa.

    >>> buscar(["..S", "G.."], "S")
    (0, 2)
    >>> buscar(["..S", "G.."], "G")
    (1, 0)
    """
    return next((f, fila.index(simbolo)) for f, fila in enumerate(mapa) if simbolo in fila)


def a_estrella(mapa: list[str], heuristica: str = "manhattan") -> tuple[list[Casilla] | None, int]:
    """Devuelve un camino mínimo (o None si no hay) y cuántas casillas se expandieron.

    >>> a_estrella(["S#G", "..."])
    ([(0, 0), (1, 0), (1, 1), (1, 2), (0, 2)], 5)
    >>> mapa = [".......", "...#...", ".S.#.G.", "...#...", "......."]
    >>> [a_estrella(mapa, h)[1] for h in ("manhattan", "cero")]
    [13, 30]
    >>> a_estrella(["S#.", "##.", "..G"])
    (None, 1)
    """
    inicio, meta = buscar(mapa, "S"), buscar(mapa, "G")

    def h(u: Casilla) -> float:
        return HEURISTICAS[heuristica](abs(u[0] - meta[0]), abs(u[1] - meta[1]))

    g = {inicio: 0}
    padre: dict[Casilla, Casilla] = {}
    cerradas: set[Casilla] = set()
    frontera = [(h(inicio), h(inicio), inicio)]  # (f, h, casilla): los empates en f, por h
    while frontera:
        _, _, u = heappop(frontera)
        if u in cerradas:
            continue  # copia antigua: ya salió con una g mejor
        cerradas.add(u)
        if u == meta:
            camino = [u]
            while camino[-1] != inicio:
                camino.append(padre[camino[-1]])
            return camino[::-1], len(cerradas)
        for df, dc in ((-1, 0), (0, 1), (1, 0), (0, -1)):
            v = (u[0] + df, u[1] + dc)
            dentro = 0 <= v[0] < len(mapa) and 0 <= v[1] < len(mapa[0])
            if not dentro or mapa[v[0]][v[1]] == "#" or v in cerradas:
                continue
            if g[u] + 1 < g.get(v, float("inf")):
                g[v] = g[u] + 1
                padre[v] = u
                heappush(frontera, (g[v] + h(v), h(v), v))
    return None, len(cerradas)
