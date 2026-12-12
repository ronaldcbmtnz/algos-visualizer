import { describe, expect, it } from 'vitest';
import { DEFAULT_MAX_STEPS } from '@/core/steps';
import { createRandom, randomInt, type Random } from '@/lib/random';
import { generateSteps, isWitness, testMillerRabin, type MillerRabinInput } from './algorithm';
import { MAX_N, millerRabinInput } from './input';
import { pseudocode } from './pseudocode';

function isPrimeByTrial(n: number): boolean {
  if (n < 2) return false;
  for (let divisor = 2; divisor * divisor <= n; divisor += 1) {
    if (n % divisor === 0) return false;
  }
  return true;
}

function randomInput(random: Random): MillerRabinInput {
  const n = randomInt(random, 2, MAX_N);
  return {
    n,
    bases: n < 5 || n % 2 === 0 ? [] : [2, 3, 5, 7].filter((base) => base <= n - 2),
  };
}

const random = createRandom(2046);
const INPUTS = [
  { n: 2, bases: [] },
  { n: 3, bases: [] },
  { n: 4, bases: [] },
  { n: 25, bases: [2, 3] },
  { n: 2047, bases: [2, 3] },
  { n: 41, bases: [2, 3, 5, 7] },
  ...Array.from({ length: 150 }, () => randomInput(random)),
];

describe('Miller–Rabin', () => {
  it('rechaza valores fuera del dominio antes de descomponer n − 1', () => {
    expect(() => testMillerRabin({ n: 1, bases: [] })).toThrow(RangeError);
    expect(() => testMillerRabin({ n: MAX_N + 1, bases: [] })).toThrow(RangeError);
  });

  it('rechaza números y bases que no caben en la entrada', () => {
    for (const raw of [
      { n: '1', bases: '' },
      { n: String(MAX_N + 1), bases: '2' },
      { n: '25', bases: '' },
      { n: '25', bases: '2, 2' },
      { n: '25', bases: '2, no' },
    ]) {
      expect(millerRabinInput.parse(raw).ok).toBe(false);
    }
  });

  it('clasifica correctamente los casos conocidos de testigo y mentiroso fuerte', () => {
    expect(isWitness(25, 2)).toBe(true);
    expect(isWitness(2047, 2)).toBe(false);
    expect(isWitness(2047, 3)).toBe(true);
    const row = generateSteps({ n: 2047, bases: [2, 3] })[0]!.state.map.find(
      (entry) => entry.n === 2047,
    )!;
    expect(row.cells.find((cell) => cell.base === 2)?.kind).toBe('liar');
    expect(row.cells.find((cell) => cell.base === 3)?.kind).toBe('witness');
    expect(testMillerRabin({ n: 2047, bases: [2, 3] })).toMatchObject({
      probablePrime: false,
      witness: 3,
      basesPassed: 1,
    });
  });

  it('coincide con el oráculo de división de prueba para cien entradas aleatorias', () => {
    for (const input of INPUTS) {
      expect(testMillerRabin(input).probablePrime).toBe(isPrimeByTrial(input.n));
    }
  });

  it('cada paso conserva el mapa, el pseudocódigo y contadores monótonos', () => {
    const ids = new Set(pseudocode.map((line) => line.id));
    for (const input of INPUTS) {
      const steps = generateSteps(input);
      expect(steps.length).toBeLessThanOrEqual(DEFAULT_MAX_STEPS);
      for (const [index, step] of steps.entries()) {
        expect(ids.has(step.line!)).toBe(true);
        expect(step.state.map.some((row) => row.n === input.n)).toBe(true);
        expect(step.counters!['multiplicaciones']).toBeGreaterThanOrEqual(
          index === 0 ? 0 : steps[index - 1]!.counters!['multiplicaciones']!,
        );
      }
      expect(steps.at(-1)!.state.answer).toBe(
        testMillerRabin(input).probablePrime ? 'probable prime' : 'composite',
      );
      expect(steps.at(-1)!.counters!['multiplicaciones']).toBe(
        testMillerRabin(input).multiplications,
      );
    }
  });
});
