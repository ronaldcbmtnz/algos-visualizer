"""Ejecuta los doctests de todas las implementaciones en Python (constitución: estrategia de pruebas).

Busca src/algorithms/*/implementation.py, importa cada módulo y corre sus ejemplos `>>>`.
Sale con código 1 si algún ejemplo falla, o si un archivo no tiene ningún ejemplo.

Uso:  python scripts/doctests.py
"""

from __future__ import annotations

import doctest
import importlib.util
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PATRON = "src/algorithms/*/implementation.py"


def probar(archivo: Path) -> tuple[int, int]:
    """Devuelve (fallos, intentos) de los doctests de `archivo`."""
    nombre = f"impl_{archivo.parent.name.replace('-', '_')}"
    spec = importlib.util.spec_from_file_location(nombre, archivo)
    if spec is None or spec.loader is None:
        raise ImportError(f"No se pudo cargar {archivo}")
    modulo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modulo)
    resultado = doctest.testmod(modulo, verbose=False)
    return resultado.failed, resultado.attempted


def main() -> int:
    # La consola de Windows no siempre usa UTF-8; los mensajes llevan tildes y ✔/✘.
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    archivos = sorted(RAIZ.glob(PATRON))
    if not archivos:
        print(f"Sin implementaciones en Python todavía ({PATRON}).")
        return 0

    total_fallos = 0
    for archivo in archivos:
        relativo = archivo.relative_to(RAIZ).as_posix()
        fallos, intentos = probar(archivo)
        if intentos == 0:
            print(f"✘ {relativo}: no tiene ejemplos >>> (la guía de contenido exige al menos 2)")
            total_fallos += 1
        elif fallos:
            print(f"✘ {relativo}: {fallos} de {intentos} ejemplos fallan")
            total_fallos += fallos
        else:
            print(f"✔ {relativo}: {intentos} ejemplos correctos")

    return 1 if total_fallos else 0


if __name__ == "__main__":
    sys.exit(main())
