import { StepRecorder, type Step, type VarValue } from '@/core/steps';

export type HeuristicName = 'cero' | 'manhattan' | 'euclidea' | 'chebyshev';
export type Position = readonly [row: number, column: number];
type CellStatus = 'open' | 'closed' | 'current' | null;

export interface AStarInput {
  grid: string;
  heuristic: HeuristicName;
}

export interface AStarState {
  grid: readonly string[];
  start: Position;
  goal: Position;
  status: readonly (readonly CellStatus[])[];
  labels: readonly (readonly (number | null)[])[];
  comparing: Position | null;
  path: readonly Position[];
}

export interface AStarResult {
  path: Position[] | null;
  cost: number | null;
  expansions: number;
  edgeChecks: number;
}

export const HEURISTICS: readonly { id: HeuristicName; label: string }[] = [
  { id: 'cero', label: 'h = 0' },
  { id: 'manhattan', label: 'Manhattan' },
  { id: 'euclidea', label: 'Euclídea' },
  { id: 'chebyshev', label: 'Chebyshev' },
];

export function gridRows(grid: string): string[] {
  return grid.trim().split(/\r?\n/);
}

function key([row, column]: Position): string {
  return `${row},${column}`;
}

function heuristic(a: Position, b: Position, name: HeuristicName): number {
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

function endpoints(rows: readonly string[]): { start: Position; goal: Position } {
  const starts: Position[] = [];
  const goals: Position[] = [];
  rows.forEach((row, r) =>
    [...row].forEach((cell, c) => {
      if (cell === 'S') starts.push([r, c]);
      if (cell === 'G') goals.push([r, c]);
    }),
  );
  if (starts.length !== 1 || goals.length !== 1) {
    throw new RangeError('El mapa debe tener exactamente una S y una G.');
  }
  return { start: starts[0]!, goal: goals[0]! };
}

type Frame = {
  state: AStarState;
  line: string;
  narration: string;
  vars: Record<string, VarValue>;
};

function runAStar(input: AStarInput, emit: (frame: Frame) => void): AStarResult {
  const grid = gridRows(input.grid);
  const { start, goal } = endpoints(grid);
  const rows = grid.length;
  const columns = grid[0]!.length;
  const status: CellStatus[][] = Array.from({ length: rows }, () =>
    Array<CellStatus>(columns).fill(null),
  );
  const labels: (number | null)[][] = Array.from({ length: rows }, () =>
    Array<number | null>(columns).fill(null),
  );
  const startKey = key(start);
  const goalKey = key(goal);
  const positions = new Map<string, Position>([
    [startKey, start],
    [goalKey, goal],
  ]);
  const gScore = new Map<string, number>([[startKey, 0]]);
  const parents = new Map<string, string>();
  const open = new Set<string>([startKey]);
  const closed = new Set<string>();
  let expansions = 0;
  let edgeChecks = 0;
  let comparing: Position | null = null;
  let path: Position[] = [];
  status[start[0]]![start[1]] = 'open';

  const positionOf = (id: string): Position => {
    const known = positions.get(id);
    if (known !== undefined) return known;
    const [row, column] = id.split(',').map(Number);
    const position: Position = [row!, column!];
    positions.set(id, position);
    return position;
  };
  const costOf = (id: string) => gScore.get(id)!;
  const estimateOf = (position: Position) => heuristic(position, goal, input.heuristic);
  const scoreOf = (id: string) => costOf(id) + estimateOf(positionOf(id));
  const showPosition = ([row, column]: Position) => `(${row}, ${column})`;

  const record = (line: string, narration: string, vars: Record<string, VarValue> = {}) => {
    emit({
      state: {
        grid,
        start,
        goal,
        status: status.map((row) => [...row]),
        labels: labels.map((row) => [...row]),
        comparing,
        path: [...path],
      },
      line,
      narration,
      vars: { expansiones: expansions, aristas: edgeChecks, ...vars },
    });
  };

  record(
    'init',
    `Empezamos en S y calculamos h con la heurística ${HEURISTICS.find((item) => item.id === input.heuristic)!.label}.`,
    { heurística: HEURISTICS.find((item) => item.id === input.heuristic)!.label, abiertos: 1 },
  );

  while (open.size > 0) {
    let currentKey: string | null = null;
    for (const candidate of open) {
      if (
        currentKey === null ||
        scoreOf(candidate) < scoreOf(currentKey) ||
        (scoreOf(candidate) === scoreOf(currentKey) &&
          (estimateOf(positionOf(candidate)) < estimateOf(positionOf(currentKey)) ||
            (estimateOf(positionOf(candidate)) === estimateOf(positionOf(currentKey)) &&
              (positionOf(candidate)[0] < positionOf(currentKey)[0] ||
                (positionOf(candidate)[0] === positionOf(currentKey)[0] &&
                  positionOf(candidate)[1] < positionOf(currentKey)[1])))))
      ) {
        currentKey = candidate;
      }
    }
    if (currentKey === null) throw new Error('La frontera no vacía no contiene ningún nodo.');
    const current = positionOf(currentKey);
    open.delete(currentKey);
    status[current[0]]![current[1]] = 'current';
    expansions += 1;
    const currentG = costOf(currentKey);
    const currentH = estimateOf(current);
    const currentF = Math.round((currentG + currentH) * 10) / 10;
    labels[current[0]]![current[1]] = currentF;

    record(
      'expand',
      `Expandimos ${showPosition(current)}: g = ${currentG} y f = g + h = ${currentF}.`,
      {
        actual: showPosition(current),
        g: currentG,
        h: currentH,
        f: currentF,
      },
    );

    if (currentKey === goalKey) {
      const reversed = [currentKey];
      while (reversed[0] !== startKey) reversed.unshift(parents.get(reversed[0]!)!);
      path = reversed.map(positionOf);
      for (const [row, column] of path) status[row]![column] = null;
      record(
        'goal',
        `Llegamos a G: el camino óptimo tiene ${currentG} pasos y expandimos ${expansions} casillas.`,
        { costo: currentG, expansiones: expansions },
      );
      return { path, cost: currentG, expansions, edgeChecks };
    }

    status[current[0]]![current[1]] = 'closed';
    closed.add(currentKey);
    comparing = null;
    const neighbors: Position[] = [
      [current[0] - 1, current[1]],
      [current[0], current[1] + 1],
      [current[0] + 1, current[1]],
      [current[0], current[1] - 1],
    ];

    for (const neighbor of neighbors) {
      const [row, column] = neighbor;
      if (row < 0 || row >= rows || column < 0 || column >= columns) continue;
      edgeChecks += 1;
      comparing = neighbor;
      const neighborKey = key(neighbor);
      if (grid[row]![column] === '#') {
        record(
          'check',
          `La casilla ${showPosition(neighbor)} es un muro, así que no podemos pasar por ella.`,
          { actual: showPosition(current), vecino: showPosition(neighbor), aristas: edgeChecks },
        );
        continue;
      }

      const tentative = currentG + 1;
      if (tentative < (gScore.get(neighborKey) ?? Infinity)) {
        parents.set(neighborKey, currentKey);
        gScore.set(neighborKey, tentative);
        const neighborF = Math.round((tentative + estimateOf(neighbor)) * 10) / 10;
        labels[row]![column] = neighborF;
        if (closed.has(neighborKey)) {
          closed.delete(neighborKey);
          status[row]![column] = null;
        }
        open.add(neighborKey);
        status[row]![column] = 'open';
        record(
          'update',
          `Llegamos a ${showPosition(neighbor)} con g = ${tentative}; f = g + h = ${neighborF}, así que queda en la frontera.`,
          {
            actual: showPosition(current),
            vecino: showPosition(neighbor),
            g: tentative,
            h: estimateOf(neighbor),
            f: neighborF,
          },
        );
      } else {
        record(
          'check',
          `La ruta a ${showPosition(neighbor)} no mejora la que ya conocíamos, así que la conservamos.`,
          { actual: showPosition(current), vecino: showPosition(neighbor), g: tentative },
        );
      }
    }
    comparing = null;
  }

  record('unreachable', 'La frontera se vació: no existe un camino de S a G.', {
    expansiones: expansions,
    aristas: edgeChecks,
  });
  return { path: null, cost: null, expansions, edgeChecks };
}

export function searchPath(input: AStarInput): AStarResult {
  return runAStar(input, () => {});
}

export function generateSteps(input: AStarInput): readonly Step<AStarState>[] {
  const recorder = new StepRecorder<AStarState>();
  runAStar(input, ({ state, line, narration, vars }) => {
    const expansions = Number(vars['expansiones'] ?? 0);
    const edgeChecks = Number(vars['aristas'] ?? 0);
    recorder.push({
      state,
      line,
      narration,
      vars,
      counters: { expansiones: expansions, aristas: edgeChecks },
      phase: 'búsqueda',
    });
  });
  return recorder.steps;
}
