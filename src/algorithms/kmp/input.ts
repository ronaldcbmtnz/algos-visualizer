import type { InputSpec } from '@/core/input';
import { createRandom, randomInt } from '@/lib/random';
import type { KmpInput } from './algorithm';

/** Letras del texto como máximo: con más, las celdas no caben a lo ancho. */
export const MAX_TEXT = 24;
/** Letras del patrón como máximo. */
export const MAX_PATTERN = 8;

/** Letras o dígitos (también con tilde o ñ), sin espacios: cada celda es un carácter. */
const ALLOWED = /^[\p{L}\p{N}]+$/u;

function check(
  field: 'text' | 'pattern',
  raw: string | undefined,
  name: string,
  max: number,
): { ok: true; value: string } | { ok: false; field: string; error: string } {
  const value = (raw ?? '').trim();
  if (value === '') return { ok: false, field, error: `Escribe ${name}.` };
  if (!ALLOWED.test(value)) {
    const bad = [...value].find((c) => !ALLOWED.test(c)) ?? '';
    const shown = bad.trim() === '' ? 'espacios' : `«${bad}»`;
    return {
      ok: false,
      field,
      error: `Solo letras y dígitos, sin espacios: cada celda es un carácter (sobran ${shown}).`,
    };
  }
  const length = [...value].length;
  if (length > max) {
    return { ok: false, field, error: `Como máximo ${max} caracteres; escribiste ${length}.` };
  }
  return { ok: true, value };
}

/** Entrada de KMP: el texto y el patrón, en dos campos. */
export const kmpInput: InputSpec<KmpInput> = {
  fields: [
    { id: 'text', label: 'Texto T', hint: 'Letras o dígitos, sin espacios: abababacababa' },
    { id: 'pattern', label: 'Patrón P', hint: 'Lo que se busca: ababa' },
  ],
  // El ejemplo de «Intuición con un ejemplo»: dos apariciones solapadas y un fallo en la «c».
  initial: { text: 'abababacababa', pattern: 'ababa' },
  limits: `Texto de 1 a ${MAX_TEXT} caracteres y patrón de 1 a ${MAX_PATTERN}.`,

  parse(raw) {
    const text = check('text', raw['text'], 'el texto', MAX_TEXT);
    if (!text.ok) return text;
    const pattern = check('pattern', raw['pattern'], 'el patrón', MAX_PATTERN);
    if (!pattern.ok) return pattern;
    return { ok: true, value: { text: text.value, pattern: pattern.value } };
  },

  format: ({ text, pattern }) => ({ text, pattern }),

  // Sobre {a, b}, para que haya coincidencias parciales, fallos y apariciones.
  random(seed = 1) {
    const random = createRandom(seed);
    const word = (length: number) =>
      Array.from({ length }, () => (randomInt(random, 0, 1) === 0 ? 'a' : 'b')).join('');
    const pattern = word(randomInt(random, 3, 5));
    const text = word(randomInt(random, 14, 20));
    return { text, pattern };
  },

  // aⁿ con aaaab: la ingenua hace (n − m + 1)·m comparaciones y KMP roza su cota de 2n.
  worstCase: () => ({ text: 'a'.repeat(MAX_TEXT), pattern: 'aaaab' }),
};
