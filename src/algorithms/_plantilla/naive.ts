/**
 * Solución ingenua del máximo, para la demo de `Compare`: probar cada candidato A[i] comparándolo
 * con todos hasta encontrar uno mayor. Hace Θ(n²) comparaciones en el peor caso.
 */
import { StepRecorder, type Step } from '@/core/steps';
import type { MaxState } from './algorithm';

/** Genera los pasos de la búsqueda ingenua: un paso por comparación y el resultado. */
export function generateNaiveSteps(values: readonly number[]): readonly Step<MaxState>[] {
  if (values.length === 0) throw new RangeError('El arreglo no puede estar vacío.');
  const recorder = new StepRecorder<MaxState>();
  const n = values.length;
  const A = (k: number) => values[k]!;
  const names = ['j', 'i'] as const;
  let comparisons = 0;

  for (let i = 0; i < n; i++) {
    let beaten = false;
    for (let j = 0; j < n && !beaten; j++) {
      comparisons += 1;
      beaten = A(j) > A(i);
      recorder.push({
        state: { values, current: j, best: i, examined: i, comparing: true, done: false, names },
        line: null,
        narration:
          `¿Es A[${i}] = ${A(i)} el máximo? Lo comparamos con A[${j}] = ${A(j)}: ` +
          (beaten ? `es mayor, así que A[${i}] queda descartado.` : 'no es mayor.'),
        vars: { i, j },
        counters: { comparaciones: comparisons },
      });
    }
    if (!beaten) {
      recorder.push({
        state: { values, current: null, best: i, examined: n, comparing: false, done: true, names },
        line: null,
        narration: `Nadie supera a A[${i}] = ${A(i)}: es el máximo, tras ${comparisons} comparaciones (n = ${n}).`,
        vars: { i, j: null },
        counters: { comparaciones: comparisons },
      });
      break;
    }
  }
  return recorder.steps;
}

/** Cuántas veces cambia m en el recorrido de izquierda a derecha: la medida del experimento. */
export function countUpdates(values: readonly number[]): number {
  let m = values[0] ?? 0;
  let updates = 0;
  for (const value of values.slice(1)) {
    if (value > m) {
      m = value;
      updates += 1;
    }
  }
  return updates;
}
