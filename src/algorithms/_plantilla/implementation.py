"""Máximo de un arreglo: demo de juguete del reproductor (no se publica)."""


def max_of(a: list[int]) -> int:
    """Devuelve el mayor elemento de una lista no vacía.

    >>> max_of([4, 9, 2, 7, 11, 5])
    11
    >>> max_of([-3])
    -3
    """
    m = a[0]
    for i in range(1, len(a)):
        if a[i] > m:  # nuevo máximo
            m = a[i]
    return m
