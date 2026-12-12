/**
 * Shannon-Fano (el método de Fano), para la comparación lado a lado (REQ-6.1): reparte de arriba
 * abajo. Ordena los símbolos de más a menos frecuente y parte cada grupo en dos, con frecuencias
 * totales lo más parecidas posible; el primero recibe el 0 y el segundo, el 1. Es un voraz tan
 * razonable como Huffman, pero no siempre da el código óptimo: con «ferrocarril» gasta 32 bits y
 * Huffman, 31.
 *
 * Reglas fijas: a igual frecuencia se ordena por primera aparición en el texto; si dos cortes
 * dejan la misma diferencia, gana el primero; los grupos se parten por niveles, de izquierda a
 * derecha.
 */
import { StepRecorder, type Step } from '@/core/steps';
import {
  countSymbols,
  encodingOf,
  huffman,
  nameOf,
  recordCodeSteps,
  showSymbol,
  type CodeNode,
  type CodeTreeState,
  type Encoding,
  type HuffmanInput,
  type SymbolCount,
} from './algorithm';

/** Los símbolos de más a menos frecuente; a igual frecuencia, por primera aparición. */
function fanoOrder(symbols: readonly SymbolCount[]): SymbolCount[] {
  return symbols
    .map((s, first) => ({ ...s, first }))
    .sort((a, b) => b.count - a.count || a.first - b.first)
    .map(({ symbol, count }) => ({ symbol, count }));
}

/** Dónde partir un grupo: el primer corte k con |total − 2·(suma de los k primeros)| mínimo. */
export function fanoSplit(group: readonly SymbolCount[]): number {
  const total = group.reduce((sum, { count }) => sum + count, 0);
  let best = 1;
  let bestDiff = Infinity;
  let prefix = 0;
  for (let k = 1; k < group.length; k++) {
    prefix += group[k - 1]!.count;
    const diff = Math.abs(total - 2 * prefix);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = k;
    }
  }
  return best;
}

/** Un reparto hecho: el grupo que se parte y los dos nuevos. */
interface Split {
  group: number;
  left: number;
  right: number;
}

/** Construye el árbol de Shannon-Fano y la lista de repartos, en el orden en que se hacen. */
function buildFano(symbols: readonly SymbolCount[]): { nodes: CodeNode[]; splits: Split[] } {
  const nodes: CodeNode[] = [];
  const groups: SymbolCount[][] = [];
  const make = (group: SymbolCount[]): number => {
    const id = nodes.length;
    nodes.push({
      id,
      weight: group.reduce((sum, { count }) => sum + count, 0),
      symbol: group.length === 1 ? group[0]!.symbol : null,
      left: null,
      right: null,
      members: group.map(({ symbol }) => symbol),
    });
    groups.push(group);
    return id;
  };

  const splits: Split[] = [];
  const queue = [make(fanoOrder(symbols))];
  while (queue.length > 0) {
    const id = queue.shift()!;
    const group = groups[id]!;
    if (group.length === 1) continue;
    const k = fanoSplit(group);
    const left = make(group.slice(0, k));
    const right = make(group.slice(k));
    nodes[id] = { ...nodes[id]!, left, right };
    splits.push({ group: id, left, right });
    queue.push(left, right);
  }
  return { nodes, splits };
}

/** Shannon-Fano completo sobre un texto: árbol, códigos y bits. */
export function shannonFano(text: string): Encoding {
  const symbols = countSymbols(text);
  return encodingOf(symbols, buildFano(symbols).nodes, 0);
}

/** Genera los pasos de Shannon-Fano con el mismo estado que Huffman: «reparto» y «códigos». */
export function generateNaiveSteps({ text }: HuffmanInput): readonly Step<CodeTreeState>[] {
  const symbols = countSymbols(text);
  const { nodes: final, splits } = buildFano(symbols);
  const recorder = new StepRecorder<CodeTreeState>();
  const order = fanoOrder(symbols);

  // Los nodos van apareciendo con los repartos: al principio solo existe la raíz.
  let visible = 1;
  let pending = [0];
  const nodesNow = (): CodeNode[] =>
    final.slice(0, visible).map((node) => {
      const shown = node.left !== null && node.left < visible;
      return shown ? node : { ...node, left: null, right: null };
    });
  const record = (picked: number[], fresh: number[], narration: string) =>
    recorder.push({
      state: {
        text,
        nodes: nodesNow(),
        roots: [0],
        pending,
        picked,
        fresh,
        stage: 'build',
        path: [],
        table: symbols.map(({ symbol, count }) => ({ symbol, count, code: null })),
      },
      line: null,
      narration,
      counters: { bits: 0 },
      phase: 'reparto',
    });

  record(
    [],
    [],
    'Fase 1: Shannon-Fano reparte de arriba abajo. Ordenamos los símbolos de más a menos ' +
      `frecuente (${order.map(({ symbol, count }) => `${showSymbol(symbol)} ${count}`).join(', ')}) ` +
      'y empezamos con todos en un mismo grupo.',
  );

  for (const { group, left, right } of splits) {
    visible = right + 1;
    pending = [...pending.filter((v) => v !== group), left, right].filter(
      (v) => final[v]!.symbol === null,
    );
    const [g, a, b] = [final[group]!, final[left]!, final[right]!];
    record(
      [group],
      [left, right],
      `Partimos ${nameOf(g)} (${g.weight}) en dos grupos de frecuencia lo más parecida posible: ` +
        `${nameOf(a)} (${a.weight}) y ${nameOf(b)} (${b.weight}). El primero recibe el 0 y el segundo, el 1.`,
    );
  }

  pending = [];
  record([], [], 'Ya no queda ningún grupo por partir: cada símbolo es una hoja.');

  const optimal = huffman(text).totalBits;
  recordCodeSteps({
    recorder,
    text,
    symbols,
    nodes: final,
    root: 0,
    counters: {},
    lines: { start: null, leaf: null, done: null },
    closing: (bits) =>
      bits > optimal
        ? `Huffman usa ${optimal}: partir de arriba abajo no garantiza el óptimo.`
        : `Huffman usa también ${optimal}: con este texto empatan.`,
  });
  return recorder.steps;
}
