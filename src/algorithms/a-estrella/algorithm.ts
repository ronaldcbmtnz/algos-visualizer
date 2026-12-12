/**
 * A* en una rejilla con movimientos ortogonales de costo 1 y cuatro heurísticas consistentes.
 *
 * La frontera se ordena por f = g + h; los empates los gana la menor h (la casilla que parece más
 * cerca de la meta) y, si persisten, la fila y la columna menores. Así la ejecución es
 * determinista. Aquí el mínimo se busca recorriendo la frontera, que en estos mapas es diminuta;
 * la versión en Python usa un montículo, que saca las casillas en el mismo orden, y es la que
 * analiza la página.
 */
import { StepRecorder, type Step, type VarValue } from '@/core/steps';

export type HeuristicName = 'cero' | 'manhattan' | 'euclidea' | 'chebyshev';
export type Position = readonly [row: number, column: number];
type CellStatus = 'open' | 'closed' | 'current' | null;

export interface AStarInput {
  /** Filas separadas por saltos de línea: S inicio, G meta, `.` libre y `#` muro. */
  grid: string;
  heuristic: HeuristicName;
}

/** Lo que dibuja el visualizador en cada paso. */
export interface AStarState {
  grid: readonly string[];
  start: Position;
  goal: Position;
  /** Estado de cada casilla: en la frontera, cerrada, la que se expande, o ninguno. */
  status: readonly (readonly CellStatus[])[];
  /** f de cada casilla descubierta, redondeada a un decimal. */
  labels: readonly (readonly (number | null)[])[];
  /** Vecina que se examina en este paso, o `null`. */
  comparing: Position | null;
  /** Camino encontrado, de S a G; vacío hasta el final. */
  path: readonly Position[];
}

/** Resultado de la implementación de referencia. */
export interface AStarResult {
  path: Position[] | null;
  cost: number | null;
  /** Casillas expandidas, en orden (incluida G si se llega). */
  expanded: Position[];
  /** Casillas sacadas de la frontera: la medida de la comparación y del experimento. */
  expansions: number;
  /** Vecinas examinadas, muros incluidos. */
  edgeChecks: number;
}

export const HEURISTICS: readonly { id: HeuristicName; label: string }[] = [
  { id: 'cero', label: 'h = 0' },
  { id: 'manhattan', label: 'Manhattan' },
  { id: 'euclidea', label: 'Euclídea' },
  { id: 'chebyshev', label: 'Chebyshev' },
];

export function heuristicLabel(name: HeuristicName): string {
  return HEURISTICS.find((item) => item.id === name)!.label;
}

export function gridRows(grid: string): string[] {
  return grid.trim().split(/\r?\n/);
}

/** Estimación h de la distancia entre dos casillas. */
export function heuristic(a: Position, b: Position, name: HeuristicName): number {
  const row = Math.abs(a[0] - b[0]);
  const column = Math.abs(a[1] - b[1]);
  switch (name) {
    case 'cero':
      return 0;
    case 'manhattan':
      return row + column;
    case 'euclidea':
      return Math.hypot(row, column);
    case 'chebyshev':
      return Math.max(row, column);
  }
}

/** Posición de la única S y la única G. */
export function endpoints(rows: readonly string[]): { start: Position; goal: Position } {
  const find = (symbol: string) =>
    rows.flatMap((row, r) =>
      [...row].flatMap((cell, c): Position[] => (cell === symbol ? [[r, c]] : [])),
    );
  const starts = find('S');
  const goals = find('G');
  if (starts.length !== 1 || goals.length !== 1) {
    throw new RangeError('El mapa debe tener exactamente una S y una G.');
  }
  return { start: starts[0]!, goal: goals[0]! };
}

/** Casillas ortogonales dentro de la rejilla: arriba, derecha, abajo, izquierda. */
export function neighborsOf([row, column]: Position, rows: readonly string[]): Position[] {
  const all: Position[] = [
    [row - 1, column],
    [row, column + 1],
    [row + 1, column],
    [row, column - 1],
  ];
  return all.filter(([r, c]) => r >= 0 && r < rows.length && c >= 0 && c < rows[0]!.length);
}

interface Frame {
  state: AStarState;
  line: string;
  phase: string;
  narration: string;
  vars: Record<string, VarValue>;
  counters: Record<string, number>;
}

interface Node {
  position: Position;
  g: number;
  h: number;
  parent: Node | null;
  closed: boolean;
}

const show = ([row, column]: Position) => `(${row}, ${column})`;
const round = (value: number) => Math.round(value * 10) / 10;
/** Número para la narración, con coma decimal. */
const num = (value: number) => String(round(value)).replace('.', ',');

/** Orden de la frontera: menor f, luego menor h, luego fila y columna. */
function comesBefore(a: Node, b: Node): boolean {
  const byF = a.g + a.h - (b.g + b.h);
  if (byF !== 0) return byF < 0;
  if (a.h !== b.h) return a.h < b.h;
  return (a.position[0] - b.position[0] || a.position[1] - b.position[1]) < 0;
}

