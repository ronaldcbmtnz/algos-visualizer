/**
 * Minimax con poda α-β sobre un árbol de juego uniforme (T45): b hijos por nodo interno y b^d
 * hojas, con su valor escrito de izquierda a derecha. La raíz es MAX y los niveles alternan MAX y
 * MIN.
 *
 * Los nodos se numeran por niveles, como en un montículo: la raíz es 0 y los hijos de v son
 * b·v + 1, …, b·v + b. Los nodos internos se llaman A, B, C… en ese orden; las hojas, por su
 * posición en la entrada (0, 1, 2…; guía de contenido §1: indexación desde 0).
 *
 * Usamos la forma «fail-soft» del pseudocódigo: cada nodo devuelve el mejor valor que encontró,
 * aunque se pode, y deja de mirar hijos en cuanto α ≥ β. Con la ventana inicial (−∞, +∞), la raíz
 * devuelve exactamente el valor minimax (Knuth y Moore, 1975).
 */
import { StepRecorder, type Step, type VarValue } from '@/core/steps';

/** Entrada: la ramificación y los valores de las hojas, de izquierda a derecha. */
export interface MinimaxInput {
  /** Hijos de cada nodo interno (b ≥ 2). */
  branching: number;
  /** Valores de las b^d hojas. */
  leaves: readonly number[];
}

// ── Forma del árbol ───────────────────────────────────────────────────────────────────────

/** Forma de un árbol uniforme numerado por niveles. */
export interface TreeShape {
  branching: number;
  depth: number;
  /** Nodos en total. */
  size: number;
  /** Número del primer nodo hoja: las hojas son firstLeaf, …, size − 1. */
  firstLeaf: number;
}

/** Deduce la profundidad y la numeración; lanza `RangeError` si las hojas no son b^d. */
export function shapeOf({ branching, leaves }: MinimaxInput): TreeShape {
  if (!Number.isInteger(branching) || branching < 2) {
    throw new RangeError('La ramificación b debe ser un entero mayor o igual que 2.');
  }
  let depth = 0;
  let width = 1;
  let firstLeaf = 0;
  while (width < leaves.length) {
    firstLeaf += width;
    width *= branching;
    depth += 1;
  }
  if (leaves.length === 0 || width !== leaves.length) {
    throw new RangeError(
      `Con b = ${branching}, el número de hojas debe ser una potencia de ${branching}.`,
    );
  }
  return { branching, depth, size: firstLeaf + width, firstLeaf };
}

/** Hijos de un nodo interno, de izquierda a derecha. */
export function childrenOf({ branching }: TreeShape, v: number): number[] {
  return Array.from({ length: branching }, (_, c) => branching * v + 1 + c);
}

/** Padre de un nodo, o `null` para la raíz. */
export function parentOf({ branching }: TreeShape, v: number): number | null {
  return v === 0 ? null : Math.floor((v - 1) / branching);
}

/** Nivel de un nodo: 0 en la raíz. */
export function levelOf(shape: TreeShape, v: number): number {
  let level = 0;
  for (let u = v; u > 0; u = Math.floor((u - 1) / shape.branching)) level += 1;
  return level;
}

/** Si el nodo es una hoja. */
export function isLeaf(shape: TreeShape, v: number): boolean {
  return v >= shape.firstLeaf;
}

/** Los niveles pares son de MAX (la raíz incluida); los impares, de MIN. */
export function isMaxNode(shape: TreeShape, v: number): boolean {
  return levelOf(shape, v) % 2 === 0;
}

/** Nombre de un nodo interno: A, B, C… en orden de niveles (la entrada admite hasta 15). */
export function nodeName(v: number): string {
  return v < 26 ? String.fromCharCode(65 + v) : `N${v}`;
}

/** Todos los nodos del subárbol de v, con v incluido. */
function subtreeOf(shape: TreeShape, v: number): number[] {
  return isLeaf(shape, v)
    ? [v]
    : [v, ...childrenOf(shape, v).flatMap((child) => subtreeOf(shape, child))];
}

// ── Implementaciones de referencia ───────────────────────────────────────────────────────────

