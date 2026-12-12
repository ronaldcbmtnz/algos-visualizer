/**
 * Códigos de Huffman (T43): el código de prefijo que menos bits usa para escribir un texto,
 * símbolo a símbolo. Voraz: mientras quede más de un árbol en la cola de prioridad, saca los dos
 * de menor frecuencia y los fusiona bajo un nodo nuevo.
 *
 * Reglas fijas, iguales en `implementation.py`, para que la ejecución sea siempre la misma:
 * - las hojas se numeran por orden de primera aparición en el texto, y los nodos internos, por
 *   orden de creación a continuación;
 * - en la cola, a igual frecuencia sale primero el nodo más antiguo (el de número menor);
 * - el primero que sale queda a la izquierda (bit 0) y el segundo, a la derecha (bit 1);
 * - con un solo símbolo, el árbol es una hoja y su código es «0» (hace falta al menos un bit).
 */
import { StepRecorder, type Step, type VarValue } from '@/core/steps';

/** Entrada: el texto que se quiere codificar. */
export interface HuffmanInput {
  text: string;
}

/** Un símbolo del texto y cuántas veces aparece. */
export interface SymbolCount {
  symbol: string;
  count: number;
}

/** Cuenta los símbolos en orden de primera aparición (por puntos de código: «ñ» es uno). */
export function countSymbols(text: string): SymbolCount[] {
  const counts = new Map<string, number>();
  for (const c of text) counts.set(c, (counts.get(c) ?? 0) + 1);
  if (counts.size === 0) throw new RangeError('El texto no puede estar vacío.');
  return [...counts].map(([symbol, count]) => ({ symbol, count }));
}

/** Cómo se escribe un símbolo en narraciones y dibujos: el espacio, como «␣». */
export function showSymbol(symbol: string): string {
  return symbol === ' ' ? '␣' : symbol;
}

// ── El árbol de códigos ────────────────────────────────────────────────────────────────────

/** Un nodo del árbol de códigos (de Huffman o de Shannon-Fano). */
export interface CodeNode {
  id: number;
  /** Frecuencia: la de su símbolo, o la suma de las de sus hojas. */
  weight: number;
  /** Símbolo de una hoja; `null` en un nodo interno. */
  symbol: string | null;
  /** Hijo izquierdo (bit 0) y derecho (bit 1); `null` en una hoja. */
  left: number | null;
  right: number | null;
  /** Símbolos de sus hojas, de izquierda a derecha (para nombrar el nodo en la narración). */
  members: readonly string[];
}

/**
 * Montículo binario de mínimos sobre números de nodo, ordenado por (frecuencia, número): a igual
 * frecuencia sale primero el más antiguo. Cuenta las comparaciones entre claves, que es lo que
 * mide el reproductor y el experimento.
 */
class CountingHeap {
  private readonly items: number[];
  comparisons = 0;

  constructor(
    private readonly weight: (id: number) => number,
    ids: readonly number[],
  ) {
    this.items = [...ids];
    // Construcción de Floyd: menos de 2n comparaciones.
    for (let i = Math.floor(this.items.length / 2) - 1; i >= 0; i--) this.siftDown(i);
  }

  get size(): number {
    return this.items.length;
  }

  /** Los que quedan, en orden de salida (para dibujar la cola; no cuenta comparaciones). */
  ordered(): number[] {
    return [...this.items].sort((a, b) => this.weight(a) - this.weight(b) || a - b);
  }

  push(id: number): void {
    this.items.push(id);
    this.siftUp(this.items.length - 1);
  }

