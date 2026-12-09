/**
 * Demo de juguete del reproductor (T19): el máximo de un arreglo. No se publica; sirve para probar
 * el motor de punta a punta con un algoritmo trivial antes del primer algoritmo real (KMP).
 */
import { StepRecorder, type Step } from '@/core/steps';

/** Lo que dibuja el visualizador en cada paso. */
export interface MaxState {
  /** El arreglo A; no cambia. */
  values: readonly number[];
  /** Índice i que se examina, o `null` fuera del bucle. */
  current: number | null;
  /** Posición del máximo hasta ahora: donde está m. */
  best: number;
  /** Cuántos elementos ya se examinaron: el prefijo A[0..examined − 1]. */
  examined: number;
  /** Si en este paso se comparan A[i] y m. */
  comparing: boolean;
  /** Si el recorrido terminó. */
  done: boolean;
  /** Nombres de los marcadores de `current` y `best`; por defecto, i y m. */
  names?: readonly [string, string];
}

/** Máximo de un arreglo no vacío: la implementación de referencia. */
export function maxOf(values: readonly number[]): number {
  if (values.length === 0) throw new RangeError('El arreglo no puede estar vacío.');
  let m = values[0]!;
  for (let i = 1; i < values.length; i++) {
    if (values[i]! > m) m = values[i]!;
  }
  return m;
}

/** Genera los pasos del recorrido, con dos fases: «inicialización» y «recorrido». */
export function generateSteps(values: readonly number[]): readonly Step<MaxState>[] {
  if (values.length === 0) throw new RangeError('El arreglo no puede estar vacío.');
  const recorder = new StepRecorder<MaxState>();
  const n = values.length;
  // Los índices son válidos por construcción del bucle.
  const A = (i: number) => values[i]!;
  let best = 0;
  let comparisons = 0;

  recorder.push({
    state: { values, current: null, best, examined: 1, comparing: false, done: false },
    line: 'init',
    narration: `Fase 1: empezamos suponiendo que el máximo es el primer elemento, m = A[0] = ${A(0)}.`,
    vars: { n, i: null, m: A(0) },
    counters: { comparaciones: 0 },
    phase: 'inicialización',
  });

  for (let i = 1; i < n; i++) {
    // Invariante: m = A[best] es el máximo de A[0..i − 1].
    comparisons += 1;
    const bigger = A(i) > A(best);
    recorder.push({
      state: { values, current: i, best, examined: i, comparing: true, done: false },
      line: 'cmp',
      narration:
        (i === 1 ? 'Fase 2: recorremos el resto del arreglo. ' : '') +
        `Comparamos A[${i}] = ${A(i)} con m = ${A(best)}: ` +
        (bigger ? 'es mayor.' : 'no es mayor, así que m no cambia.'),
      vars: { n, i, m: A(best) },
      counters: { comparaciones: comparisons },
      phase: 'recorrido',
    });

    if (bigger) {
      best = i;
      recorder.push({
        state: { values, current: i, best, examined: i + 1, comparing: false, done: false },
        line: 'update',
        narration: `A[${i}] pasa a ser el nuevo máximo: m = ${A(i)}.`,
        vars: { n, i, m: A(i) },
        counters: { comparaciones: comparisons },
        phase: 'recorrido',
      });
    }
  }

  recorder.push({
    state: { values, current: null, best, examined: n, comparing: false, done: true },
    line: 'return',
    narration: `Terminado: el máximo es ${A(best)}, con ${comparisons} comparaciones (n = ${n}).`,
    vars: { n, i: null, m: A(best) },
    counters: { comparaciones: comparisons },
    phase: 'recorrido',
  });
  return recorder.steps;
}