/** Valor minimax por fuerza bruta, mirando el árbol entero: el oráculo de las pruebas. */
export function minimaxValue(input: MinimaxInput): number {
  const shape = shapeOf(input);
  const value = (v: number): number => {
    if (isLeaf(shape, v)) return input.leaves[v - shape.firstLeaf]!;
    const values = childrenOf(shape, v).map(value);
    return isMaxNode(shape, v) ? Math.max(...values) : Math.min(...values);
  };
  return value(0);
}

/** Resultado de la implementación de referencia de α-β. */
export interface AlphaBetaResult {
  /** Valor del juego (el de la raíz). */
  value: number;
  /** Posiciones de las hojas evaluadas, en el orden en que se evaluaron. */
  evaluated: number[];
  /** Podas: veces que un nodo dejó hijos sin mirar. */
  cutoffs: number;
}

/**
 * Minimax con poda α-β: la implementación de referencia contra la que se prueban los pasos.
 *
 * Por defecto busca con la ventana (−∞, +∞) y devuelve el valor exacto. Con otra ventana
 * (α < β) cumple la propiedad «fail-soft» que demuestra la página: si devuelve x ≤ α, el valor
 * real es ≤ x; si x ≥ β, es ≥ x; y si α < x < β, es exactamente x.
 */
export function alphaBeta(
  input: MinimaxInput,
  alpha0: number = -Infinity,
  beta0: number = Infinity,
): AlphaBetaResult {
  const shape = shapeOf(input);
  const evaluated: number[] = [];
  let cutoffs = 0;

  function search(v: number, alpha: number, beta: number): number {
    if (isLeaf(shape, v)) {
      const leaf = v - shape.firstLeaf;
      evaluated.push(leaf);
      return input.leaves[leaf]!;
    }
    const max = isMaxNode(shape, v);
    const kids = childrenOf(shape, v);
    let best = max ? -Infinity : Infinity;
    for (const [c, child] of kids.entries()) {
      const x = search(child, alpha, beta);
      if (max) {
        best = Math.max(best, x);
        alpha = Math.max(alpha, best);
      } else {
        best = Math.min(best, x);
        beta = Math.min(beta, best);
      }
      if (alpha >= beta) {
        // Solo cuenta como poda si quedan hijos por mirar.
        if (c < kids.length - 1) cutoffs += 1;
        return best;
      }
    }
    return best;
  }

  return { value: search(0, alpha0, beta0), evaluated, cutoffs };
}

/** Hojas que evalúa α-β: la medida del experimento. */
export function countLeaves(input: MinimaxInput): number {
  return alphaBeta(input).evaluated.length;
}

/**
 * Hojas que evalúa α-β con el mejor orden, y el mínimo que necesita cualquier algoritmo para
 * certificar el valor: b^⌈d/2⌉ + b^⌊d/2⌋ − 1 (Knuth y Moore, 1975).
 */
export function criticalLeaves(branching: number, depth: number): number {
  return branching ** Math.ceil(depth / 2) + branching ** Math.floor(depth / 2) - 1;
}

// ── El orden de los hijos (el interruptor de la demo) ────────────────────────────────────────

/** Orden de los hijos: el mejor primero para quien mueve, o el peor primero. */
export type ChildOrder = 'best' | 'worst';

/**
 * Reordena los hijos de cada nodo según su valor minimax. Con «best», cada jugador mira primero
 * su mejor jugada (MAX el hijo mayor y MIN el menor), y α-β evalúa el mínimo de Knuth y Moore,
 * `criticalLeaves`. Con «worst», mira primero la peor.
 *
 * Con hojas distintas y el peor orden, en árboles de hasta 3 niveles α-β ya no poda nada: cada
 * nodo solo podría cortar con la cota de su padre, y el peor orden la deja siempre fuera de
 * alcance. Desde 4 niveles pueden quedar **podas profundas**: un MIN del nivel 3 hereda α de la
 * raíz, que depende de otros subárboles y ningún orden local controla.
 *
 * El orden es estable: los empates se quedan como estaban. Devuelve las hojas permutadas; el
 * valor del juego no cambia.
 */
