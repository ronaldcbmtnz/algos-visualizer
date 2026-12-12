import { StepRecorder, type Step, type VarValue } from '@/core/steps';

export const MAX_N = 2047;
export const MAP_BASES = Array.from({ length: 42 }, (_, index) => index + 2);
const MAP_NUMBERS = [
  3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39, 41, 2047,
] as const;

export interface MillerRabinInput {
  n: number;
  bases: readonly number[];
}

export type MapCellKind = 'witness' | 'liar' | 'prime-pass' | 'outside' | 'even';

export interface WitnessCell {
  base: number;
  kind: MapCellKind;
}

export interface WitnessRow {
  n: number;
  composite: boolean;
  cells: readonly WitnessCell[];
}

export interface MillerRabinState {
  n: number;
  base: number | null;
  d: number | null;
  s: number | null;
  x: number | null;
  round: number | null;
  multiplications: number;
  active: { n: number; base: number } | null;
  map: readonly WitnessRow[];
  answer: 'composite' | 'probable prime' | null;
}

export interface MillerRabinResult {
  probablePrime: boolean;
  witness: number | null;
  basesPassed: number;
  multiplications: number;
}

function gcd(a: number, b: number): number {
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

function decompose(n: number): { d: number; s: number } {
  let d = n - 1;
  let s = 0;
  while (d % 2 === 0) {
    d /= 2;
    s += 1;
  }
  return { d, s };
}

/** `true` si a es un testigo fuerte de que el impar n es compuesto. */
export function isWitness(n: number, a: number): boolean {
  if (
    !Number.isSafeInteger(n) ||
    n < 5 ||
    n > MAX_N ||
    n % 2 === 0 ||
    !Number.isSafeInteger(a) ||
    a < 2 ||
    a > n - 2
  ) {
    throw new RangeError(`Se requiere n impar entre 5 y ${MAX_N} y una base 2 ≤ a ≤ n − 2.`);
  }
  if (gcd(a, n) > 1) return true;
  const { d, s } = decompose(n);
  let x = modularPower(a, d, n);
  if (x === 1 || x === n - 1) return false;
  for (let r = 1; r < s; r += 1) {
    x = (x * x) % n;
    if (x === n - 1) return false;
    if (x === 1) return true;
  }
  return true;
}

function modularPower(base: number, exponent: number, modulus: number): number {
  let result = 1;
  let factor = base % modulus;
  for (let power = exponent; power > 0; power = Math.floor(power / 2)) {
    if (power % 2 === 1) result = (result * factor) % modulus;
    if (power > 1) factor = (factor * factor) % modulus;
  }
  return result;
}

function isPrimeByTrial(n: number): boolean {
  if (n < 2) return false;
  for (let divisor = 2; divisor * divisor <= n; divisor += 1) {
    if (n % divisor === 0) return false;
  }
  return true;
}

function witnessMap(inputN: number): WitnessRow[] {
  const numbers = [...new Set<number>([...MAP_NUMBERS, inputN])].sort((a, b) => a - b);
  return numbers.map((n): WitnessRow => {
    const prime = isPrimeByTrial(n);
    const composite = n > 1 && !prime;
    return {
      n,
      composite,
      cells: MAP_BASES.map((base): WitnessCell => {
        if (n % 2 === 0) return { base, kind: 'even' };
        if (base > n - 2 || n < 5) return { base, kind: 'outside' };
        if (isWitness(n, base)) return { base, kind: 'witness' };
        return { base, kind: prime ? 'prime-pass' : 'liar' };
      }),
    };
  });
}

type Frame = {
  state: MillerRabinState;
  line: string;
  phase: string;
  narration: string;
  vars: Record<string, VarValue>;
};

function runMillerRabin(input: MillerRabinInput, emit: (frame: Frame) => void): MillerRabinResult {
  const { n, bases } = input;
  if (!Number.isSafeInteger(n) || n < 2 || n > MAX_N) {
    throw new RangeError(`Se requiere un entero entre 2 y ${MAX_N}.`);
  }
  const map = witnessMap(n);
  let multiplications = 0;
  let base: number | null = null;
  let d: number | null = null;
  let s: number | null = null;
  let x: number | null = null;
  let round: number | null = null;
  let answer: MillerRabinState['answer'] = null;

  const record = (
    line: string,
    phase: string,
    narration: string,
    vars: Record<string, VarValue> = {},
  ) => {
    emit({
      state: {
        n,
        base,
        d,
        s,
        x,
        round,
        multiplications,
        active: answer === null && base !== null ? { n, base } : null,
        map,
        answer,
      },
      line,
      phase,
      narration,
      vars: { n, base, d, s, x, ronda: round, ...vars },
    });
  };

  if (n === 2 || n === 3) {
    answer = 'probable prime';
    record('trivial-case', 'casos base', `${n} es primo: no hace falta probar ninguna base.`, {
      probable: true,
    });
    return { probablePrime: true, witness: null, basesPassed: 0, multiplications };
  }
  if (n % 2 === 0) {
    answer = 'composite';
    record('even-check', 'casos base', `${n} es par y mayor que 2, así que es compuesto.`, {
      probable: false,
    });
    return { probablePrime: false, witness: null, basesPassed: 0, multiplications };
  }

  const decomposition = decompose(n);
  d = decomposition.d;
  s = decomposition.s;
  record('decompose', 'descomposición', `Escribimos n − 1 = d · 2ˢ: ${n} − 1 = ${d} · 2^${s}.`, {
    d,
    s,
  });
  let basesPassed = 0;

  for (const candidate of bases) {
    base = candidate;
    round = 0;
    x = null;
    record(
      'base',
      `base ${candidate}`,
      `Probamos la base a = ${candidate}. Si revela compositud, terminamos.`,
      { a: candidate },
    );

    const common = gcd(candidate, n);
    if (common > 1) {
      answer = 'composite';
      record(
        'gcd',
        `base ${candidate}`,
        `El máximo común divisor de ${candidate} y ${n} es ${common} > 1: la base es un testigo de compositud.`,
        { mcd: common, probable: false },
      );
      return { probablePrime: false, witness: candidate, basesPassed, multiplications };
    }

    let result = 1;
    let factor = candidate % n;
    let exponent = decomposition.d;
    let powerStep = 0;
    while (exponent > 0) {
      if (exponent % 2 === 1) {
        result = (result * factor) % n;
        multiplications += 1;
      }
      exponent = Math.floor(exponent / 2);
      if (exponent > 0) {
        factor = (factor * factor) % n;
        multiplications += 1;
      }
      x = result;
      powerStep += 1;
      record(
        'power',
        `base ${candidate}`,
        `Calculamos aᵈ por cuadrados: tras el paso ${powerStep}, el residuo acumulado es ${result}.`,
        { exponente: exponent, residuo: result, multiplicaciones: multiplications },
      );
    }

    let residue = result;
    x = residue;
    if (residue === 1 || residue === n - 1) {
      basesPassed += 1;
      record(
        'accept',
        `base ${candidate}`,
        `aᵈ mod n = ${residue}; es 1 o −1, así que esta base pasa la prueba.`,
        { residuo: residue, probable: true },
      );
      continue;
    }

    let passed = false;
    for (let r = 1; r < decomposition.s; r += 1) {
      round = r;
      record(
        'square-loop',
        `base ${candidate}`,
        `Comprobamos la elevación ${r} de ${decomposition.s - 1} posibles.`,
        { ronda: r },
      );
      residue = (residue * residue) % n;
      x = residue;
      multiplications += 1;
      record(
        'square',
        `base ${candidate}`,
        `Elevamos al cuadrado el residuo: x${r} = ${residue} mod ${n}.`,
        { ronda: r, residuo: residue, multiplicaciones: multiplications },
      );
      if (residue === n - 1) {
        basesPassed += 1;
        passed = true;
        record(
          'accept-square',
          `base ${candidate}`,
          `Llegamos a n − 1 = ${n - 1}; la base ${candidate} pasa la prueba.`,
          { residuo: residue, probable: true },
        );
        break;
      }
      if (residue === 1) break;
    }
    if (!passed) {
      answer = 'composite';
      record(
        'witness',
        `base ${candidate}`,
        `La cadena no llega a n − 1: a = ${candidate} es un testigo y ${n} es compuesto.`,
        { a: candidate, probable: false },
      );
      return { probablePrime: false, witness: candidate, basesPassed, multiplications };
    }
  }

  answer = 'probable prime';
  record(
    'done',
    'resultado',
    `Las ${basesPassed} bases pasan: ${n} es probablemente primo, no una prueba definitiva.`,
    { bases: basesPassed, probable: true },
  );
  return { probablePrime: true, witness: null, basesPassed, multiplications };
}

export function testMillerRabin(input: MillerRabinInput): MillerRabinResult {
  return runMillerRabin(input, () => {});
}

export function generateSteps(input: MillerRabinInput): readonly Step<MillerRabinState>[] {
  const recorder = new StepRecorder<MillerRabinState>();
  runMillerRabin(input, ({ state, line, phase, narration, vars }) => {
    recorder.push({
      state,
      line,
      phase,
      narration,
      vars,
      counters: { multiplicaciones: state.multiplications },
    });
  });
  return recorder.steps;
}
