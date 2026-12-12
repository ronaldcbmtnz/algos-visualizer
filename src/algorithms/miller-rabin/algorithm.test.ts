import { describe, expect, it } from 'vitest';
import { DEFAULT_MAX_STEPS } from '@/core/steps';
import { createRandom, randomInt } from '@/lib/random';
import {
  decompose,
  generateSteps,
  isPrimeByTrial,
  isWitness,
  MAX_N,
  millerRabin,
  type MillerRabinInput,
} from './algorithm';
import { MAX_BASES, millerRabinInput, numberInput, randomBases } from './input';
import { measure, randomPrime } from './measure';
import { countDivisions, generateTrialSteps } from './naive';
import { pseudocode } from './pseudocode';
import { liarsOf, MAP_NUMBERS } from './WitnessMap';

/** Oráculo: aᵉ mod n con enteros grandes. */
function power(a: number, e: number, n: number): number {
  let result = 1n;
  let factor = BigInt(a);
  for (let rest = e; rest > 0; rest = Math.floor(rest / 2)) {
    if (rest % 2 === 1) result = (result * factor) % BigInt(n);
    factor = (factor * factor) % BigInt(n);
  }
  return Number(result);
}

/** Oráculo, directo de la definición: a es testigo si aᵈ ≠ 1 y ningún a^(d·2ʳ) con r < s es −1. */
function isWitnessByDefinition(n: number, a: number): boolean {
  const { d, s } = decompose(n);
  if (power(a, d, n) === 1) return false;
  for (let r = 0; r < s; r++) if (power(a, d * 2 ** r, n) === n - 1) return false;
  return true;
}

const random = createRandom(2046);
const RANDOM_INPUTS: MillerRabinInput[] = Array.from({ length: 150 }, () => {
  const n = randomInt(random, 2, MAX_N);
  return { n, bases: n <= 3 || n % 2 === 0 ? [] : randomBases(n, 3, random) };
});
const EDGE_CASES: MillerRabinInput[] = [
  { n: 2, bases: [] },
  { n: 3, bases: [] },
  { n: 4, bases: [] },
  { n: 5, bases: [2, 3] },
  { n: 9, bases: [2] },
  { n: 25, bases: [7, 5] }, // 7 es mentirosa; 5 divide a n
  { n: 561, bases: [50, 2] },
  { n: 2047, bases: [2, 3] }, // s = 1: no hay cuadrados que probar
  { n: 7681, bases: [17, 2] }, // s = 9: cadena larga
  millerRabinInput.worstCase!(),
];
const INPUTS = [...EDGE_CASES, ...RANDOM_INPUTS];

describe('isWitness', () => {
  it('coincide con la definición para todas las bases de los impares hasta 301', () => {
    for (let n = 5; n <= 301; n += 2) {
      for (let a = 2; a <= n - 2; a++) expect(isWitness(n, a)).toBe(isWitnessByDefinition(n, a));
    }
  });

  it('nunca acusa a un primo, y todo compuesto tiene testigos', () => {
    for (let n = 5; n <= 301; n += 2) {
      const bases = Array.from({ length: n - 3 }, (_, i) => i + 2);
      expect(bases.some((a) => isWitness(n, a))).toBe(!isPrimeByTrial(n));
    }
  });

  it('mienten como mucho 1 de cada 4 bases de 1 a n − 1 (Monier y Rabin)', () => {
    for (let n = 9; n <= 999; n += 2) {
      if (isPrimeByTrial(n)) continue;
      // 1 y n − 1 siempre pasan; las demás las cuenta liarsOf.
      expect(liarsOf(n).length + 2).toBeLessThanOrEqual((n - 1) / 4);
    }
  });
});