export function reorder(input: MinimaxInput, order: ChildOrder): MinimaxInput {
  const shape = shapeOf(input);

  function arrange(v: number): { value: number; leaves: number[] } {
    if (isLeaf(shape, v)) {
      const value = input.leaves[v - shape.firstLeaf]!;
      return { value, leaves: [value] };
    }
    const max = isMaxNode(shape, v);
    const parts = childrenOf(shape, v).map(arrange);
    const descending = (order === 'best') === max;
    parts.sort((a, b) => (descending ? b.value - a.value : a.value - b.value));
    const values = parts.map((part) => part.value);
    return {
      value: max ? Math.max(...values) : Math.min(...values),
      leaves: parts.flatMap((part) => part.leaves),
    };
  }

  return { branching: input.branching, leaves: arrange(0).leaves };
}

/** En qué orden están ya los hijos: el mejor, el peor u otro (`custom`). */
export function orderOf(input: MinimaxInput): ChildOrder | 'custom' {
  const same = (other: MinimaxInput) => other.leaves.every((x, i) => x === input.leaves[i]);
  if (same(reorder(input, 'best'))) return 'best';
  if (same(reorder(input, 'worst'))) return 'worst';
  return 'custom';
}

// ── Los pasos ────────────────────────────────────────────────────────────────────────────────

/**
 * Situación de un nodo en un paso:
 * - `pending`: aún no se ha mirado;
 * - `open`: está en la pila de llamadas (es un antepasado del nodo actual);
 * - `current`: es el nodo en el que está el algoritmo;
 * - `done`: ya devolvió su valor;
 * - `pruned`: se podó, y nunca se mirará.
 */
export type NodeStatus = 'pending' | 'open' | 'current' | 'done' | 'pruned';

/** Un nodo en un paso. */
export interface NodeInfo {
  status: NodeStatus;
  /** Hoja: su valor, si ya se evaluó. Nodo interno: su mejor valor hasta ahora. `null` si no hay. */
  value: number | null;
  /** α del nodo mientras está abierto o es el actual; `null` si no (o sin poda). */
  alpha: number | null;
  /** β del nodo mientras está abierto o es el actual; `null` si no (o sin poda). */
  beta: number | null;
}

/** Lo que dibuja el visualizador en cada paso. Sirve también para minimax sin poda. */
export interface MinimaxState {
  branching: number;
  depth: number;
  /** Valores de las hojas: se ven desde el principio, como en el enunciado del juego. */
  leaves: readonly number[];
  /** Los nodos, por su número. */
  nodes: readonly NodeInfo[];
  /** Nodo en el que está el algoritmo (la raíz en el último paso). */
  current: number;
  /** Hijo cuyo valor acaba de llegar al nodo actual, o `null`. */
  returned: number | null;
  /** Poda de este paso: el nodo que deja de mirar y los hijos que se salta; `null` si no hay. */
  cut: { at: number; skipped: readonly number[] } | null;
  /** En el último paso, el camino principal: de la raíz a la hoja que da el valor; si no, vacío. */
  principal: readonly number[];
  /** Si el algoritmo poda: α-β (`true`) o minimax sin poda (`false`, la comparación). */
  pruning: boolean;
}

/** Número para la narración: signo menos tipográfico e infinitos con su signo. */
function num(x: number | null): string {
  if (x === null) return '—';
  if (x === Infinity) return '+∞';
  if (x === -Infinity) return '−∞';
  return x < 0 ? `−${-x}` : String(x);
}

