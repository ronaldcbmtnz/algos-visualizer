"""A* en una rejilla con cuatro heurísticas admisibles."""

from math import hypot


def a_star(grid: list[str], heuristic: str = "manhattan") -> tuple[list[tuple[int, int]] | None, int]:
    """Busca un camino mínimo con movimientos ortogonales de costo uno.

    >>> a_star(["S.G"])[1]
    2
    >>> a_star(["S#G", "..."])[0]
    [(0, 0), (1, 0), (1, 1), (1, 2), (0, 2)]
    """
    rows = len(grid)
    columns = len(grid[0])
    if heuristic not in {"cero", "manhattan", "euclidea", "chebyshev"}:
        raise ValueError("Heurística desconocida.")
    start = next(
        (r, c)
        for r, line in enumerate(grid)
        for c, cell in enumerate(line)
        if cell == "S"
    )
    goal = next(
        (r, c)
        for r, line in enumerate(grid)
        for c, cell in enumerate(line)
        if cell == "G"
    )

    def estimate(position: tuple[int, int]) -> float:
        dr = abs(position[0] - goal[0])
        dc = abs(position[1] - goal[1])
        if heuristic == "cero":
            return 0
        if heuristic == "euclidea":
            return hypot(dr, dc)
        if heuristic == "chebyshev":
            return max(dr, dc)
        return dr + dc

    frontier = {start}
    costs = {start: 0}
    parents: dict[tuple[int, int], tuple[int, int]] = {}
    closed: set[tuple[int, int]] = set()

    while frontier:
        current = min(
            frontier,
            key=lambda position: (
                costs[position] + estimate(position),
                estimate(position),
                position[0],
                position[1],
            ),
        )
        frontier.remove(current)
        if current in closed:
            continue
        if current == goal:
            path = [goal]
            while path[-1] != start:
                path.append(parents[path[-1]])
            path.reverse()
            return path, costs[goal]
        closed.add(current)
        for neighbor in (
            (current[0] - 1, current[1]),
            (current[0], current[1] + 1),
            (current[0] + 1, current[1]),
            (current[0], current[1] - 1),
        ):
            row, column = neighbor
            if not (0 <= row < rows and 0 <= column < columns):
                continue
            if grid[row][column] == "#":
                continue
            tentative = costs[current] + 1
            if tentative >= costs.get(neighbor, float("inf")):
                continue
            parents[neighbor] = current
            costs[neighbor] = tentative
            closed.discard(neighbor)
            frontier.add(neighbor)
    return None, -1