  pop(): number {
    const top = this.items[0]!;
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      this.siftDown(0);
    }
    return top;
  }

  private less(a: number, b: number): boolean {
    this.comparisons += 1;
    const wa = this.weight(a);
    const wb = this.weight(b);
    return wa < wb || (wa === wb && a < b);
  }

  private swap(i: number, j: number): void {
    [this.items[i], this.items[j]] = [this.items[j]!, this.items[i]!];
  }

  private siftUp(start: number): void {
    for (let i = start; i > 0;) {
      const parent = (i - 1) >> 1;
      if (!this.less(this.items[i]!, this.items[parent]!)) return;
      this.swap(i, parent);
      i = parent;
    }
  }

  private siftDown(start: number): void {
    const n = this.items.length;
    for (let i = start; ;) {
      const left = 2 * i + 1;
      const right = left + 1;
      let smallest = i;
      if (left < n && this.less(this.items[left]!, this.items[smallest]!)) smallest = left;
      if (right < n && this.less(this.items[right]!, this.items[smallest]!)) smallest = right;
      if (smallest === i) return;
      this.swap(i, smallest);
      i = smallest;
    }
  }
}

/** Hojas iniciales: una por símbolo, numeradas en orden de primera aparición. */
function leavesOf(symbols: readonly SymbolCount[]): CodeNode[] {
  return symbols.map(({ symbol, count }, id) => ({
    id,
    weight: count,
    symbol,
    left: null,
    right: null,
    members: [symbol],
  }));
}

/** Nodo interno nuevo que une `x` (izquierda) e `y` (derecha). */
function joinNodes(nodes: readonly CodeNode[], x: number, y: number): CodeNode {
  const a = nodes[x]!;
  const b = nodes[y]!;
  return {
    id: nodes.length,
    weight: a.weight + b.weight,
    symbol: null,
    left: x,
    right: y,
    members: [...a.members, ...b.members],
  };
}

/** Un árbol de Huffman ya construido. */
export interface HuffmanTree {
  nodes: CodeNode[];
  root: number;
  /** Comparaciones de la cola de prioridad (construcción del montículo incluida). */
  comparisons: number;
}

/** Construye el árbol de Huffman: la implementación de referencia contra la que se prueban los pasos. */
export function buildHuffman(symbols: readonly SymbolCount[]): HuffmanTree {
  if (symbols.length === 0) throw new RangeError('Hace falta al menos un símbolo.');
  const nodes = leavesOf(symbols);
  const heap = new CountingHeap(
    (id) => nodes[id]!.weight,
    nodes.map((node) => node.id),
  );
  while (heap.size > 1) {
    const x = heap.pop();
    const y = heap.pop();
    const z = joinNodes(nodes, x, y);
    nodes.push(z);
    heap.push(z.id);
  }
  return { nodes, root: heap.pop(), comparisons: heap.comparisons };
}

/** Comparaciones de Huffman con esas frecuencias: la medida del experimento. */
export function countComparisons(weights: readonly number[]): number {
  return buildHuffman(weights.map((count, i) => ({ symbol: String(i), count }))).comparisons;
}

/**
 * Código de cada hoja: el camino desde la raíz, 0 a la izquierda y 1 a la derecha. Si la raíz es
 * una hoja (un solo símbolo), su código es «0».
 */
export function codesOf(nodes: readonly CodeNode[], root: number): Map<number, string> {
  const codes = new Map<number, string>();
  const visit = (v: number, prefix: string) => {
    const node = nodes[v]!;
    if (node.left === null || node.right === null) {
      codes.set(v, prefix === '' ? '0' : prefix);
      return;
    }
    visit(node.left, `${prefix}0`);
    visit(node.right, `${prefix}1`);
  };
  visit(root, '');
  return codes;
}

/** Resultado de codificar un texto. */
export interface Encoding {
  symbols: SymbolCount[];
  nodes: CodeNode[];
  root: number;
  /** Código de cada símbolo. */
  codes: Map<string, string>;
  /** Bits del texto codificado: Σ veces · largo del código. */
  totalBits: number;
}

/** Codificación de un texto con un árbol ya hecho. */
export function encodingOf(symbols: SymbolCount[], nodes: CodeNode[], root: number): Encoding {
  const byLeaf = codesOf(nodes, root);
  const codes = new Map<string, string>();
  for (const [leaf, code] of byLeaf) codes.set(nodes[leaf]!.symbol!, code);
  const totalBits = symbols.reduce(
    (sum, { symbol, count }) => sum + count * codes.get(symbol)!.length,
    0,
  );
  return { symbols, nodes, root, codes, totalBits };
}

