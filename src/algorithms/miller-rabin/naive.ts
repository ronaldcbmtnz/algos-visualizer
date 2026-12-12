/**
 * División de prueba, para la comparación lado a lado (REQ-6.1): prueba el 2 y los impares hasta √n.
 * Es exacta, pero hace Θ(√n) divisiones en el peor caso: exponencial en los bits de n.
 */
import { StepRecorder, type Step } from '@/core/steps';

/** Lo que dibuja el visualizador de la división de prueba. */
export interface TrialState {
  n: number;
  /** Todos los divisores que habría que probar: 2 y los impares hasta √n. */
  divisors: readonly number[];
  /** Cuántos se han probado ya. */
  tried: number;
  /** Si el último probado divide a n. */
  found: boolean;
  /** Si ya se sabe la respuesta. */
  done: boolean;
}

/** Candidatos a divisor: 2 y los impares d con d² ≤ n. */
export function trialDivisors(n: number): number[] {
  const divisors: number[] = [];
  for (let d = 2; d * d <= n; d += d === 2 ? 1 : 2) divisors.push(d);
  return divisors;
}

/** Divisiones que hace la división de prueba con n: la medida del experimento. */
export function countDivisions(n: number): number {
  let divisions = 0;
  for (let d = 2; d * d <= n; d += d === 2 ? 1 : 2) {
    divisions += 1;
    if (n % d === 0) break;
  }
  return divisions;
}

/** Genera los pasos de la división de prueba: uno por división y el resultado. */
export function generateTrialSteps(n: number): readonly Step<TrialState>[] {
  if (!Number.isSafeInteger(n) || n < 2) throw new RangeError('n debe ser un entero ≥ 2.');
  const recorder = new StepRecorder<TrialState>();
  const divisors = trialDivisors(n);
  for (const [index, d] of divisors.entries()) {
    const rest = n % d;
    recorder.push({
      state: { n, divisors, tried: index + 1, found: rest === 0, done: rest === 0 },
      line: null,
      narration:
        rest === 0
          ? `${n} = ${d} · ${n / d}: encontramos un divisor, así que ${n} es compuesto.`
          : `${n} entre ${d} da resto ${rest}: ${d} no lo divide.`,
      vars: { n, divisor: d, resto: rest },
      counters: { divisiones: index + 1 },
    });
    if (rest === 0) return recorder.steps;
  }
  recorder.push({
    state: { n, divisors, tried: divisors.length, found: false, done: true },
    line: null,
    narration: `Ningún divisor hasta √${n} ≈ ${Math.floor(Math.sqrt(n))}: ${n} es primo, con certeza.`,
    vars: { n },
    counters: { divisiones: divisors.length },
  });
  return recorder.steps;
}
