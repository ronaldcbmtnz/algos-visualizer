/**
 * Pasos precomputados del reproductor (plan.md, «Contratos de interfaz»).
 *
 * Un algoritmo ejecuta su lógica una sola vez y graba un `Step` por cada momento que se quiere
 * mostrar. Cada paso es una instantánea inmutable (constitución, principio 8): avanzar o
 * retroceder es solo cambiar un índice, así que volver a un paso muestra siempre lo mismo
 * (REQ-2.9).
 */

/** Valores que puede mostrar el panel de variables. */
export type VarValue = string | number | boolean | null;

export interface Step<S> {
  /** Instantánea del estado que dibuja el visualizador. */
  state: S;
  /** `id` de la línea activa del pseudocódigo, o `null` si no hay ninguna. */
  line: string | null;
  /** Qué ocurre en este paso y por qué, en español. */
  narration: string;
  /** Variables relevantes y su valor en este paso. */
  vars?: Record<string, VarValue>;
  /** Contadores de operaciones acumulados hasta este paso. */
  counters?: Record<string, number>;
  /** Nombre de la fase que empieza o continúa en este paso. */
  phase?: string;
}

/** Firma del generador de pasos de cada algoritmo: una función pura de la entrada. */
export type GenerateSteps<I, S> = (input: I) => readonly Step<S>[];

/** Tope de pasos por ejecución (RNF-2). */
export const DEFAULT_MAX_STEPS = 3000;

/** Se lanza al intentar grabar más pasos de los permitidos. */
export class StepLimitError extends Error {
  readonly maxSteps: number;

  constructor(maxSteps: number) {
    super(`La ejecución supera el tope de ${maxSteps} pasos.`);
    this.name = 'StepLimitError';
    this.maxSteps = maxSteps;
  }
}

/**
 * Congela un valor y todo lo que contiene. Los arreglos tipados se dejan sin congelar porque
 * `Object.freeze` no los admite. En `Map` y `Set` se congelan los elementos, pero `set`, `add`
 * y `delete` siguen funcionando: es un límite de JavaScript.
 */
function deepFreeze<T>(value: T): T {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) return value;
  if (ArrayBuffer.isView(value)) return value;

  Object.freeze(value);
  if (value instanceof Map) {
    for (const [key, item] of value) {
      deepFreeze(key);
      deepFreeze(item);
    }
  } else if (value instanceof Set) {
    for (const item of value) deepFreeze(item);
  } else {
    for (const key of Reflect.ownKeys(value)) {
      deepFreeze((value as Record<PropertyKey, unknown>)[key]);
    }
  }
  return value;
}

/**
 * Graba los pasos de una ejecución. Cada `push` guarda una copia profunda y congelada del paso,
 * así que el generador puede seguir mutando su estado sin alterar los pasos ya grabados.
 *
 * El estado debe ser datos (objetos, arreglos, `Map`, `Set`, `Date`…): `structuredClone`
 * rechaza las funciones y las clases pierden su prototipo al copiarse.
 */
export class StepRecorder<S> {
  readonly maxSteps: number;
  readonly #steps: Step<S>[] = [];

  constructor(opts: { maxSteps?: number } = {}) {
    const maxSteps = opts.maxSteps ?? DEFAULT_MAX_STEPS;
    if (!Number.isInteger(maxSteps) || maxSteps < 1) {
      throw new RangeError(`maxSteps debe ser un entero positivo; se recibió ${maxSteps}.`);
    }
    this.maxSteps = maxSteps;
  }

  /** Graba una copia inmutable del paso. Lanza `StepLimitError` si ya se llegó al tope. */
  push(step: Step<S>): void {
    if (this.#steps.length >= this.maxSteps) throw new StepLimitError(this.maxSteps);
    this.#steps.push(deepFreeze(structuredClone(step)));
  }

  /** Los pasos grabados, en orden. */
  get steps(): readonly Step<S>[] {
    return this.#steps;
  }
}
