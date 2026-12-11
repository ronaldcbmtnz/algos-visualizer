"""Envolvente convexa con la cadena monótona de Andrew: O(n log n).

Mismos nombres que el pseudocódigo. Los puntos son pares (x, y) de enteros, así que el signo
del producto cruz es exacto.
"""

Punto = tuple[int, int]


def cruz(o: Punto, a: Punto, b: Punto) -> int:
    """Producto cruz de (a − o) y (b − o): positivo si o → a → b gira a la izquierda.

    >>> cruz((0, 0), (1, 0), (1, 1))
    1
    >>> cruz((0, 0), (1, 0), (2, 0))
    0
    """
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def envolvente(s: list[Punto]) -> list[Punto]:
    """Vértices de la envolvente en sentido antihorario, desde el de más a la izquierda.

    >>> envolvente([(2, 6), (4, 2), (5, 9), (7, 5), (9, 1), (10, 7), (12, 11), (13, 4), (16, 7)])
    [(2, 6), (4, 2), (9, 1), (13, 4), (16, 7), (12, 11), (5, 9)]
    >>> envolvente([(0, 0), (2, 0), (1, 1), (1, 0)])
    [(0, 0), (2, 0), (1, 1)]
    """
    s = sorted(s)  # por x y, si empatan, por y

    def cadena(puntos: list[Punto]) -> list[Punto]:
        c: list[Punto] = []
        for p in puntos:
            while len(c) >= 2 and cruz(c[-2], c[-1], p) <= 0:
                c.pop()  # no gira a la izquierda: c[-1] no está en esta cadena
            c.append(p)
        return c

    inferior = cadena(s)
    superior = cadena(s[::-1])
    return inferior[:-1] + superior[:-1]
