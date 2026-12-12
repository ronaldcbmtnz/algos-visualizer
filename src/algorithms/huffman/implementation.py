"""Códigos de Huffman (algosMATCOM).

Un árbol es una hoja (un símbolo) o una pareja (izquierda, derecha). Las reglas son las de la
demo: a igual frecuencia sale primero el árbol más antiguo, y el primero que sale queda a la
izquierda (bit 0).
"""

import heapq
from collections import Counter


def huffman(texto):
    """Árbol de Huffman de un texto, fusionando siempre los dos árboles menos frecuentes.

    >>> huffman("aab")
    ('b', 'a')
    >>> huffman("aaaa")
    'a'
    """
    cuenta = Counter(texto)  # en orden de primera aparición
    if not cuenta:
        raise ValueError("El texto no puede estar vacío.")
    # (frecuencia, número, árbol): a igual frecuencia, el de número menor es el más antiguo.
    cola = [(f, i, s) for i, (s, f) in enumerate(cuenta.items())]
    heapq.heapify(cola)
    siguiente = len(cola)
    while len(cola) > 1:
        fx, _, x = heapq.heappop(cola)
        fy, _, y = heapq.heappop(cola)
        heapq.heappush(cola, (fx + fy, siguiente, (x, y)))
        siguiente += 1
    return cola[0][2]


def codigos(v, p=""):
    """Código de cada símbolo: el camino desde la raíz, 0 a la izquierda y 1 a la derecha.

    >>> codigos(huffman("ferrocarril"))
    {'o': '000', 'c': '001', 'a': '010', 'i': '011', 'l': '100', 'f': '1010', 'e': '1011', 'r': '11'}
    >>> codigos(huffman("aaaa"))
    {'a': '0'}
    """
    if not isinstance(v, tuple):  # v es hoja
        return {v: p or "0"}  # «0» si la hoja es la raíz: un solo símbolo
    izquierda, derecha = v
    return {**codigos(izquierda, p + "0"), **codigos(derecha, p + "1")}


def bits(texto):
    """Bits que ocupa el texto codificado con su código de Huffman.

    >>> bits("ferrocarril")
    31
    >>> bits("abracadabra")
    23
    """
    tabla = codigos(huffman(texto))
    return sum(len(tabla[c]) for c in texto)
