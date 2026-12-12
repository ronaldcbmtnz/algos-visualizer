/**
 * Miller-Rabin: busca testigos de que n es compuesto.
 *
 * aᵈ mod n se calcula con los bits de d de izquierda a derecha: en cada bit se eleva al cuadrado y,
 * si el bit es 1, se multiplica por a. Los s − 1 cuadrados siguientes continúan la misma cuenta, así
 * que una base cuesta como mucho 2·log₂ n multiplicaciones modulares.
 */
import { StepRecorder, type Step, type VarValue } from '@/core/steps';

/** Con n < 10⁴ los residuos caben en una celda; los productos son exactos hasta mucho más. */
export const MAX_N = 9999;

export interface MillerRabinInput {
  n: number;
  /** Bases a, entre 2 y n − 2; vacía si n es 2, 3 o par. */
  bases: readonly number[];
}

/** Cómo va cada base: sin probar, en prueba, pasó, o es un testigo. */
export type BaseStatus = 'pending' | 'testing' | 'passed' | 'witness';

/** Lo que dibuja el visualizador en cada paso. */
export interface MillerRabinState {
  n: number;
  /** n − 1 = d · 2ˢ; `null` si no hace falta (n pequeño o par). */
  d: number | null;
  s: number | null;
  bases: readonly { a: number; status: BaseStatus }[];
  /** Exponenciación en curso: los bits de d, cuántos se han leído y el residuo; si no, `null`. */
  power: { bits: string; read: number; x: number } | null;
  /** Residuos xᵣ = a^(d·2ʳ) mod n ya calculados para la base en prueba. */
  chain: readonly number[];
  /** Qué decide el último residuo: la base pasa, o es un testigo; `null` si aún no decide. */
  decision: 'passed' | 'witness' | null;
  verdict: 'primo' | 'compuesto' | 'probablemente primo' | null;
}

/** Resultado de la implementación de referencia. */
export interface MillerRabinResult {
  probablePrime: boolean;
  /** La base que demostró que n es compuesto, o `null`. */
  witness: number | null;
  /** Multiplicaciones modulares: la medida del contador y del experimento. */
  multiplications: number;
}

/** Escribe n − 1 = d · 2ˢ con d impar. */
export function decompose(n: number): { d: number; s: number } {
  let d = n - 1;
  let s = 0;
  while (d % 2 === 0) {
    d /= 2;
    s += 1;
  }
  return { d, s };
}

/** Un entero como exponente: 35 → «³⁵». */
export function sup(value: number): string {
  return [...String(value)].map((digit) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(digit)]).join('');
}

/** Primalidad por división de prueba: el oráculo de las pruebas y del mapa de testigos. */
export function isPrimeByTrial(n: number): boolean {
  if (n < 2) return false;
  for (let divisor = 2; divisor * divisor <= n; divisor += 1) {
    if (n % divisor === 0) return false;
  }
  return true;
}

/** `true` si la base a demuestra que el impar n ≥ 5 es compuesto. */
export function isWitness(n: number, a: number): boolean {
  return millerRabin({ n, bases: [a] }).witness !== null;
}

interface Frame {
  state: MillerRabinState;
  line: string;
  phase: string;
  narration: string;
  vars: Record<string, VarValue>;
  counters: Record<string, number>;
}

