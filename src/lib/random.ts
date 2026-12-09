/**
 * Números pseudoaleatorios con semilla, para los ejemplos aleatorios (REQ-3.2) y las pruebas con
 * semilla fija (constitución, estrategia de pruebas): la misma semilla da siempre la misma serie.
 */

/** Generador: cada llamada devuelve un número en [0, 1). */
export type Random = () => number;

/**
 * Crea un generador mulberry32: pequeño, rápido y de sobra para ejemplos y pruebas (no sirve para
 * criptografía). La semilla se usa como entero de 32 bits.
 */
export function createRandom(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Entero uniforme entre `min` y `max`, ambos incluidos. */
export function randomInt(random: Random, min: number, max: number): number {
  return min + Math.floor(random() * (max - min + 1));
}

/** Semilla nueva para cuando el estudiante pide un ejemplo aleatorio. */
export function freshSeed(): number {
  return Math.floor(Math.random() * 2 ** 32);
}