/** Huffman completo sobre un texto: árbol, códigos y bits. */
export function huffman(text: string): Encoding & { comparisons: number } {
  const symbols = countSymbols(text);
  const { nodes, root, comparisons } = buildHuffman(symbols);
  return { ...encodingOf(symbols, nodes, root), comparisons };
}

/** Codifica un texto con una tabla de códigos. */
export function encode(text: string, codes: Map<string, string>): string {
  return [...text].map((c) => codes.get(c)!).join('');
}

/** Decodifica bits bajando por el árbol: en cada hoja se escribe su símbolo y se vuelve a la raíz. */
export function decode(bits: string, nodes: readonly CodeNode[], root: number): string {
  const single = nodes[root]!.symbol;
  if (single !== null) return single.repeat(bits.length);
  let out = '';
  let v = root;
  for (const bit of bits) {
    const node = nodes[v]!;
    v = (bit === '0' ? node.left : node.right)!;
    const symbol = nodes[v]!.symbol;
    if (symbol !== null) {
      out += symbol;
      v = root;
    }
  }
  return out;
}

/**
 * Entropía del texto en bits, m·H: el mínimo que necesita cualquier código que escriba cada
 * símbolo por separado y se pueda decodificar (Shannon). Huffman queda a menos de 1 bit por
 * símbolo del texto por encima.
 */
export function entropyBits(symbols: readonly SymbolCount[]): number {
  const total = symbols.reduce((sum, { count }) => sum + count, 0);
  return symbols.reduce((sum, { count }) => sum + count * Math.log2(total / count), 0);
}

/** Bits con un código de largo fijo: ⌈log₂ n⌉ por letra (al menos 1). */
export function fixedBits(symbols: readonly SymbolCount[]): number {
  const total = symbols.reduce((sum, { count }) => sum + count, 0);
  return total * Math.max(1, Math.ceil(Math.log2(symbols.length)));
}

// ── Los pasos ────────────────────────────────────────────────────────────────────────────────

/** Una fila de la tabla de códigos. */
export interface CodeRow {
  symbol: string;
  count: number;
  /** Código del símbolo, o `null` si aún no se ha leído. */
  code: string | null;
}

/** Lo que dibuja el visualizador en cada paso. Sirve también para Shannon-Fano. */
export interface CodeTreeState {
  text: string;
  /** Todos los nodos creados hasta ahora. */
  nodes: readonly CodeNode[];
  /** Raíces de los árboles, en el orden en que se dibujan (Huffman: el de la cola de prioridad). */
  roots: readonly number[];
  /** Pendientes: en la cola de prioridad (Huffman) o grupos por partir (Shannon-Fano). */
  pending: readonly number[];
  /** Nodos que se sacan, se parten o se fusionan en este paso. */
  picked: readonly number[];
  /** Nodos recién creados en este paso. */
  fresh: readonly number[];
  /** Fase: construcción del árbol, lectura de los códigos o final. */
  stage: 'build' | 'codes' | 'done';
  /** En la lectura de códigos: el camino de la raíz a la hoja cuyo código se lee. */
  path: readonly number[];
  /** Tabla de códigos, en orden de primera aparición. */
  table: readonly CodeRow[];
}

/** «f», «e» o «␣», entre comillas latinas. */
export function quote(symbol: string): string {
  return `«${showSymbol(symbol)}»`;
}

/** Nombre de un nodo en la narración: «r» si es una hoja, {f, e} si es un árbol. */
export function nameOf(node: CodeNode): string {
  return node.symbol !== null ? quote(node.symbol) : `{${node.members.map(showSymbol).join(', ')}}`;
}

/** «r: 4; f, e, o: 1». */
function countsText(symbols: readonly SymbolCount[]): string {
  const groups = new Map<number, string[]>();
  for (const { symbol, count } of symbols) {
    groups.set(count, [...(groups.get(count) ?? []), showSymbol(symbol)]);
  }
  return [...groups]
    .sort(([a], [b]) => b - a)
    .map(([count, list]) => `${list.join(', ')}: ${count}`)
    .join('; ');
}

/** «1 bit», «2 bits». */
function bitsText(n: number): string {
  return `${n} ${n === 1 ? 'bit' : 'bits'}`;
}

