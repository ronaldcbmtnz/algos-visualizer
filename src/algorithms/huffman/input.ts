import type { InputSpec } from '@/core/input';
import { createRandom, randomInt } from '@/lib/random';
import type { HuffmanInput } from './algorithm';

/** Caracteres como máximo: con más, la tabla de códigos y los pasos se alargan sin enseñar más. */
export const MAX_LENGTH = 40;
/** Símbolos distintos como máximo: son las hojas del árbol, y tienen que caber a lo ancho. */
export const MAX_SYMBOLS = 10;

/** Saltos de línea, tabuladores y otros caracteres de control: no se pueden ver en una celda. */
const CONTROL = /\p{Cc}/u;

/** Frecuencias de Fibonacci: obligan a Huffman a hacer el árbol más profundo posible. */
const FIBONACCI = [1, 1, 2, 3, 5, 8, 13];

/** Entrada de Huffman: un texto, en un campo. */
export const huffmanInput: InputSpec<HuffmanInput> = {
  fields: [
    {
      id: 'text',
      label: 'Texto a comprimir',
      hint: `Letras, dígitos, espacios o signos: hasta ${MAX_LENGTH} caracteres y ${MAX_SYMBOLS} distintos`,
    },
  ],
  // El ejemplo de «Intuición con un ejemplo»: la r se queda con 2 bits, y Shannon-Fano gasta uno
  // más que Huffman (32 frente a 31).
  initial: { text: 'ferrocarril' },
  limits: `De 1 a ${MAX_LENGTH} caracteres, con ${MAX_SYMBOLS} símbolos distintos como mucho.`,

  parse(raw) {
    const text = (raw['text'] ?? '').trim();
    if (text === '') return { ok: false, field: 'text', error: 'Escribe un texto.' };
    if (CONTROL.test(text)) {
      return { ok: false, field: 'text', error: 'Usa una sola línea, sin tabuladores.' };
    }
    const length = [...text].length;
    if (length > MAX_LENGTH) {
      return {
        ok: false,
        field: 'text',
        error: `Como máximo ${MAX_LENGTH} caracteres; escribiste ${length}.`,
      };
    }
    const distinct = new Set(text).size;
    if (distinct > MAX_SYMBOLS) {
      return {
        ok: false,
        field: 'text',
        error: `Como máximo ${MAX_SYMBOLS} símbolos distintos; tu texto tiene ${distinct}.`,
      };
    }
    return { ok: true, value: { text } };
  },

  format: ({ text }) => ({ text }),

  // Entre 5 y 8 letras con frecuencias muy desiguales (así el árbol no sale equilibrado), en un
  // orden al azar.
  random(seed = 1) {
    const random = createRandom(seed);
    const pool = [...'aeiorsnlctdu'];
    const k = randomInt(random, 5, 8);
    const letters: string[] = [];
    while (letters.length < k) {
      const c = pool[randomInt(random, 0, pool.length - 1)]!;
      if (!letters.includes(c)) letters.push(c);
    }
    const counts = letters.map(() => randomInt(random, 1, 7));
    const chars = letters.flatMap((c, i) => Array.from({ length: counts[i]! }, () => c));
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomInt(random, 0, i);
      [chars[i], chars[j]] = [chars[j]!, chars[i]!];
    }
    return { text: chars.slice(0, MAX_LENGTH).join('') };
  },

  // Frecuencias de Fibonacci (1, 1, 2, 3, 5, 8, 13): el árbol sale como una oruga y el código más
  // largo llega a n − 1 = 6 bits.
  worstCase: () => ({
    text: FIBONACCI.map((count, i) => 'abcdefg'[i]!.repeat(count)).join(''),
  }),
};