/** Ejecuta A*; si se da `emit`, entrega un fotograma por cada momento que se muestra. */
function runAStar(input: AStarInput, emit?: (frame: Frame) => void): AStarResult {
  const grid = gridRows(input.grid);
  const { start, goal } = endpoints(grid);
  const matrix = <T>(value: T): T[][] => grid.map((row) => Array<T>(row.length).fill(value));
  const status = matrix<CellStatus>(null);
  const labels = matrix<number | null>(null);
  const nodes = matrix<Node | null>(null);
  const open = new Set<Node>();
  const expanded: Position[] = [];
  let edgeChecks = 0;
  let comparing: Position | null = null;
  let path: Position[] = [];

  const record = (
    line: string,
    narration: string,
    vars: Record<string, VarValue>,
    phase = 'búsqueda',
  ) => {
    emit?.({
      state: { grid, start, goal, status, labels, comparing, path },
      line,
      phase,
      narration,
      vars,
      counters: { 'casillas expandidas': expanded.length, 'vecinas examinadas': edgeChecks },
    });
  };
  const put = (node: Node) => {
    const [row, column] = node.position;
    nodes[row]![column] = node;
    labels[row]![column] = round(node.g + node.h);
    status[row]![column] = 'open';
    open.add(node);
  };

  const h0 = heuristic(start, goal, input.heuristic);
  put({ position: start, g: 0, h: h0, parent: null, closed: false });
  record(
    'init',
    `Empezamos en S con g = 0. La heurística (${heuristicLabel(input.heuristic)}) estima que faltan ` +
      `h = ${num(h0)}, así que f = ${num(h0)}. S es la única casilla de la frontera.`,
    { u: null, g: 0, h: round(h0), f: round(h0), frontera: 1 },
  );

  while (open.size > 0) {
    let current: Node | null = null;
    for (const node of open) if (current === null || comesBefore(node, current)) current = node;
    const u = current!;
    const f = u.g + u.h;
    const ties = [...open].filter((node) => node !== u && node.g + node.h === f).length;
    open.delete(u);
    expanded.push(u.position);
    status[u.position[0]]![u.position[1]] = 'current';
    const uVars = { u: show(u.position), g: u.g, h: round(u.h), f: round(f) };
    record(
      'expand',
      `Sacamos de la frontera la casilla de menor f: ${show(u.position)}, con g = ${u.g}, h = ${num(u.h)} y f = ${num(f)}.` +
        (ties > 0 ? ' Hay empate en f, y gana la de menor h.' : ''),
      { ...uVars, frontera: open.size },
    );

    if (u.position[0] === goal[0] && u.position[1] === goal[1]) {
      path = [];
      for (let node: Node | null = u; node !== null; node = node.parent) {
        path.unshift(node.position);
      }
      record(
        'goal',
        `Es la meta: siguiendo los padres hacia atrás sale un camino de ${u.g} ${u.g === 1 ? 'paso' : 'pasos'}, el mínimo, ` +
          `tras expandir ${expanded.length} casillas.`,
        { ...uVars, frontera: open.size },
        'camino',
      );
      return { path, cost: u.g, expanded, expansions: expanded.length, edgeChecks };
    }

    u.closed = true;
    for (const neighbor of neighborsOf(u.position, grid)) {
      const [row, column] = neighbor;
      edgeChecks += 1;
      comparing = neighbor;
      const vars = { ...uVars, v: show(neighbor) };
      const known = nodes[row]![column]!;

      if (grid[row]![column] === '#') {
        record('skip', `La vecina ${show(neighbor)} es un muro: la saltamos.`, vars);
        continue;
      }
      if (known?.closed) {
        record(
          'skip',
          `La vecina ${show(neighbor)} ya está cerrada: su g = ${known.g} es definitivo, así que la saltamos.`,
          vars,
        );
        continue;
      }
      const g = u.g + 1;
      if (known !== null && g >= known.g) {
        record(
          'relax',
          `A ${show(neighbor)} ya sabíamos llegar con g = ${known.g}; por aquí sería ${g}, que no mejora.`,
          { ...vars, 'g[v]': known.g },
        );
        continue;
      }
      if (known !== null) open.delete(known);
      const h = heuristic(neighbor, goal, input.heuristic);
      put({ position: neighbor, g, h, parent: u, closed: false });
      record(
        'update',
        (known === null
          ? `Descubrimos ${show(neighbor)}`
          : `Encontramos una ruta mejor a ${show(neighbor)} (antes g = ${known.g})`) +
          `: g = ${g}, h = ${num(h)} y f = ${num(g + h)}. Queda en la frontera.`,
        { ...vars, 'g[v]': g, frontera: open.size },
      );
    }
    comparing = null;
    status[u.position[0]]![u.position[1]] = 'closed';
  }

  record(
    'fail',
    `La frontera se vació: cerramos todo lo que se alcanza desde S (${expanded.length} casillas) y G no está. No hay camino.`,
    { u: null, frontera: 0 },
    'sin camino',
  );
  return { path: null, cost: null, expanded, expansions: expanded.length, edgeChecks };
}

/** A* sin grabar pasos: la implementación de referencia. */
export function searchPath(input: AStarInput): AStarResult {
  return runAStar(input);
}

/** Genera los pasos: cada casilla expandida y cada vecina examinada. */
export function generateSteps(input: AStarInput): readonly Step<AStarState>[] {
  const recorder = new StepRecorder<AStarState>();
  // StepRecorder clona cada estado, así que se le puede pasar el de trabajo.
  runAStar(input, (frame) => recorder.push(frame));
  return recorder.steps;
}
