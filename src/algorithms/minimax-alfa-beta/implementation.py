"""Minimax con poda α-β (algosMATCOM).

El árbol del juego es una lista anidada: una hoja es un número y un nodo interno es la lista de
sus hijos, de izquierda a derecha. La raíz es MAX y los niveles alternan MAX y MIN.
"""

import math


def arbol(b, hojas):
    """Árbol uniforme de ramificación b con esas hojas, de izquierda a derecha.

    >>> arbol(2, [5, 2, 8, 1])
    [[5, 2], [8, 1]]
    >>> arbol(3, [3, 7, 1, 6, 2, 9, 8, 4, 5])
    [[3, 7, 1], [6, 2, 9], [8, 4, 5]]
    """
    nivel = list(hojas)
    while len(nivel) > 1:
        nivel = [nivel[i:i + b] for i in range(0, len(nivel), b)]
    return nivel[0]


def alfa_beta(v, alfa=-math.inf, beta=math.inf, es_max=True, vistas=None):
    """Valor minimax de v con poda α-β (forma «fail-soft», como el pseudocódigo).

    Si se pasa una lista en `vistas`, se le añade cada hoja evaluada, en orden.

    >>> alfa_beta(arbol(3, [3, 7, 1, 6, 2, 9, 8, 4, 5]))
    4
    >>> vistas = []
    >>> alfa_beta(arbol(2, [5, 2, 8, 1, 4, 3, 9, 6]), vistas=vistas)
    5
    >>> vistas  # el 1, el 9 y el 6 nunca se miran
    [5, 2, 8, 4, 3]
    """
    if not isinstance(v, list):  # v es hoja
        if vistas is not None:
            vistas.append(v)
        return v
    if es_max:
        mejor = -math.inf
        for h in v:
            x = alfa_beta(h, alfa, beta, False, vistas)
            mejor = max(mejor, x)
            alfa = max(alfa, mejor)
            if alfa >= beta:
                return mejor  # poda
        return mejor
    mejor = math.inf  # v es MIN
    for h in v:
        x = alfa_beta(h, alfa, beta, True, vistas)
        mejor = min(mejor, x)
        beta = min(beta, mejor)
        if alfa >= beta:
            return mejor  # poda
    return mejor
