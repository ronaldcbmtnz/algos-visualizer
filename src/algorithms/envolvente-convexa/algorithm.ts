/**
 * Envolvente convexa con la **cadena monótona de Andrew** (una variante de Graham): ordena los
 * puntos de izquierda a derecha y construye la cadena inferior y la superior con una pila,
 * quitando el último punto mientras no se gire a la izquierda.
 *
 * Coordenadas enteras: el signo del producto cruz es exacto, sin errores de redondeo.
 */
import { StepRecorder, type Step } from '@/core/steps';

/** Un punto del plano. */
export interface Point {
  x: number;
  y: number;
}

/** Producto cruz de (a − o) y (b − o): positivo si o → a → b gira a la izquierda. */
export function cross(o: Point, a: Point, b: Point): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

/** Orden de barrido: de izquierda a derecha y, si empatan en x, de abajo arriba. */
export function compareXY(a: Point, b: Point): number {
  return a.x - b.x || a.y - b.y;
}

/** Resultado de la implementación de referencia. */
export interface HullResult {
  /** Vértices de la envolvente en sentido antihorario, empezando por el de más a la izquierda. */
  hull: Point[];
  /** Pruebas de giro (productos cruz) hechas al construir las dos cadenas. */
  turns: number;
}

/**
 * Cadena monótona de Andrew: la implementación de referencia. Devuelve solo los **vértices**
 * (los puntos alineados sobre un lado no cuentan). Con 1 o 2 puntos distintos, o todos
 * alineados, la «envolvente» es ese punto o el segmento entre los extremos.
 */
export function convexHull(points: readonly Point[]): HullResult {
  const sorted = [...points].sort(compareXY);
  let turns = 0;
  const chain = (order: readonly Point[]) => {
    const stack: Point[] = [];
    for (const p of order) {
      while (stack.length >= 2) {
        turns += 1;
        if (cross(stack.at(-2)!, stack.at(-1)!, p) > 0) break;
        stack.pop();
      }
      stack.push(p);
    }
    return stack;
  };
  if (sorted.length <= 2) return { hull: sorted, turns: 0 };
  const lower = chain(sorted);
  const upper = chain([...sorted].reverse());
  return { hull: [...lower.slice(0, -1), ...upper.slice(0, -1)], turns };
}

/** Operaciones del experimento: comparaciones del ordenamiento más pruebas de giro. */
export function countOperations(points: readonly Point[]): number {
  let comparisons = 0;
  [...points].sort((a, b) => {
    comparisons += 1;
    return compareXY(a, b);
  });
  return comparisons + convexHull(points).turns;
}