describe('millerRabin', () => {
  it('si dice «compuesto», lo es; y un primo siempre pasa', () => {
    for (const input of INPUTS) {
      const { probablePrime, witness } = millerRabin(input);
      if (!probablePrime) expect(isPrimeByTrial(input.n)).toBe(false);
      if (isPrimeByTrial(input.n)) expect(probablePrime).toBe(true);
      if (witness !== null) expect(isWitnessByDefinition(input.n, witness)).toBe(true);
    }
  });

  it('con las bases 2 y 3 no falla nunca por debajo de 9999', () => {
    for (let n = 5; n <= MAX_N; n += 2) {
      expect(millerRabin({ n, bases: [2, 3] }).probablePrime).toBe(isPrimeByTrial(n));
    }
  });

  it('cada base cuesta como mucho 2·log₂ n multiplicaciones', () => {
    for (const { n, bases } of INPUTS) {
      for (const a of bases) {
        const { multiplications } = millerRabin({ n, bases: [a] });
        expect(multiplications).toBeLessThanOrEqual(2 * Math.log2(n));
      }
    }
  });

  it('rechaza n y bases fuera de rango', () => {
    expect(() => millerRabin({ n: 1, bases: [] })).toThrow(RangeError);
    expect(() => millerRabin({ n: 9, bases: [] })).toThrow(RangeError);
    expect(() => millerRabin({ n: 9, bases: [8] })).toThrow(RangeError);
  });
});

describe('generateSteps', () => {
  it('el último paso coincide con la implementación', () => {
    for (const input of INPUTS) {
      const result = millerRabin(input);
      const last = generateSteps(input).at(-1)!;
      expect(last.state.verdict).toBe(
        input.n <= 3 ? 'primo' : result.probablePrime ? 'probablemente primo' : 'compuesto',
      );
      expect(last.counters).toEqual({ multiplicaciones: result.multiplications });
    }
  });

  it('invariantes: x = a^(bits leídos) y la cadena es a^(d·2ʳ) mod n', () => {
    for (const input of INPUTS) {
      for (const { state } of generateSteps(input)) {
        const testing = state.bases.filter((b) => b.status !== 'pending').at(-1);
        if (testing === undefined) continue;
        if (state.power !== null) {
          const prefix = Number.parseInt(state.power.bits.slice(0, state.power.read), 2);
          expect(state.power.x).toBe(power(testing.a, prefix, input.n));
        }
        expect(state.chain.length).toBeLessThanOrEqual(state.s!);
        state.chain.forEach((x, r) => {
          expect(x).toBe(power(testing.a, state.d! * 2 ** r, input.n));
        });
      }
    }
  });

  it('cada paso cita una línea del pseudocódigo y no se supera el tope (RNF-2)', () => {
    const ids = new Set(pseudocode.map((line) => line.id));
    for (const input of INPUTS) {
      const steps = generateSteps(input);
      expect(steps.length).toBeLessThanOrEqual(DEFAULT_MAX_STEPS);
      for (const step of steps) expect(ids.has(step.line!)).toBe(true);
    }
  });
});

describe('división de prueba', () => {
  it('es exacta y sus pasos cuentan las mismas divisiones', () => {
    for (const { n } of INPUTS) {
      const last = generateTrialSteps(n).at(-1)!;
      expect(last.state.done).toBe(true);
      expect(last.state.found).toBe(!isPrimeByTrial(n));
      expect(last.counters).toEqual({ divisiones: countDivisions(n) });
    }
  });
});

