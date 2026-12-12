"""Prueba de primalidad de Miller–Rabin y clasificación de bases."""

from math import gcd


def is_witness(n: int, base: int) -> bool:
    """Indica si `base` demuestra que el impar n ≥ 5 es compuesto.

    >>> is_witness(25, 2)
    True
    >>> is_witness(2047, 2)
    False
    """
    if n < 5 or n % 2 == 0 or not 2 <= base <= n - 2:
        raise ValueError("Se requiere n impar >= 5 y 2 <= base <= n - 2.")
    if gcd(base, n) > 1:
        return True

    d = n - 1
    s = 0
    while d % 2 == 0:
        d //= 2
        s += 1

    value = pow(base, d, n)
    if value in (1, n - 1):
        return False
    for _ in range(1, s):
        value = value * value % n
        if value == n - 1:
            return False
        if value == 1:
            return True
    return True


def miller_rabin(n: int, bases: list[int]) -> tuple[bool, int | None]:
    """Devuelve si n pasa las bases y la primera base testigo, si existe.

    >>> miller_rabin(2047, [2, 3])
    (False, 3)
    >>> miller_rabin(41, [2, 3, 5])
    (True, None)
    >>> miller_rabin(1, [])
    Traceback (most recent call last):
    ...
    ValueError: n debe ser al menos 2.
    """
    if n < 2:
        raise ValueError("n debe ser al menos 2.")
    if n in (2, 3):
        return True, None
    if n % 2 == 0:
        return False, None
    for base in bases:
        if is_witness(n, base):
            return False, base
    return True, None
