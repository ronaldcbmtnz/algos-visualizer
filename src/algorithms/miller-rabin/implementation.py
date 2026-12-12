"""Prueba de primalidad de Miller-Rabin.

Mismos nombres que el pseudocódigo. pow(a, d, n) calcula a^d mod n por cuadrados sucesivos.
"""

from random import randint


def es_testigo(a: int, n: int) -> bool:
    """Indica si la base a demuestra que n (impar, n >= 5) es compuesto.

    >>> es_testigo(2, 561)
    True
    >>> es_testigo(50, 561)
    False
    >>> any(es_testigo(a, 101) for a in range(2, 100))
    False
    """
    d, s = n - 1, 0
    while d % 2 == 0:
        d, s = d // 2, s + 1
    x = pow(a, d, n)
    if x in (1, n - 1):
        return False
    for _ in range(s - 1):
        x = x * x % n
        if x == n - 1:
            return False
        if x == 1:
            return True  # la raíz anterior no era ni 1 ni -1
    return True


def miller_rabin(n: int, bases: list[int]) -> str:
    """Prueba n >= 2 con las bases dadas.

    >>> miller_rabin(561, [50, 2])
    'compuesto'
    >>> miller_rabin(561, [50])
    'probablemente primo'
    >>> miller_rabin(2, [])
    'primo'
    """
    if n <= 3:
        return "primo"
    if n % 2 == 0:
        return "compuesto"
    for a in bases:
        if es_testigo(a, n):
            return "compuesto"
    return "probablemente primo"


def es_probable_primo(n: int, k: int = 20) -> bool:
    """Con k bases al azar, se equivoca con probabilidad <= 4^-k, y solo si n es compuesto.

    >>> es_probable_primo(2**61 - 1)
    True
    >>> es_probable_primo(2**61 + 1)
    False
    """
    bases = [randint(2, n - 2) for _ in range(k)] if n > 3 else []
    return miller_rabin(n, bases) != "compuesto"