describe('datos que afirma la página', () => {
  it('561: 50 engaña, 2 lo descubre con 263, 166, 67, 1, y Fermat no lo detecta', () => {
    const steps = generateSteps(millerRabinInput.initial);
    const passed = steps.find((step) => step.state.decision === 'passed')!;
    expect(passed.state.chain).toEqual([560]);
    const last = steps.at(-1)!;
    expect(last.line).toBe('one');
    expect(last.state.chain).toEqual([263, 166, 67, 1]);
    expect(power(2, 560, 561)).toBe(1);
    expect(liarsOf(561)).toEqual([50, 101, 103, 256, 305, 458, 460, 511]);
  });

  it('13 con la base 2: 8 y 12', () => {
    const last = generateSteps({ n: 13, bases: [2] }).find((step) => step.line === 'minus')!;
    expect(last.state.chain).toEqual([8, 12]);
  });

  it('2047 engaña a la base 2 y no a la 3', () => {
    expect(isWitness(2047, 2)).toBe(false);
    expect(isWitness(2047, 3)).toBe(true);
  });

  it('en el mapa solo mienten bases de 25 y 49', () => {
    const withLiars = MAP_NUMBERS.filter((n) => liarsOf(n).length > 0);
    expect(withLiars.map((n) => [n, liarsOf(n)])).toEqual([
      [25, [7, 18]],
      [49, [18, 19, 30, 31]],
    ]);
  });

  it('127 es primo y deja de serlo al cambiar cualquiera de sus 7 bits', () => {
    expect(isPrimeByTrial(127)).toBe(true);
    for (let bit = 0; bit < 7; bit++) expect(isPrimeByTrial(127 ^ (1 << bit))).toBe(false);
  });

  it('con 9973: 19 multiplicaciones frente a 50 divisiones', () => {
    expect(millerRabin({ n: 9973, bases: [2] }).multiplications).toBe(19);
    expect(countDivisions(9973)).toBe(50);
  });

  it('el experimento queda por debajo de sus cotas', () => {
    const rng = createRandom(5);
    for (const bits of [6, 10, 16, 22]) {
      const n = randomPrime(bits, rng);
      expect(Math.floor(Math.log2(n)) + 1).toBe(bits);
      expect(measure({ n, method: 'miller-rabin' })).toBeLessThanOrEqual(2 * bits);
      expect(measure({ n, method: 'trial' })).toBeLessThanOrEqual(2 ** (bits / 2) / 2 + 1);
    }
  });
});

describe('millerRabinInput', () => {
  it.each([
    [{ n: '', bases: '2' }, 'n', 'número entero'],
    [{ n: '-7', bases: '2' }, 'n', 'número entero'],
    [{ n: '1', bases: '2' }, 'n', 'entre 2 y'],
    [{ n: String(MAX_N + 1), bases: '2' }, 'n', 'entre 2 y'],
    [{ n: '25', bases: '' }, 'bases', 'al menos una base'],
    [{ n: '25', bases: '2, 2' }, 'bases', 'repetida'],
    [{ n: '25', bases: '2, no' }, 'bases', '«no» no es una base'],
    [{ n: '25', bases: '24' }, 'bases', 'va de 2 a 23'],
    [{ n: '101', bases: '2 3 4 5 6 7 8 9 10' }, 'bases', `Como máximo ${MAX_BASES}`],
  ])('rechaza %o explicando el motivo junto a su campo', (raw, field, message) => {
    const result = millerRabinInput.parse(raw);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.field).toBe(field);
      expect(result.error).toContain(message);
    }
  });

  it('con 2, 3 o un par no molesta con las bases que queden escritas', () => {
    for (const n of [2, 3, 100]) {
      expect(millerRabinInput.parse({ n: String(n), bases: '50, 2' })).toEqual({
        ok: true,
        value: { n, bases: [] },
      });
    }
  });

  it('format y parse son inversos, y los ejemplos son válidos y repetibles', () => {
    const samples = Array.from({ length: 50 }, (_, seed) => millerRabinInput.random(seed + 1));
    for (const value of [...INPUTS, ...samples, millerRabinInput.initial]) {
      expect(millerRabinInput.parse(millerRabinInput.format(value))).toEqual({ ok: true, value });
    }
    expect(millerRabinInput.random(7)).toEqual(millerRabinInput.random(7));
    for (const n of [numberInput.initial, numberInput.random(3), numberInput.worstCase!()]) {
      expect(numberInput.parse(numberInput.format(n))).toEqual({ ok: true, value: n });
    }
  });
});
