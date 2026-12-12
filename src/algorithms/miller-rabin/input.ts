import type { InputSpec } from '@/core/input';
import { createRandom, randomInt } from '@/lib/random';
import { MAX_N, type MillerRabinInput } from './algorithm';

export { MAX_N };
export const MAX_BASE = 43;
export const MAX_BASES = 8;

type Check<T> = { ok: true; value: T } | { ok: false; field: string; error: string };

function parseN(raw: string | undefined): Check<number> {
  const text = (raw ?? '').trim();
  const n = Number(text);
  if (text === '' || !/^\d+$/.test(text) || !Number.isSafeInteger(n) || n < 2 || n > MAX_N) {
    return {
      ok: false,
      field: 'n',
      error: `Escribe un entero de 2 a ${MAX_N}.`,
    };
  }
  return { ok: true, value: n };
}

function parseBases(raw: string | undefined, n: number): Check<number[]> {
  const text = (raw ?? '').trim();
  if (n === 2 || n === 3 || n % 2 === 0) {
    if (text !== '') {
      return { ok: false, field: 'bases', error: 'Para estos casos base no hacen falta testigos.' };
    }
    return { ok: true, value: [] };
  }
  if (text === '') {
    return { ok: false, field: 'bases', error: 'Indica al menos una base para probar.' };
  }
  const tokens = text.split(/[\s,;]+/).filter(Boolean);
  if (tokens.length > MAX_BASES) {
    return { ok: false, field: 'bases', error: `Prueba como máximo ${MAX_BASES} bases.` };
  }
  const bases: number[] = [];
  for (const token of tokens) {
    if (!/^\d+$/.test(token)) {
      return { ok: false, field: 'bases', error: `«${token}» no es una base entera.` };
    }
    const base = Number(token);
    if (base < 2 || base > Math.min(MAX_BASE, n - 2)) {
      return {
        ok: false,
        field: 'bases',
        error: `Cada base debe estar entre 2 y ${Math.min(MAX_BASE, n - 2)} para que aparezca en el mapa.`,
      };
    }
    if (bases.includes(base)) {
      return { ok: false, field: 'bases', error: `La base ${base} está repetida.` };
    }
    bases.push(base);
  }
  return { ok: true, value: bases };
}

const RANDOM_NUMBERS = [25, 27, 29, 33, 35, 37, 39, 41] as const;

export const millerRabinInput: InputSpec<MillerRabinInput> = {
  fields: [
    { id: 'n', label: 'Número n', hint: `Entero entre 2 y ${MAX_N}.` },
    {
      id: 'bases',
      label: 'Bases a probar',
      hint: `Separadas por comas; hasta ${MAX_BASES}, entre 2 y ${MAX_BASE}.`,
    },
  ],
  initial: { n: 2047, bases: [2, 3] },
  limits: `n de 2 a ${MAX_N}; hasta ${MAX_BASES} bases, de 2 a ${MAX_BASE}.`,
  parse(raw) {
    const n = parseN(raw['n']);
    if (!n.ok) return n;
    const bases = parseBases(raw['bases'], n.value);
    if (!bases.ok) return bases;
    return { ok: true, value: { n: n.value, bases: bases.value } };
  },
  format: ({ n, bases }) => ({ n: String(n), bases: bases.join(', ') }),
  random(seed = 1) {
    const random = createRandom(seed);
    const n = RANDOM_NUMBERS[randomInt(random, 0, RANDOM_NUMBERS.length - 1)]!;
    return { n, bases: [2, 3] };
  },
  worstCase: () => ({
    n: 41,
    bases: [2, 3, 5, 7, 11, 13, 17, 19],
  }),
};
