import { describe, expect, it } from 'vitest';
import { createRandom, freshSeed, randomInt } from './random';

/** Los primeros `n` números de un generador. */
function take(random: () => number, n: number): number[] {
  return Array.from({ length: n }, () => random());
}

describe('createRandom', () => {
  it('con la misma semilla da la misma serie', () => {
    expect(take(createRandom(42), 20)).toEqual(take(createRandom(42), 20));
  });

  it('con semillas distintas da series distintas', () => {
    expect(take(createRandom(1), 20)).not.toEqual(take(createRandom(2), 20));
  });

  it('da números en [0, 1)', () => {
    for (const value of take(createRandom(7), 1000)) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe('randomInt', () => {
  it('da enteros entre los dos extremos, incluidos, y llega a ambos', () => {
    const random = createRandom(2026);
    const values = Array.from({ length: 500 }, () => randomInt(random, -3, 3));

    expect(values.every((v) => Number.isInteger(v) && v >= -3 && v <= 3)).toBe(true);
    expect(new Set(values)).toEqual(new Set([-3, -2, -1, 0, 1, 2, 3]));
  });
});

describe('freshSeed', () => {
  it('da un entero de 32 bits sin signo', () => {
    const seed = freshSeed();
    expect(Number.isInteger(seed)).toBe(true);
    expect(seed).toBeGreaterThanOrEqual(0);
    expect(seed).toBeLessThan(2 ** 32);
  });
});
