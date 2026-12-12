import type { InputSpec, ParseResult } from '@/core/input';
import { createRandom, randomInt } from '@/lib/random';
import { MAX_N, type MillerRabinInput } from './algorithm';

export const MAX_BASES = 8;

type Check<T> = { ok: true; value: T } | { ok: false; field: string; error: string };

/** Si n se resuelve sin probar bases: 2, 3 o par. */
const isTrivial = (n: number) => n <= 3 || n % 2 === 0;

export function parseN(raw: string | undefined): Check<number> {
  const text = (raw ?? '').trim();
  if (!/^\d+$/.test(text)) {
    return { ok: false, field: 'n', error: 'Escribe n como un número entero, sin signos.' };
  }
  const n = Number(text);
  if (n < 2 || n > MAX_N) {
    return { ok: false, field: 'n', error: `n debe estar entre 2 y ${MAX_N}.` };
  }
  return { ok: true, value: n };
}

function parseBases(raw: string | undefined, n: number): Check<number[]> {
  // Con 2, 3 o un par no se prueba ninguna base: lo que haya en el campo no importa.
  if (isTrivial(n)) return { ok: true, value: [] };
  const fail = (error: string) => ({ ok: false as const, field: 'bases', error });
  const tokens = (raw ?? '').split(/[\s,;]+/).filter((token) => token !== '');
  if (tokens.length === 0) return fail('Indica al menos una base para probar.');
  if (tokens.length > MAX_BASES) {
    return fail(`Como máximo ${MAX_BASES} bases; escribiste ${tokens.length}.`);
  }
  const bases: number[] = [];
  for (const token of tokens) {
    if (!/^\d+$/.test(token)) return fail(`«${token}» no es una base entera.`);
    const base = Number(token);
    if (base < 2 || base > n - 2) {
      return fail(`La base ${token} no vale: con n = ${n}, va de 2 a ${n - 2}.`);
    }
    if (bases.includes(base)) return fail(`La base ${base} está repetida.`);
    bases.push(base);
  }
  return { ok: true, value: bases };
}

/** Bases distintas al azar entre 2 y n − 2, como en el uso real del algoritmo. */
export function randomBases(n: number, count: number, random: () => number): number[] {
  const bases = new Set<number>();
  while (bases.size < Math.min(count, n - 3)) bases.add(randomInt(random, 2, n - 2));
  return [...bases];
}

/** Entrada de la demo: el número y las bases. */
export const millerRabinInput: InputSpec<MillerRabinInput> = {
  fields: [
    { id: 'n', label: 'Número n', hint: `Entero de 2 a ${MAX_N}.` },
    {
      id: 'bases',
      label: 'Bases a',
      hint: `Hasta ${MAX_BASES}, separadas por comas, de 2 a n − 2. En la práctica se eligen al azar.`,
    },
  ],
  // 561 = 3 · 11 · 17 es de Carmichael: 50 es una base mentirosa y 2, un testigo.
  initial: { n: 561, bases: [50, 2] },
  limits: `n de 2 a ${MAX_N} y hasta ${MAX_BASES} bases distintas.`,
  parse(raw): ParseResult<MillerRabinInput> {
    const n = parseN(raw['n']);
    if (!n.ok) return n;
    const bases = parseBases(raw['bases'], n.value);
    if (!bases.ok) return bases;
    return { ok: true, value: { n: n.value, bases: bases.value } };
  },
  format: ({ n, bases }) => ({ n: String(n), bases: bases.join(', ') }),
  random(seed = 1) {
    const random = createRandom(seed);
    const n = 2 * randomInt(random, 10, (MAX_N - 1) / 2) + 1;
    return { n, bases: randomBases(n, 3, random) };
  },
  // Un primo pasa todas las bases, así que no se puede terminar antes; con n = 8191, d = 4095
  // tiene todos sus bits a 1 y cada bit cuesta dos multiplicaciones.
  worstCase: () => ({ n: 8191, bases: [2, 3, 5, 7, 11, 13, 17, 19] }),
};

/** Entrada de la comparación con la división de prueba: solo el número. */
export const numberInput: InputSpec<number> = {
  fields: [{ id: 'n', label: 'Número n', hint: `Impar o par, de 2 a ${MAX_N}.` }],
  initial: 9973,
  limits: `n de 2 a ${MAX_N}.`,
  parse: (raw) => parseN(raw['n']),
  format: (n) => ({ n: String(n) }),
  random: (seed = 1) => millerRabinInput.random(seed).n,
  // El mayor primo permitido: la división de prueba tiene que llegar hasta √n.
  worstCase: () => 9973,
};