/** Contexto que comparten los pasos de Huffman y de Shannon-Fano al leer los códigos. */
export interface CodeStepsContext {
  recorder: StepRecorder<CodeTreeState>;
  text: string;
  symbols: readonly SymbolCount[];
  nodes: readonly CodeNode[];
  root: number;
  /** Contadores fijos de la construcción (las comparaciones de Huffman, por ejemplo). */
  counters: Record<string, number>;
  /** `line` de cada paso (Shannon-Fano no tiene pseudocódigo propio: `null`). */
  lines: { start: string | null; leaf: string | null; done: string | null };
  /** Frase final, después del recuento de bits. */
  closing: (bits: number) => string;
}

/**
 * Fase 2, común a Huffman y Shannon-Fano: baja de la raíz a cada hoja leyendo su código, con un
 * paso por símbolo, y termina con el total de bits.
 */
export function recordCodeSteps(context: CodeStepsContext): void {
  const { recorder, text, symbols, nodes, root, counters, lines, closing } = context;
  const table: CodeRow[] = symbols.map(({ symbol, count }) => ({ symbol, count, code: null }));
  let bits = 0;
  const leafOf = new Map(nodes.filter((n) => n.symbol !== null).map((n) => [n.symbol!, n.id]));
  const parentOf = new Map<number, number>();
  for (const node of nodes) {
    if (node.left !== null) parentOf.set(node.left, node.id);
    if (node.right !== null) parentOf.set(node.right, node.id);
  }
  const pathTo = (leaf: number): number[] => {
    const path = [leaf];
    for (let v = leaf; parentOf.has(v);) {
      v = parentOf.get(v)!;
      path.unshift(v);
    }
    return path;
  };
  const base = (): Omit<CodeTreeState, 'stage' | 'path'> => ({
    text,
    nodes,
    roots: [root],
    pending: [],
    picked: [],
    fresh: [],
    table: table.map((row) => ({ ...row })),
  });
  const push = (
    state: CodeTreeState,
    line: string | null,
    narration: string,
    vars: Record<string, VarValue>,
  ) =>
    recorder.push({
      state,
      line,
      narration,
      vars,
      counters: { ...counters, bits },
      phase: 'códigos',
    });

  const single = nodes[root]!.symbol !== null;
  push(
    { ...base(), stage: 'codes', path: [] },
    lines.start,
    single
      ? `Fase 2: leemos los códigos. Solo hay un símbolo, ${quote(nodes[root]!.symbol!)}, y el árbol es una sola hoja: su código es 0, porque hace falta al menos un bit por letra.`
      : 'Fase 2: leemos los códigos. Bajando desde la raíz, cada paso a la izquierda escribe un 0 y cada paso a la derecha, un 1.',
    {},
  );

  const codes = codesOf(nodes, root);
  for (const [index, { symbol, count }] of symbols.entries()) {
    const leaf = leafOf.get(symbol)!;
    const code = codes.get(leaf)!;
    table[index]!.code = code;
    bits += count * code.length;
    const path = pathTo(leaf);
    const moves = path
      .slice(1)
      .map((v, k) => (nodes[path[k]!]!.left === v ? 'izquierda (0)' : 'derecha (1)'));
    const route = moves.length === 0 ? 'es la raíz' : moves.join(', ');
    push(
      { ...base(), stage: 'codes', path },
      lines.leaf,
      `${quote(symbol)}: ${route} → ${code}. Aparece ${count} ${count === 1 ? 'vez' : 'veces'}: ` +
        `${count} · ${code.length} = ${bitsText(count * code.length)}.`,
      { símbolo: showSymbol(symbol), código: code, veces: count },
    );
  }

  push(
    { ...base(), stage: 'done', path: [] },
    lines.done,
    `Terminado: «${text}» ocupa ${bitsText(bits)} con este código. ${closing(bits)}`,
    { bits },
  );
}

/**
 * Genera los pasos de Huffman, en dos fases: «construcción del árbol» (sacar los dos mínimos,
 * fusionarlos y devolver el nuevo árbol a la cola) y «códigos» (leer el código de cada símbolo).
 */