/** Jarvis («envolver el regalo»): la alternativa de la comparación, de costo Θ(n·h). */
export function jarvis(points: readonly Point[]): HullResult {
  const pts = [...points].sort(compareXY);
  if (pts.length <= 2) return { hull: pts, turns: 0 };
  const hull: Point[] = [];
  let turns = 0;
  let p = pts[0]!;
  do {
    hull.push(p);
    let q = pts[0] === p ? pts[1]! : pts[0]!;
    for (const r of pts) {
      if (r === p || r === q) continue;
      turns += 1;
      const c = cross(p, q, r);
      // r a la derecha de p → q, o alineado y más lejos: r es mejor candidato.
      const farther = (r.x - p.x) ** 2 + (r.y - p.y) ** 2 > (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
      if (c < 0 || (c === 0 && farther)) q = r;
    }
    p = q;
  } while (p !== pts[0] && hull.length <= pts.length);
  return { hull, turns };
}

/** Lo que dibuja el visualizador en cada paso; sirve para Andrew y para Jarvis. */
export interface HullState {
  /** Puntos ordenados de izquierda a derecha: el índice es su posición en ese orden (A, B, C…). */
  points: readonly Point[];
  /** Qué se hace: ordenar, construir una cadena, o el resultado. */
  stage: 'sort' | 'lower' | 'upper' | 'jarvis' | 'done';
  /** Cadena en construcción (índices), dibujada como candidata. */
  chain: readonly number[];
  /** Cadena ya terminada (índices): la inferior mientras se hace la superior. */
  fixed: readonly number[];
  /** Punto que se añade o se prueba en este paso, o `null`. */
  current: number | null;
  /** Terna cuyo giro se comprueba, o `null`. */
  test: readonly [number, number, number] | null;
  /** Punto que acaba de salir de la cadena por no girar a la izquierda, o `null`. */
  rejected: number | null;
  /** Jarvis: el mejor candidato a siguiente vértice hasta ahora, o `null`. */
  candidate: number | null;
  /** Puntos ya barridos en la cadena actual: los que quedaron fuera se dibujan como visitados. */
  swept: number;
  /** Abscisa de la recta de barrido, o `null`. */
  sweepX: number | null;
  /** Vértices de la envolvente al terminar, o `null`. */
  hull: readonly number[] | null;
}

/** Nombre de un punto por su posición en el orden: A, B, C… */
export function pointName(index: number): string {
  return String.fromCharCode(65 + index);
}

const turnWord = (c: number) => (c > 0 ? 'izquierda' : c < 0 ? 'derecha' : 'recto');

/**
 * Genera los pasos de Andrew, con tres fases: «ordenar», «cadena inferior» y «cadena superior».
 * Cada prueba de giro es un paso (la terna en «comparando») y su consecuencia, otro.
 */
export function generateSteps(input: readonly Point[]): readonly Step<HullState>[] {
  const points = [...input].sort(compareXY);
  const n = points.length;
  if (n < 3) throw new RangeError('Hacen falta al menos 3 puntos.');
  const name = (i: number) => pointName(i);
  const recorder = new StepRecorder<HullState>();
  let turns = 0;
  let pops = 0;

  const base = (): HullState => ({
    points,
    stage: 'sort',
    chain: [],
    fixed: [],
    current: null,
    test: null,
    rejected: null,
    candidate: null,
    swept: 0,
    sweepX: null,
    hull: null,
  });
  const counters = () => ({ giros: turns, eliminados: pops });

  recorder.push({
    state: base(),
    line: 'sort',
    narration:
      `Fase 1: ordenamos los ${n} puntos de izquierda a derecha (si empatan en x, de abajo arriba) ` +
      `y los llamamos ${name(0)}, ${name(1)}, … ${name(n - 1)} en ese orden.`,
    vars: { n },
    counters: counters(),
    phase: 'ordenar',
  });

  /** Construye una cadena con la pila; devuelve la pila final. */
  function chain(
    order: readonly number[],
    stage: 'lower' | 'upper',
    fixed: readonly number[],
  ): number[] {
    const stack: number[] = [];
    const phase = stage === 'lower' ? 'cadena inferior' : 'cadena superior';
    const pre = stage === 'lower' ? 'lo' : 'up';
    const which = stage === 'lower' ? 'inferior' : 'superior';
    const listName = stage === 'lower' ? 'L' : 'U';
    const vars = (p: number | null, c: number | null = null) => ({
      [listName]: stack.map(name).join(' ') || '—',
      p: p === null ? null : name(p),
      giro: c === null ? null : turnWord(c),
    });

    order.forEach((p, k) => {
      const at = {
        stage,
        fixed,
        swept: k + 1,
        sweepX: points[p]!.x,
      } satisfies Partial<HullState>;
      while (stack.length >= 2) {
        const a = stack.at(-2)!;
        const b = stack.at(-1)!;
        const c = cross(points[a]!, points[b]!, points[p]!);
        turns += 1;
        recorder.push({
          state: { ...base(), ...at, chain: [...stack], current: p, test: [a, b, p] },
          line: `${pre}-test`,
          narration: `¿${name(a)} → ${name(b)} → ${name(p)} gira a la izquierda?`,
          vars: vars(p, c),
          counters: counters(),
          phase,
        });
        if (c > 0) break;
        stack.pop();
        pops += 1;
        recorder.push({
          state: { ...base(), ...at, chain: [...stack], current: p, rejected: b },
          line: `${pre}-pop`,
          narration:
            `No: gira a la ${turnWord(c) === 'recto' ? 'derecha (o va recto)' : 'derecha'}, así que ${name(b)} ` +
            `queda ${stage === 'lower' ? 'por encima' : 'por debajo'} del segmento ${name(a)}${name(p)} ` +
            `y no puede estar en la cadena ${which}. Lo quitamos.`,
          vars: vars(p, c),
          counters: counters(),
          phase,
        });
      }
      const extended = stack.length >= 1;
      stack.push(p);
      recorder.push({
        state: { ...base(), ...at, chain: [...stack], current: p },
        line: `${pre}-push`,
        narration:
          k === 0
            ? `Fase ${stage === 'lower' ? 2 : 3}: la cadena ${which} empieza en ${name(p)}` +
              (stage === 'lower'
                ? ', el punto de más a la izquierda.'
                : ', el de más a la derecha, y va hacia la izquierda.')
            : extended && stack.length >= 3
              ? `Sí: añadimos ${name(p)}. Por ahora, ${stack.map(name).join(' ')} es la cadena ${which} de lo barrido.`
              : `Añadimos ${name(p)} a la cadena ${which}.`,
        vars: vars(p),
        counters: counters(),
        phase,
      });
    });
    return stack;
  }

  const indices = points.map((_, i) => i);
  const lower = chain(indices, 'lower', []);
  const upper = chain([...indices].reverse(), 'upper', lower);
  const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];

  recorder.push({
    state: { ...base(), stage: 'done', fixed: [...lower], chain: [...upper], swept: n, hull },
    line: 'ret',
    narration:
      `Terminado: la envolvente tiene ${hull.length} vértices (${hull.map(name).join(' ')}), ` +
      `con ${turns} pruebas de giro y ${pops} puntos eliminados de las cadenas (n = ${n}).`,
    vars: { n, h: hull.length },
    counters: counters(),
    phase: 'cadena superior',
  });
  return recorder.steps;
}

