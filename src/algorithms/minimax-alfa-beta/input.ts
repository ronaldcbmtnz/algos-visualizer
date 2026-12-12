import type { InputSpec } from '@/core/input';
import { createRandom, randomInt } from '@/lib/random';
import { reorder, type MinimaxInput } from './algorithm';

/** Ramificaciones admitidas. */
export const MIN_BRANCHING = 2;
export const MAX_BRANCHING = 4;
/** Hojas como máximo: con más, el árbol no cabe a lo ancho con nodos legibles. */
export const MAX_LEAVES = 16;
/** Valores de las hojas: enteros de dos cifras como mucho, para que quepan en el nodo. */
export const MIN_VALUE = -99;
export const MAX_VALUE = 99;

/** Números de hojas admitidos con ramificación b: las potencias b^d hasta `MAX_LEAVES` (d ≥ 0). */
export function allowedLeafCounts(branching: number): number[] {
  const counts: number[] = [];
  for (let n = 1; n <= MAX_LEAVES; n *= branching) counts.push(n);
  return counts;
}

/** «1, 2, 4, 8 o 16». */
function listWithOr(values: readonly number[]): string {
  return values.length === 1
    ? String(values[0])
    : `${values.slice(0, -1).join(', ')} o ${values.at(-1)}`;
}

/** Número para los mensajes: con el signo menos tipográfico, como en el resto del sitio. */
const shown = (x: number) => (x < 0 ? `−${-x}` : String(x));
/** El rango de valores, para los mensajes: «de −99 a 99». */
const RANGE = `de ${shown(MIN_VALUE)} a ${shown(MAX_VALUE)}`;

/** Entero con signo; acepta también el signo menos tipográfico (−) de las narraciones. */
const INTEGER = /^[-−]?\d+$/;

type Check<T> = { ok: true; value: T } | { ok: false; field: string; error: string };

function parseBranching(raw: string | undefined): Check<number> {
  const text = (raw ?? '').trim();
  const value = Number(text);
  if (text === '' || !/^\d+$/.test(text) || value < MIN_BRANCHING || value > MAX_BRANCHING) {
    return {
      ok: false,
      field: 'branching',
      error: `La ramificación b debe ser un entero de ${MIN_BRANCHING} a ${MAX_BRANCHING}.`,
    };
  }
  return { ok: true, value };
}

function parseLeaves(raw: string | undefined, branching: number): Check<number[]> {
  const text = (raw ?? '').trim();
  if (text === '')
    return { ok: false, field: 'leaves', error: 'Escribe los valores de las hojas.' };
  const tokens = text.split(/[\s,;]+/).filter((token) => token !== '');
  const values: number[] = [];
  for (const token of tokens) {
    if (!INTEGER.test(token)) {
      return { ok: false, field: 'leaves', error: `«${token}» no es un número entero.` };
    }
    const value = Number(token.replace('−', '-'));
    if (value < MIN_VALUE || value > MAX_VALUE) {
      return {
        ok: false,
        field: 'leaves',
        error: `Cada valor debe ser un entero ${RANGE}: «${token}» se sale.`,
      };
    }
    values.push(value);
  }
  const counts = allowedLeafCounts(branching);
  if (!counts.includes(values.length)) {
    return {
      ok: false,
      field: 'leaves',
      error:
        `Con b = ${branching}, el árbol es uniforme y hacen falta ${listWithOr(counts)} hojas ` +
        `(potencias de ${branching}); escribiste ${values.length}.`,
    };
  }
  return { ok: true, value: values };
}

/** Entrada de minimax: la ramificación y las hojas, en dos campos. */
export const minimaxInput: InputSpec<MinimaxInput> = {
  fields: [
    { id: 'branching', label: 'Ramificación b', hint: 'Hijos de cada nodo: 2, 3 o 4' },
    {
      id: 'leaves',
      label: 'Hojas',
      hint: 'Valores de izquierda a derecha, separados por comas: 5, 2, 8, 1, 4, 3, 9, 6',
    },
  ],
  // El ejemplo de «Intuición con un ejemplo»: ya viene en el mejor orden, con una poda en un MAX
  // y otra en un MIN; la segunda se salta el subárbol del 9, el mayor valor del árbol.
  initial: { branching: 2, leaves: [5, 2, 8, 1, 4, 3, 9, 6] },
  limits: `b de ${MIN_BRANCHING} a ${MAX_BRANCHING}; hasta ${MAX_LEAVES} hojas, una potencia de b; valores ${RANGE}.`,

  parse(raw) {
    const branching = parseBranching(raw['branching']);
    if (!branching.ok) return branching;
    const leaves = parseLeaves(raw['leaves'], branching.value);
    if (!leaves.ok) return leaves;
    return { ok: true, value: { branching: branching.value, leaves: leaves.value } };
  },

  format: ({ branching, leaves }) => ({
    branching: String(branching),
    leaves: leaves.join(', '),
  }),

  // Árboles con al menos dos niveles (si no, no hay nada que podar) y valores de 1 a 20.
  random(seed = 1) {
    const random = createRandom(seed);
    const shapes = [
      [2, 3],
      [2, 4],
      [3, 2],
      [4, 2],
    ] as const;
    const [branching, depth] = shapes[randomInt(random, 0, shapes.length - 1)]!;
    const leaves = Array.from({ length: branching ** depth }, () => randomInt(random, 1, 20));
    return { branching, leaves };
  },

  // El árbol más grande, con 1…16 en el peor orden: α-β evalúa las 16 hojas y no poda nada.
  worstCase: () =>
    reorder({ branching: 2, leaves: Array.from({ length: MAX_LEAVES }, (_, i) => i + 1) }, 'worst'),
};