export function generateSteps({ text }: HuffmanInput): readonly Step<CodeTreeState>[] {
  const symbols = countSymbols(text);
  const nodes = leavesOf(symbols);
  const heap = new CountingHeap(
    (id) => nodes[id]!.weight,
    nodes.map((node) => node.id),
  );
  const recorder = new StepRecorder<CodeTreeState>();
  const table: CodeRow[] = symbols.map(({ symbol, count }) => ({ symbol, count, code: null }));
  let merges = 0;
  let tieNoted = false;

  const record = (
    state: Pick<CodeTreeState, 'roots' | 'pending' | 'picked' | 'fresh'>,
    line: string,
    narration: string,
    vars: Record<string, VarValue>,
  ) =>
    recorder.push({
      state: { text, nodes, stage: 'build', path: [], table, ...state },
      line,
      narration,
      vars,
      counters: { comparaciones: heap.comparisons, bits: 0 },
      phase: 'construcción del árbol',
    });

  const queue = heap.ordered();
  record(
    { roots: queue, pending: queue, picked: [], fresh: [] },
    'init',
    `Fase 1: construimos el árbol. Contamos las letras (${countsText(symbols)}) y cada símbolo ` +
      'entra en la cola de prioridad como un árbol de una sola hoja.',
    { símbolos: symbols.length, letras: [...text].length },
  );

  while (heap.size > 1) {
    const before = heap.ordered();
    const x = heap.pop();
    const y = heap.pop();
    const [a, b] = [nodes[x]!, nodes[y]!];
    // El empate se explica la primera vez que decide algo: el siguiente en la cola pesa lo mismo.
    const next = heap.size > 0 ? nodes[heap.ordered()[0]!]! : null;
    const tie = !tieNoted && (a.weight === b.weight || (next !== null && next.weight === b.weight));
    if (tie) tieNoted = true;
    record(
      {
        roots: before,
        pending: before.filter((v) => v !== x && v !== y),
        picked: [x, y],
        fresh: [],
      },
      'pop-y',
      `Sacamos de la cola los dos árboles de menor frecuencia: ${nameOf(a)} (${a.weight}) y ` +
        `${nameOf(b)} (${b.weight}).` +
        (tie ? ' Con frecuencias iguales sale primero el más antiguo.' : ''),
      { x: nameOf(a), 'f(x)': a.weight, y: nameOf(b), 'f(y)': b.weight },
    );

    const z = joinNodes(nodes, x, y);
    nodes.push(z);
    heap.push(z.id);
    merges += 1;
    const after = heap.ordered();
    record(
      { roots: after, pending: after, picked: [], fresh: [z.id] },
      'push',
      `Los unimos bajo un nodo nuevo de frecuencia ${a.weight} + ${b.weight} = ${z.weight}: ` +
        `${nameOf(a)} a la izquierda (0) y ${nameOf(b)} a la derecha (1). El árbol nuevo vuelve a la cola.`,
      { 'f(z)': z.weight, árboles: heap.size, fusiones: merges },
    );
  }

  const root = heap.pop();
  record(
    { roots: [root], pending: [], picked: [], fresh: [] },
    'ret',
    symbols.length === 1
      ? 'La cola tiene un solo árbol desde el principio: el de la única hoja.'
      : `Queda un solo árbol en la cola: es el árbol de Huffman. Su raíz pesa ${nodes[root]!.weight}, el total de letras.`,
    { árboles: 1, fusiones: merges },
  );

  const fixed = fixedBits(symbols);
  recordCodeSteps({
    recorder,
    text,
    symbols,
    nodes,
    root,
    counters: { comparaciones: heap.comparisons },
    lines: { start: 'codes-fn', leaf: 'codes-set', done: 'ret' },
    closing: () =>
      `Con 8 bits por letra (ASCII) serían ${8 * [...text].length}, y con un código fijo de ` +
      `${Math.max(1, Math.ceil(Math.log2(symbols.length)))} ${symbols.length <= 2 ? 'bit' : 'bits'}, ${fixed}.`,
  });
  return recorder.steps;
}
