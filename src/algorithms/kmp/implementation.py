"""Knuth-Morris-Pratt: busca un patrón en un texto sin retroceder nunca en el texto.

Mismos nombres e índices (desde 0) que el pseudocódigo: una comparación por vuelta de cada bucle.
"""


def prefijo(p: str) -> list[int]:
    """Tabla π: pi[i] es la longitud del borde propio más largo de p[0..i].

    >>> prefijo("ababa")
    [0, 0, 1, 2, 3]
    >>> prefijo("aabaaab")
    [0, 1, 0, 1, 2, 2, 3]
    """
    m = len(p)
    pi = [0] * m
    i, k = 1, 0
    while i < m:
        if p[i] == p[k]:
            k += 1
            pi[i] = k
            i += 1
        elif k > 0:
            k = pi[k - 1]  # prueba un borde más corto
        else:
            pi[i] = 0
            i += 1
    return pi


def kmp(t: str, p: str) -> list[int]:
    """Devuelve las posiciones de t donde empieza una aparición de p (p no vacío).

    >>> kmp("abababacababa", "ababa")
    [0, 2, 8]
    >>> kmp("aaaa", "b")
    []
    """
    n, m = len(t), len(p)
    pi = prefijo(p)
    apariciones = []
    i, q = 0, 0
    while i < n:
        if t[i] == p[q]:
            i += 1
            q += 1
            if q == m:
                apariciones.append(i - m)
                q = pi[m - 1]
        elif q > 0:
            q = pi[q - 1]  # desliza el patrón; i no retrocede
        else:
            i += 1
    return apariciones