/** «1 hoja», «2 hojas»… */
function count(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`;
}

/** La primera letra en mayúscula, para empezar una frase. */
function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Genera los pasos de α-β (o, con `pruning: false`, de minimax sin poda, para la comparación).
 * Cada nodo interno ocupa un paso al entrar y otro cada vez que le llega el valor de un hijo; cada
 * hoja, uno; cada poda, uno más. Las fases son las ramas de la raíz: «rama 1», «rama 2»…
 */
export function generateSteps(
  input: MinimaxInput,
  { pruning = true }: { pruning?: boolean } = {},
): readonly Step<MinimaxState>[] {
  const shape = shapeOf(input);
  const { branching, depth, size, firstLeaf } = shape;
  const leaves = [...input.leaves];
  const total = leaves.length;
  const recorder = new StepRecorder<MinimaxState>();
  const nodes: NodeInfo[] = Array.from({ length: size }, () => ({
    status: 'pending',
    value: null,
    alpha: null,
    beta: null,
  }));
  // El hijo que dio el mejor valor de cada nodo interno: así se reconstruye el camino principal.
  const bestChild: (number | null)[] = Array.from({ length: firstLeaf }, () => null);
  // Nodos que podaron hijos: lo que devuelven es una cota, no su valor exacto.
  const cutNodes = new Set<number>();
  let evaluatedCount = 0;
  let cutoffs = 0;
  let phase = 'rama 1';

  const label = (v: number) => (isLeaf(shape, v) ? `la hoja ${v - firstLeaf}` : nodeName(v));
  const kind = (v: number) => (isLeaf(shape, v) ? 'hoja' : isMaxNode(shape, v) ? 'MAX' : 'MIN');

  function vars(v: number): Record<string, VarValue> {
    const info = nodes[v]!;
    const name = isLeaf(shape, v) ? `hoja ${v - firstLeaf}` : nodeName(v);
    const bounds = pruning ? { α: info.alpha, β: info.beta } : {};
    return isLeaf(shape, v)
      ? { nodo: name, tipo: 'hoja', ...bounds, valor: info.value }
      : { nodo: name, tipo: kind(v), ...bounds, mejor: info.value };
  }

  function record(
    v: number,
    line: string,
    narration: string,
    extra: Partial<Pick<MinimaxState, 'returned' | 'cut' | 'principal'>> = {},
  ) {
    recorder.push({
      state: {
        branching,
        depth,
        leaves,
        nodes,
        current: v,
        returned: null,
        cut: null,
        principal: [],
        pruning,
        ...extra,
      },
      // La comparación no muestra pseudocódigo: minimax sin poda no tiene el suyo.
      line: pruning ? line : null,
      narration,
      vars: vars(v),
      counters: { hojas: evaluatedCount, podas: cutoffs },
      phase,
    });
  }

  function enterNarration(v: number, alpha: number, beta: number): string {
    const max = isMaxNode(shape, v);
    const name = `${nodeName(v)} (${max ? 'MAX' : 'MIN'})`;
    if (!pruning) {
      return v === 0
        ? `Empezamos en la raíz, ${name}. Minimax sin poda mira todos los hijos de cada nodo.`
        : `Entramos en ${name}: tomará el ${max ? 'mayor' : 'menor'} valor de sus ${branching} hijos.`;
    }
    if (v === 0) {
      return (
        `Empezamos en la raíz, ${name}, con la ventana (−∞, +∞): todavía nadie tiene nada ` +
        'asegurado. MAX busca el mayor valor que pueda garantizarse.'
      );
    }
    const windowText = `con la ventana (${num(alpha)}, ${num(beta)})`;
    if (max) {
      return beta === Infinity
        ? `Entramos en ${name} ${windowText}. MAX busca el mayor valor de sus hijos; empieza con mejor = −∞.`
        : `Entramos en ${name} ${windowText}. Un MIN de más arriba ya puede forzar ${num(beta)}: si este MAX llega a ${num(beta)} o más, dejará de importar.`;
    }
    return alpha === -Infinity
      ? `Entramos en ${name} ${windowText}. MIN busca el menor valor de sus hijos; empieza con mejor = +∞.`
      : `Entramos en ${name} ${windowText}. Un MAX de más arriba ya tiene ${num(alpha)} asegurado: si este MIN baja a ${num(alpha)} o menos, dejará de importar.`;
  }

  function search(v: number, alpha: number, beta: number): number {
    const info = nodes[v]!;
    const parent = parentOf(shape, v);
    if (parent !== null) nodes[parent]!.status = 'open';
    info.status = 'current';
    if (pruning) {
      info.alpha = alpha;
      info.beta = beta;
    }
    // Cada hijo de la raíz abre una fase (guía de contenido §4: el cambio de fase se avisa).
    const branch = parent === 0 ? `Empieza la rama ${v} de la raíz. ` : '';

    if (isLeaf(shape, v)) {
      const leaf = v - firstLeaf;
      info.value = leaves[leaf]!;
      evaluatedCount += 1;
      record(
        v,
        'leaf',
        depth === 0
          ? `El árbol es una sola hoja: nadie mueve, así que su valor, ${num(info.value)}, es el valor del juego.`
          : `${branch}Evaluamos la hoja ${leaf}: vale ${num(info.value)}.`,
      );
      info.status = 'done';
      info.alpha = null;
      info.beta = null;
      return info.value;
    }

    const max = isMaxNode(shape, v);
    const kids = childrenOf(shape, v);
    let best = max ? -Infinity : Infinity;
    record(v, max ? 'max-init' : 'min-init', branch + enterNarration(v, alpha, beta));

    for (const [c, child] of kids.entries()) {
      if (v === 0) phase = `rama ${c + 1}`;
      const x = search(child, alpha, beta);

      info.status = 'current';
      const before = best;
      const [alphaBefore, betaBefore] = [alpha, beta];
      if (max ? x > best : x < best) {
        best = x;
        bestChild[v] = child;
      }
      if (max) alpha = Math.max(alpha, best);
      else beta = Math.min(beta, best);
      info.value = best;
      if (pruning) {
        info.alpha = alpha;
        info.beta = beta;
      }
      const operation = max ? 'máx' : 'mín';
      // Un hijo que se podó devuelve una cota (fail-soft), no su valor exacto.
      const returnedText = cutNodes.has(child)
        ? `${num(x)} (una cota: vale ${isMaxNode(shape, child) ? 'al menos ' : ''}${num(x)}` +
          `${isMaxNode(shape, child) ? '' : ' o menos'}, porque no miró todos sus hijos)`
        : num(x);
      const update = !pruning
        ? ''
        : max
          ? alpha === alphaBefore
            ? `; α sigue en ${num(alpha)}`
            : `; α = ${num(alpha)}`
          : beta === betaBefore
            ? `; β sigue en ${num(beta)}`
            : `; β = ${num(beta)}`;
      record(
        v,
        max ? 'max-upd' : 'min-upd',
        `${capitalize(label(child))} devuelve ${returnedText}. En ` +
          `${nodeName(v)} (${max ? 'MAX' : 'MIN'}): mejor = ${operation}(${num(before)}, ${num(x)}) ` +
          `= ${num(best)}${update}.`,
        { returned: child },
      );

      if (pruning && alpha >= beta && c < kids.length - 1) {
        const skipped = kids.slice(c + 1);
        for (const s of skipped) for (const u of subtreeOf(shape, s)) nodes[u]!.status = 'pruned';
        cutoffs += 1;
        cutNodes.add(v);
        const unseen = skipped.length * branching ** (depth - levelOf(shape, v) - 1);
        const skippedText = `${count(unseen, 'hoja', 'hojas')} sin ${unseen === 1 ? 'mirarla' : 'mirarlas'}`;
        record(
          v,
          max ? 'max-cut' : 'min-cut',
          max
            ? `Poda: α = ${num(alpha)} ≥ β = ${num(beta)}. ${nodeName(v)} (MAX) ya consigue al menos ` +
                `${num(best)}, pero un MIN de más arriba puede forzar ${num(beta)}: nunca dejará ` +
                `llegar aquí. Saltamos ${skippedText}.`
            : `Poda: β = ${num(beta)} ≤ α = ${num(alpha)}. ${nodeName(v)} (MIN) puede forzar ` +
                `${num(best)} o menos, pero un MAX de más arriba ya tiene ${num(alpha)} asegurado: ` +
                `nunca elegirá este camino. Saltamos ${skippedText}.`,
          { cut: { at: v, skipped } },
        );
        break;
      }
    }

    info.status = 'done';
    info.alpha = null;
    info.beta = null;
    return best;
  }

  const value = search(0, -Infinity, Infinity);

  // El camino principal: de la raíz, siempre por el hijo que dio el mejor valor.
  const principal = [0];
  for (let u = 0; !isLeaf(shape, u);) {
    u = bestChild[u]!;
    principal.push(u);
  }
  const leaf = principal.at(-1)! - firstLeaf;
  let summary: string;
  if (depth === 0) {
    summary = `Terminado: el valor del juego es ${num(value)}. Con una sola hoja no hay nada que podar.`;
  } else if (pruning) {
    summary =
      `Terminado: el valor del juego es ${num(value)}. α-β evaluó ${evaluatedCount} de ${total} ` +
      `hojas (${total - evaluatedCount} sin mirar) con ${count(cutoffs, 'poda', 'podas')}; ` +
      `el camino principal lleva a la hoja ${leaf}.`;
  } else {
    summary =
      `Terminado: el valor del juego es ${num(value)}. Minimax sin poda evaluó las ${total} ` +
      `hojas; el camino principal lleva a la hoja ${leaf}.`;
  }
  record(0, 'call', summary, { principal });
  return recorder.steps;
}
