/**
 * Knuth-Morris-Pratt (KMP): busca todas las apariciones de un patrón P en un texto T sin
 * retroceder nunca en el texto. Indexación desde 0 (guía de contenido §1).
 *
 * Usamos la forma con **una comparación por vuelta** del bucle (la del pseudocódigo): cada vuelta
 * compara un carácter del texto con uno del patrón y, según el resultado, avanza los dos índices,
 * desliza el patrón o avanza solo en el texto. Así «vueltas» y «comparaciones» son lo mismo, y el
 * análisis amortizado (2i − q crece en cada vuelta) da directamente ≤ 2n comparaciones.
 */
import { StepRecorder, type Step } from '@/core/steps';

/** Entrada: el texto donde se busca y el patrón que se busca. */
export interface KmpInput {
  text: string;
  pattern: string;
}

/** Resultado de la implementación de referencia. */
export interface KmpResult {
  /** Posiciones (en el texto) donde empieza cada aparición, en orden. */
  matches: number[];
  /** Tabla de bordes del patrón. */
  pi: number[];
  /** Comparaciones de caracteres al calcular π. */
  piComparisons: number;
  /** Comparaciones de caracteres en la búsqueda. */
  searchComparisons: number;
}

/**
 * Tabla π del patrón: π[i] es la longitud del **borde propio** más largo de P[0..i], es decir, el
 * prefijo más largo de P[0..i] que también es sufijo y no es la palabra entera.
 */
export function prefixFunction(pattern: string): { pi: number[]; comparisons: number } {
  const P = [...pattern];
  const m = P.length;
  const pi = Array.from({ length: m }, () => 0);
  let comparisons = 0;
  let i = 1;
  let k = 0;
  while (i < m) {
    comparisons += 1;
    if (P[i] === P[k]) {
      k += 1;
      pi[i] = k;
      i += 1;
    } else if (k > 0) {
      k = pi[k - 1]!;
    } else {
      pi[i] = 0;
      i += 1;
    }
  }
  return { pi, comparisons };
}

/** KMP completo: la implementación de referencia contra la que se prueban los pasos. */
export function kmpSearch(text: string, pattern: string): KmpResult {
  const T = [...text];
  const P = [...pattern];
  const n = T.length;
  const m = P.length;
  if (m === 0) throw new RangeError('El patrón no puede estar vacío.');
  const { pi, comparisons: piComparisons } = prefixFunction(pattern);
  const matches: number[] = [];
  let searchComparisons = 0;
  let i = 0;
  let q = 0;
  while (i < n) {
    searchComparisons += 1;
    if (T[i] === P[q]) {
      i += 1;
      q += 1;
      if (q === m) {
        matches.push(i - m);
        q = pi[m - 1]!;
      }
    } else if (q > 0) {
      q = pi[q - 1]!;
    } else {
      i += 1;
    }
  }
  return { matches, pi, piComparisons, searchComparisons };
}

/** Comparaciones de la búsqueda (sin contar π): la medida del experimento. */
export function countSearchComparisons({ text, pattern }: KmpInput): number {
  return kmpSearch(text, pattern).searchComparisons;
}

/** Lo que dibuja el visualizador en cada paso. Sirve también para la búsqueda ingenua. */
export interface KmpState {
  text: string;
  pattern: string;
  /**
   * Qué se dibuja:
   * - `pi`: el patrón arriba y una copia desplazada debajo, para ver el borde;
   * - `search`: el texto arriba y el patrón debajo, alineado donde podría empezar una aparición;
   * - `done`: el texto con las apariciones encontradas.
   */
  stage: 'pi' | 'search' | 'done';
  /** Tabla π calculada hasta ahora (`null` si aún no); `null` entera en la búsqueda ingenua. */
  pi: readonly (number | null)[] | null;
  /** Índice en la fila de arriba: i en P (fase π) o i en T (búsqueda). */
  i: number;
  /** Índice en la fila de abajo: k en la fase π, q en la búsqueda (caracteres ya coincidentes). */
  q: number;
  /** Si en este paso se comparan la celda i de arriba y la celda q de abajo. */
  comparing: boolean;
  /** Celda de arriba que acaba de fallar una comparación (se marca con ✕), o `null`. */
  mismatch: number | null;
  /** Si el patrón entero acaba de coincidir: se muestra la aparición completa. */
  full: boolean;
  /** Celda de π que se calcula en este paso, o `null`. */
  piSet: number | null;
  /** Celda de π que se consulta para deslizar el patrón, o `null`. */
  piUsed: number | null;
  /** Posiciones donde empiezan las apariciones encontradas hasta ahora. */
  matches: readonly number[];
}