/** Genera los pasos de Jarvis con el mismo estado, para la comparación lado a lado. */
export function generateJarvisSteps(input: readonly Point[]): readonly Step<HullState>[] {
  const points = [...input].sort(compareXY);
  const n = points.length;
  if (n < 3) throw new RangeError('Hacen falta al menos 3 puntos.');
  const name = (i: number) => pointName(i);
  const recorder = new StepRecorder<HullState>();
  let turns = 0;
  const hull: number[] = [];
  const state = (extra: Partial<HullState>): HullState => ({
    points,
    stage: 'jarvis',
    chain: [...hull],
    fixed: [],
    current: null,
    test: null,
    rejected: null,
    candidate: null,
    swept: 0,
    sweepX: null,
    hull: null,
    ...extra,
  });
  const dist2 = (a: number, b: number) =>
    (points[a]!.x - points[b]!.x) ** 2 + (points[a]!.y - points[b]!.y) ** 2;

  let p = 0;
  do {
    hull.push(p);
    let q = p === 0 ? 1 : 0;
    for (let r = 0; r < n; r++) {
      if (r === p || r === q) continue;
      turns += 1;
      const c = cross(points[p]!, points[q]!, points[r]!);
      const better = c < 0 || (c === 0 && dist2(p, r) > dist2(p, q));
      recorder.push({
        state: state({ current: r, candidate: better ? r : q, test: [p, q, r] }),
        line: null,
        narration:
          `Desde ${name(p)}: ¿queda ${name(r)} a la derecha de ${name(p)} → ${name(q)}? ` +
          (better
            ? `Sí: ${name(r)} pasa a ser el candidato.`
            : `No: ${name(q)} sigue siendo el candidato.`),
        vars: { p: name(p), q: name(better ? r : q), r: name(r) },
        counters: { giros: turns },
      });
      if (better) q = r;
    }
    p = q;
  } while (p !== 0 && hull.length <= n);

  recorder.push({
    state: { ...state({}), stage: 'done', chain: [...hull, 0], hull: [...hull] },
    line: null,
    narration:
      `Terminado: ${hull.length} vértices con ${turns} pruebas de giro: unas n − 1 por cada vértice ` +
      `de la envolvente (n = ${n}, h = ${hull.length}).`,
    vars: { n, h: hull.length },
    counters: { giros: turns },
  });
  return recorder.steps;
}
