import type { InputSpec } from '@/core/input';
import { createRandom, randomInt } from '@/lib/random';

/** Elementos como máximo: con más, las celdas no caben a lo ancho. */
export const MAX_LENGTH = 12;
/** Rango de cada elemento: dos cifras caben en una celda. */
export const MIN_VALUE = -99;
export const MAX_VALUE = 99;

const INTEGER = /^[-−]?\d+$/;

/** Entrada de la demo: un arreglo de enteros escrito separado por comas o espacios. */
export const maxInput: InputSpec<readonly number[]> = {
  fields: [
    { id: 'values', label: 'Arreglo A', hint: 'Enteros separados por comas, por ejemplo: 4, 9, 2' },
  ],
  initial: [4, 9, 2, 7, 11, 5],
  limits: `Entre 1 y ${MAX_LENGTH} enteros, cada uno entre −99 y 99.`,

  parse(raw) {
    const parts = (raw['values'] ?? '').split(/[\s,;]+/).filter((part) => part !== '');
    if (parts.length === 0) {
      return { ok: false, field: 'values', error: 'Escribe al menos un número.' };
    }
    if (parts.length > MAX_LENGTH) {
      return {
        ok: false,
        field: 'values',
        error: `Como máximo ${MAX_LENGTH} números; escribiste ${parts.length}.`,
      };
    }
    const values: number[] = [];
    for (const part of parts) {
      if (!INTEGER.test(part)) {
        return { ok: false, field: 'values', error: `«${part}» no es un número entero.` };
      }
      const value = Number(part.replace('−', '-'));
      if (value < MIN_VALUE || value > MAX_VALUE) {
        return {
          ok: false,
          field: 'values',
          error: `${part} está fuera del rango permitido, de −99 a 99.`,
        };
      }
      values.push(value);
    }
    return { ok: true, value: values };
  },

  format: (values) => ({ values: values.join(', ') }),

  random(seed = 1) {
    const random = createRandom(seed);
    const length = randomInt(random, 5, 10);
    return Array.from({ length }, () => randomInt(random, -20, 60));
  },

  // Creciente: cada comparación cambia el máximo, así hay el mayor número de pasos posible.
  worstCase: () => Array.from({ length: MAX_LENGTH }, (_, i) => (i + 1) * 5),
};