const quote = (c: string | undefined) => `«${c ?? ''}»`;

/**
 * Genera los pasos de KMP, con dos fases: «tabla π» y «búsqueda». Cada comparación ocupa dos
 * pasos: la pregunta (las dos celdas en «comparando», con el arco «=?») y su consecuencia.
 */
export function generateSteps({ text, pattern }: KmpInput): readonly Step<KmpState>[] {
  const T = [...text];
  const P = [...pattern];
  const n = T.length;
  const m = P.length;
  if (m === 0) throw new RangeError('El patrón no puede estar vacío.');

  const recorder = new StepRecorder<KmpState>();
  const pi: (number | null)[] = Array.from({ length: m }, () => null);
  const matches: number[] = [];
  let comparisons = 0;

  const base = (): Omit<KmpState, 'stage' | 'i' | 'q'> => ({
    text,
    pattern,
    pi: [...pi],
    comparing: false,
    mismatch: null,
    full: false,
    piSet: null,
    piUsed: null,
    matches: [...matches],
  });
  const counters = () => ({ comparaciones: comparisons, apariciones: matches.length });

  // ── Fase 1: la tabla π ──────────────────────────────────────────────────────────────────
  pi[0] = 0;
  let i = 1;
  let k = 0;
  recorder.push({
    state: { ...base(), stage: 'pi', i, q: k, piSet: 0 },
    line: 'pi-init',
    narration:
      'Fase 1: antes de buscar, calculamos π[i], cuánto del principio de P se repite al final de P[0..i]. ' +
      'π[0] = 0: una letra sola no tiene borde propio.',
    vars: { m, i, k },
    counters: counters(),
    phase: 'tabla π',
  });

  while (i < m) {
    // Invariante: P[0..k − 1] es el borde más largo de P[0..i − 1] que aún puede crecer.
    comparisons += 1;
    recorder.push({
      state: { ...base(), stage: 'pi', i, q: k, comparing: true },
      line: 'pi-cmp',
      narration:
        k === 0
          ? `¿Empieza P[0..${i}] por la misma letra con la que termina? Comparamos P[${i}] = ${quote(P[i])} con P[0] = ${quote(P[0])}.`
          : `Ya sabemos que P[0..${k - 1}] es borde de P[0..${i - 1}]. ¿Se puede alargar? Comparamos P[${i}] = ${quote(P[i])} con P[${k}] = ${quote(P[k])}.`,
      vars: { m, i, k },
      counters: counters(),
      phase: 'tabla π',
    });

    if (P[i] === P[k]) {
      k += 1;
      pi[i] = k;
      recorder.push({
        state: { ...base(), stage: 'pi', i: i + 1, q: k, piSet: i },
        line: 'pi-ext',
        narration: `Coinciden: el borde crece una letra. π[${i}] = ${k}, y pasamos a i = ${i + 1}.`,
        vars: { m, i: i + 1, k },
        counters: counters(),
        phase: 'tabla π',
      });
      i += 1;
    } else if (k > 0) {
      const used = k - 1;
      k = pi[used]!;
      recorder.push({
        state: { ...base(), stage: 'pi', i, q: k, mismatch: i, piUsed: used },
        line: 'pi-fall',
        narration:
          `No coinciden. Probamos el siguiente borde más corto: k ← π[${used}] = ${k}. ` +
          'Cualquier borde de P[0..i] es un borde de un borde, así que no nos saltamos ninguno.',
        vars: { m, i, k },
        counters: counters(),
        phase: 'tabla π',
      });
    } else {
      pi[i] = 0;
      recorder.push({
        state: { ...base(), stage: 'pi', i: i + 1, q: 0, mismatch: i, piSet: i },
        line: 'pi-zero',
        narration: `No coinciden y k = 0: no queda borde que probar. π[${i}] = 0, y pasamos a i = ${i + 1}.`,
        vars: { m, i: i + 1, k: 0 },
        counters: counters(),
        phase: 'tabla π',
      });
      i += 1;
    }
  }

  // ── Fase 2: la búsqueda ─────────────────────────────────────────────────────────────────
  const piFinal = pi as number[];
  const piComparisons = comparisons;
  i = 0;
  let q = 0;
  recorder.push({
    state: { ...base(), stage: 'search', i, q },
    line: 'k-init',
    narration:
      `Fase 2: tabla π lista (${piComparisons} comparaciones). Ahora buscamos: i recorre el texto y q cuenta ` +
      'cuántas letras del patrón coinciden. i nunca retrocede.',
    vars: { n, m, i, q },
    counters: counters(),
    phase: 'búsqueda',
  });

  while (i < n) {
    // Invariante: P[0..q − 1] = T[i − q..i − 1], y q es el mayor valor con esa propiedad.
    comparisons += 1;
    recorder.push({
      state: { ...base(), stage: 'search', i, q, comparing: true },
      line: 'k-cmp',
      narration: `Comparamos T[${i}] = ${quote(T[i])} con P[${q}] = ${quote(P[q])}.`,
      vars: { n, m, i, q },
      counters: counters(),
      phase: 'búsqueda',
    });

    if (T[i] === P[q]) {
      i += 1;
      q += 1;
      if (q < m) {
        recorder.push({
          state: { ...base(), stage: 'search', i, q },
          line: 'k-ext',
          narration: `Coinciden: avanzamos los dos. Ya coinciden ${q} de ${m} letras del patrón.`,
          vars: { n, m, i, q },
          counters: counters(),
          phase: 'búsqueda',
        });
      } else {
        const start = i - m;
        matches.push(start);
        recorder.push({
          state: { ...base(), stage: 'search', i, q, full: true },
          line: 'k-rep',
          narration: `¡Coinciden las ${m} letras! Aparición en la posición ${start}.`,
          vars: { n, m, i, q },
          counters: counters(),
          phase: 'búsqueda',
        });
        q = piFinal[m - 1]!;
        recorder.push({
          state: { ...base(), stage: 'search', i, q, piUsed: m - 1 },
          line: 'k-reset',
          narration:
            `Para no perder apariciones que se solapen, no empezamos de cero: q ← π[${m - 1}] = ${q}. ` +
            (q > 0
              ? `Las últimas ${q} letras leídas ya son el principio del patrón.`
              : 'El patrón no tiene borde, así que empezamos de cero.'),
          vars: { n, m, i, q },
          counters: counters(),
          phase: 'búsqueda',
        });
      }
    } else if (q > 0) {
      const used = q - 1;
      q = piFinal[used]!;
      recorder.push({
        state: { ...base(), stage: 'search', i, q, mismatch: i, piUsed: used },
        line: 'k-fall',
        narration:
          `No coinciden. En vez de volver atrás en el texto, deslizamos el patrón: q ← π[${used}] = ${q}. ` +
          (q === 0
            ? `No queda nada alineado: ahora probamos T[${i}] con el principio del patrón.`
            : q === 1
              ? 'La letra que queda alineada ya sabemos que coincide.'
              : `Las ${q} letras que quedan alineadas ya sabemos que coinciden.`),
        vars: { n, m, i, q },
        counters: counters(),
        phase: 'búsqueda',
      });
    } else {
      i += 1;
      recorder.push({
        state: { ...base(), stage: 'search', i, q: 0, mismatch: i - 1 },
        line: 'k-adv',
        narration: `No coinciden y q = 0: ninguna aparición empieza en ${i - 1}. Avanzamos en el texto.`,
        vars: { n, m, i, q: 0 },
        counters: counters(),
        phase: 'búsqueda',
      });
    }
  }

  const found =
    matches.length === 0
      ? 'ninguna aparición'
      : matches.length === 1
        ? `1 aparición (posición ${matches[0]})`
        : `${matches.length} apariciones (posiciones ${matches.slice(0, -1).join(', ')} y ${matches.at(-1)})`;
  recorder.push({
    state: { ...base(), stage: 'done', i: n, q },
    line: 'k-loop',
    narration:
      `Terminado: ${found}, con ${comparisons - piComparisons} comparaciones en la búsqueda ` +
      `(cota 2n = ${2 * n}) y ${piComparisons} en la tabla π (n = ${n}, m = ${m}).`,
    vars: { n, m, i: n, q },
    counters: counters(),
    phase: 'búsqueda',
  });
  return recorder.steps;
}