/** Ejecuta la prueba; si se da `emit`, entrega un fotograma por cada momento que se muestra. */
function run({ n, bases }: MillerRabinInput, emit?: (frame: Frame) => void): MillerRabinResult {
  // Con n² ≤ 2⁵³ los productos son exactos (el experimento usa n mayores que la demo).
  if (!Number.isSafeInteger(n) || n < 2 || n * n > Number.MAX_SAFE_INTEGER) {
    throw new RangeError('n debe ser un entero de al menos 2, con n² exacto.');
  }
  let multiplications = 0;
  const status = bases.map((a) => ({ a, status: 'pending' as BaseStatus }));
  let d: number | null = null;
  let s: number | null = null;
  let power: MillerRabinState['power'] = null;
  let chain: number[] = [];
  let decision: MillerRabinState['decision'] = null;
  let verdict: MillerRabinState['verdict'] = null;

  const record = (
    line: string,
    phase: string,
    narration: string,
    vars: Record<string, VarValue> = {},
  ) => {
    emit?.({
      state: { n, d, s, bases: status, power, chain, decision, verdict },
      line,
      phase,
      narration,
      vars: { n, ...(d === null ? {} : { d, s }), ...vars },
      counters: { multiplicaciones: multiplications },
    });
  };

  if (n <= 3) {
    verdict = 'primo';
    record('small', 'casos fáciles', `${n} es primo: es un caso base, no hay nada que probar.`);
    return { probablePrime: true, witness: null, multiplications };
  }
  if (n % 2 === 0) {
    verdict = 'compuesto';
    record('even', 'casos fáciles', `${n} es par y mayor que 2: es compuesto.`);
    return { probablePrime: false, witness: null, multiplications };
  }
  if (bases.length === 0 || bases.some((a) => !Number.isSafeInteger(a) || a < 2 || a > n - 2)) {
    throw new RangeError('Hace falta al menos una base, y todas entre 2 y n − 2.');
  }

  ({ d, s } = decompose(n));
  const bits = d.toString(2);
  record(
    'decompose',
    'descomponer',
    `${n} es impar. Sacamos todos los doses de n − 1: ${n - 1} = ${d} · 2${sup(s)}. ` +
      'Si n fuera primo, elevar al cuadrado desde aᵈ solo podría llegar a 1 pasando por −1.',
  );

  for (const entry of status) {
    const { a } = entry;
    const phase = `base ${a}`;
    entry.status = 'testing';
    chain = [];
    decision = null;

    // x ← aᵈ mod n. El primer bit de d siempre es 1: se empieza con x = a.
    let x = a;
    power = { bits, read: 1, x };
    record(
      'power',
      phase,
      `Probamos a = ${a}. Calculamos ${a}${sup(d)} mod ${n} con los bits de ${d} = ${bits} en binario: ` +
        `el primero es 1, así que empezamos con x = ${a}.`,
      { a, x },
    );
    for (let read = 2; read <= bits.length; read += 1) {
      const square = (x * x) % n;
      multiplications += 1;
      const one = bits[read - 1] === '1';
      const next = one ? (square * a) % n : square;
      if (one) multiplications += 1;
      power = { bits, read, x: next };
      record(
        'power',
        phase,
        one
          ? `Bit 1: elevamos al cuadrado y multiplicamos por a. ${x}² ≡ ${square}, y ${square} · ${a} ≡ ${next} (mod ${n}).`
          : `Bit 0: solo elevamos al cuadrado. ${x}² ≡ ${next} (mod ${n}).`,
        { a, x: next },
      );
      x = next;
    }
    power = null;
    chain = [x];

    if (x === 1 || x === n - 1) {
      decision = 'passed';
      entry.status = 'passed';
      record(
        'start',
        phase,
        `${a}${sup(d)} ≡ ${x === 1 ? '1' : `${n - 1} = −1`}: es lo que haría un primo, así que la base ${a} pasa.`,
        { a, x },
      );
      continue;
    }
    record(
      'start',
      phase,
      `${a}${sup(d)} ≡ ${x}, que no es ni 1 ni −1 (${n - 1}). ` +
        (s > 1
          ? `Seguimos elevando al cuadrado, hasta ${s - 1} ${s === 2 ? 'vez' : 'veces'}, buscando el −1.`
          : 'Como s = 1, no queda ningún cuadrado que probar.'),
      { a, x },
    );

    for (let r = 1; r < s && decision === null; r += 1) {
      const previous = x;
      x = (x * x) % n;
      multiplications += 1;
      chain.push(x);
      if (x === n - 1) {
        decision = 'passed';
        entry.status = 'passed';
        record(
          'minus',
          phase,
          `${previous}² ≡ ${x} = −1: aparece el −1 que esperaríamos de un primo. La base ${a} pasa.`,
          { a, r, x },
        );
      } else if (x === 1) {
        decision = 'witness';
        entry.status = 'witness';
        verdict = 'compuesto';
        record(
          'one',
          phase,
          `${previous}² ≡ 1, pero ${previous} no es ni 1 ni −1. Con un primo eso es imposible: ` +
            `${a} es un testigo y ${n} es compuesto.`,
          { a, r, x },
        );
        return { probablePrime: false, witness: a, multiplications };
      } else {
        record('square', phase, `${previous}² ≡ ${x} (mod ${n}): tampoco es −1. Seguimos.`, {
          a,
          r,
          x,
        });
      }
    }
    if (decision === null) {
      decision = 'witness';
      entry.status = 'witness';
      verdict = 'compuesto';
      record(
        'witness',
        phase,
        `La cadena se acabó sin empezar en 1 ni pasar por −1. Con un primo eso es imposible: ` +
          `${a} es un testigo y ${n} es compuesto.`,
        { a, x },
      );
      return { probablePrime: false, witness: a, multiplications };
    }
  }

  verdict = 'probablemente primo';
  record(
    'done',
    'resultado',
    bases.length === 1
      ? `La única base pasa: ${n} es probablemente primo. Con una base al azar, un compuesto engaña como mucho 1 de cada 4 veces.`
      : `Pasan las ${bases.length} bases: ${n} es probablemente primo. Si fueran al azar, un compuesto las pasaría todas con probabilidad menor o igual que 1/${4 ** bases.length}.`,
  );
  return { probablePrime: true, witness: null, multiplications };
}

/** Miller-Rabin sin grabar pasos: la implementación de referencia. */
export function millerRabin(input: MillerRabinInput): MillerRabinResult {
  return run(input);
}

/** Genera los pasos: cada bit del exponente y cada cuadrado de la cadena. */
export function generateSteps(input: MillerRabinInput): readonly Step<MillerRabinState>[] {
  const recorder = new StepRecorder<MillerRabinState>();
  // StepRecorder clona cada estado, así que se le puede pasar el de trabajo.
  run(input, (frame) => recorder.push(frame));
  return recorder.steps;
}
