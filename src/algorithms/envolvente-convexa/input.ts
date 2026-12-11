import type { InputSpec } from '@/core/input';
import { createRandom, randomInt } from '@/lib/random';
import { cross, type Point } from './algorithm';

/** Puntos como máximo: se nombran con letras (A…P) y se distinguen bien en el dibujo. */
export const MAX_POINTS = 16;
/** Coordenadas enteras de 0 a 20: la rejilla del editor con clic. */
export const MAX_COORD = 20;

const PAIR = /\(?\s*(-?\d+)\s*[,;]\s*(-?\d+)\s*\)?/gy;

/** Lee «(2, 3) (5, 1) …»: pares x, y separados por espacios o con paréntesis. */
function readPairs(raw: string): Point[] | string {
  const text = raw.trim();
  const points: Point[] = [];
  let index = 0;
  while (index < text.length) {
    while (/[\s,;]/.test(text[index] ?? '')) index += 1;
    if (index >= text.length) break;
    PAIR.lastIndex = index;
    const match = PAIR.exec(text);
    if (match === null) {
      const rest = text.slice(index, index + 12);
      return `No entiendo «${rest}»: escribe cada punto como (x, y).`;
    }
    points.push({ x: Number(match[1]), y: Number(match[2]) });
    index = PAIR.lastIndex;
  }
  return points;
}

/** Comprueba una lista de puntos: tamaño, rango, repetidos y que no estén todos alineados. */
export function validatePoints(points: readonly Point[]): string | null {
  if (points.length < 3) return 'Escribe al menos 3 puntos.';
  if (points.length > MAX_POINTS) {
    return `Como máximo ${MAX_POINTS} puntos; hay ${points.length}.`;
  }
  const seen = new Set<string>();
  for (const { x, y } of points) {
    if (x < 0 || x > MAX_COORD || y < 0 || y > MAX_COORD) {
      return `(${x}, ${y}) se sale de la rejilla: cada coordenada va de 0 a ${MAX_COORD}.`;
    }
    const key = `${x},${y}`;
    if (seen.has(key)) return `El punto (${x}, ${y}) está repetido.`;
    seen.add(key);
  }
  const [a, b] = points as [Point, Point];
  if (points.every((c) => cross(a, b, c) === 0)) {
    return 'Todos los puntos están alineados: la envolvente sería solo un segmento.';
  }
  return null;
}

/** Entrada de la envolvente: puntos de coordenadas enteras, escritos o puestos con clic. */
export const hullInput: InputSpec<readonly Point[]> = {
  fields: [
    {
      id: 'points',
      label: 'Puntos',
      multiline: true,
      hint: 'Pares (x, y) con enteros de 0 a 20; también puedes ponerlos con clic en la rejilla.',
    },
  ],
  // El ejemplo de «Intuición con un ejemplo».
  initial: [
    { x: 2, y: 6 },
    { x: 4, y: 2 },
    { x: 5, y: 9 },
    { x: 7, y: 5 },
    { x: 9, y: 1 },
    { x: 10, y: 7 },
    { x: 12, y: 11 },
    { x: 13, y: 4 },
    { x: 16, y: 7 },
  ],
  limits: `De 3 a ${MAX_POINTS} puntos distintos, no todos alineados.`,

  parse(raw) {
    const result = readPairs(raw['points'] ?? '');
    if (typeof result === 'string') return { ok: false, field: 'points', error: result };
    const error = validatePoints(result);
    return error === null ? { ok: true, value: result } : { ok: false, field: 'points', error };
  },

  format: (points) => ({ points: points.map(({ x, y }) => `(${x}, ${y})`).join(' ') }),

  random(seed = 1) {
    const random = createRandom(seed);
    for (;;) {
      const count = randomInt(random, 8, 12);
      const seen = new Set<string>();
      const points: Point[] = [];
      while (points.length < count) {
        const p = {
          x: randomInt(random, 1, MAX_COORD - 1),
          y: randomInt(random, 1, MAX_COORD - 1),
        };
        if (seen.has(`${p.x},${p.y}`)) continue;
        seen.add(`${p.x},${p.y}`);
        points.push(p);
      }
      if (validatePoints(points) === null) return points;
    }
  },

  // Los 16 puntos en posición convexa: todos están en la envolvente. Andrew sigue en
  // Θ(n log n), pero Jarvis hace unas n − 1 pruebas por vértice: Θ(n²).
  worstCase: () => [
    { x: 6, y: 0 },
    { x: 9, y: 0 },
    { x: 11, y: 1 },
    { x: 12, y: 2 },
    { x: 13, y: 4 },
    { x: 13, y: 7 },
    { x: 12, y: 9 },
    { x: 11, y: 10 },
    { x: 9, y: 11 },
    { x: 6, y: 11 },
    { x: 4, y: 10 },
    { x: 3, y: 9 },
    { x: 2, y: 7 },
    { x: 2, y: 4 },
    { x: 3, y: 2 },
    { x: 4, y: 1 },
  ],
};
