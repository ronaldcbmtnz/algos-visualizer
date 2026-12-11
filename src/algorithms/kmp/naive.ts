/**
 * Búsqueda ingenua, para la comparación lado a lado (REQ-6.1): prueba cada posición s del texto y
 * compara el patrón letra a letra hasta el primer fallo. Tras un fallo **vuelve atrás en el texto**
 * (a s + 1), así que en el peor caso hace (n − m + 1)·m comparaciones: Θ(nm).
 */
import { StepRecorder, type Step } from '@/core/steps';
import type { KmpInput, KmpState } from './algorithm';

/** Apariciones y comparaciones de la búsqueda ingenua: el oráculo de las pruebas. */
export function naiveSearch(
  text: string,
  pattern: string,
): { matches: number[]; comparisons: number } {
  const T = [...text];
  const P = [...pattern];
  const matches: number[] = [];
  let comparisons = 0;
  for (let s = 0; s + P.length <= T.length; s++) {
    let j = 0;
    while (j < P.length) {
      comparisons += 1;
      if (T[s + j] !== P[j]) break;
      j += 1;
    }
    if (j === P.length) matches.push(s);
  }
  return { matches, comparisons };
}

/** Genera los pasos de la búsqueda ingenua con el mismo estado que KMP (sin tabla π). */
export function generateNaiveSteps({ text, pattern }: KmpInput): readonly Step<KmpState>[] {
  const T = [...text];
  const P = [...pattern];
  const n = T.length;
  const m = P.length;
  if (m === 0) throw new RangeError('El patrón no puede estar vacío.');

  const recorder = new StepRecorder<KmpState>();
  const matches: number[] = [];
  let comparisons = 0;
  const state = (i: number, q: number, extra: Partial<KmpState> = {}): KmpState => ({
    text,
    pattern,
    stage: 'search',
    pi: null,
    i,
    q,
    comparing: false,
    mismatch: null,
    full: false,
    piSet: null,
    piUsed: null,
    matches: [...matches],
    ...extra,
  });
  const counters = () => ({ comparaciones: comparisons, apariciones: matches.length });

  for (let s = 0; s + m <= n; s++) {
    let j = 0;
    while (j < m) {
      comparisons += 1;
      const equal = T[s + j] === P[j];
      recorder.push({
        state: equal ? state(s + j, j, { comparing: true }) : state(s + j, j, { mismatch: s + j }),
        line: null,
        narration:
          `Posición ${s}: comparamos T[${s + j}] = «${T[s + j]}» con P[${j}] = «${P[j]}»: ` +
          (equal
            ? 'coinciden.'
            : `no coinciden, así que probamos la posición ${s + 1} volviendo a T[${s + 1}].`),
        vars: { s, j },
        counters: counters(),
      });
      if (!equal) break;
      j += 1;
    }
    if (j === m) {
      matches.push(s);
      recorder.push({
        state: state(s + m, m, { full: true }),
        line: null,
        narration: `Aparición en la posición ${s}. Seguimos en la posición ${s + 1}.`,
        vars: { s, j },
        counters: counters(),
      });
    }
  }

  recorder.push({
    state: { ...state(n, 0), stage: 'done' },
    line: null,
    narration: `Terminado: ${matches.length} apariciones con ${comparisons} comparaciones (n = ${n}, m = ${m}).`,
    vars: { s: null, j: null },
    counters: counters(),
  });
  return recorder.steps;
}
