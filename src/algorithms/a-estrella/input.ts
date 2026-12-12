import type { InputSpec } from '@/core/input';
import { createRandom, randomInt } from '@/lib/random';
import type { AStarInput, HeuristicName, Position } from './algorithm';

export const MIN_SIDE = 3;
export const MAX_SIDE = 11;
const INITIAL_GRID = [
  'S....#.....',
  '.##..#..#..',
  '...#.#..#..',
  '.#...#.....',
  '.#.####.##.',
  '.#.........',
  '.######.#..',
  '........#..',
  '.####...#..',
  '......#....',
  '..........G',
].join('\n');

type Check<T> = { ok: true; value: T } | { ok: false; field: string; error: string };

function parseHeuristic(raw: string | undefined): Check<HeuristicName> {
  const value = (raw ?? '').trim().toLowerCase();
  if (value === 'cero' || value === 'manhattan' || value === 'euclidea' || value === 'chebyshev') {
    return { ok: true, value };
  }
  return {
    ok: false,
    field: 'heuristic',
    error: 'Elige una heurística: h=0, Manhattan, euclídea o Chebyshev.',
  };
}

function parseGrid(raw: string | undefined): Check<string> {
  const grid = (raw ?? '').trim();
  if (grid === '') {
    return { ok: false, field: 'grid', error: 'Escribe el mapa; usa S, G, . y #.' };
  }
  const rows = grid.split(/\r?\n/);
  if (
    rows.length < MIN_SIDE ||
    rows.length > MAX_SIDE ||
    rows.some((row) => row.length < MIN_SIDE || row.length > MAX_SIDE)
  ) {
    return {
      ok: false,
      field: 'grid',
      error: `El mapa debe tener de ${MIN_SIDE} a ${MAX_SIDE} filas y columnas.`,
    };
  }
  if (rows.some((row) => row.length !== rows[0]!.length)) {
    return { ok: false, field: 'grid', error: 'Todas las filas deben tener la misma longitud.' };
  }
  if (rows.some((row) => /[^.#SG]/.test(row))) {
    return {
      ok: false,
      field: 'grid',
      error: 'El mapa solo admite S (inicio), G (meta), . (libre) y # (muro).',
    };
  }
  if (rows.join('').split('S').length !== 2 || rows.join('').split('G').length !== 2) {
    return { ok: false, field: 'grid', error: 'El mapa debe tener exactamente una S y una G.' };
  }
  return { ok: true, value: grid };
}

function pathCells(size: number): Set<string> {
  const path = new Set<string>();
  for (let column = 0; column < size; column++) path.add(`0,${column}`);
  for (let row = 0; row < size; row++) path.add(`${row},${size - 1}`);
  return path;
}

function hasRoute(rows: readonly string[]): boolean {
  const start: Position = [0, 0];
  const queue: Position[] = [start];
  const seen = new Set(['0,0']);
  while (queue.length > 0) {
    const [row, column] = queue.shift()!;
    if (rows[row]![column] === 'G') return true;
    const neighbors: Position[] = [
      [row - 1, column],
      [row + 1, column],
      [row, column - 1],
      [row, column + 1],
    ];
    for (const [r, c] of neighbors) {
      const id = `${r},${c}`;
      if (
        r >= 0 &&
        r < rows.length &&
        c >= 0 &&
        c < rows[0]!.length &&
        rows[r]![c] !== '#' &&
        !seen.has(id)
      ) {
        queue.push([r, c]);
        seen.add(id);
      }
    }
  }
  return false;
}

function randomGrid(seed: number): string {
  const random = createRandom(seed);
  const size = randomInt(random, 5, 9);
  const guaranteed = pathCells(size);
  const rows = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => {
      if (row === 0 && column === 0) return 'S';
      if (row === size - 1 && column === size - 1) return 'G';
      if (guaranteed.has(`${row},${column}`)) return '.';
      return randomInt(random, 0, 4) === 0 ? '#' : '.';
    }).join(''),
  );
  if (!hasRoute(rows)) throw new Error('El camino reservado del mapa aleatorio no es válido.');
  return rows.join('\n');
}

export const aStarInput: InputSpec<AStarInput> = {
  fields: [
    {
      id: 'grid',
      label: 'Mapa',
      multiline: true,
      hint: 'Una fila por línea: S inicio, G meta, . libre y # muro.',
    },
    {
      id: 'heuristic',
      label: 'Heurística',
      hint: 'h=0, manhattan, euclidea o chebyshev; también puedes elegirla con los botones.',
    },
  ],
  initial: { grid: INITIAL_GRID, heuristic: 'manhattan' },
  limits: `De ${MIN_SIDE} × ${MIN_SIDE} a ${MAX_SIDE} × ${MAX_SIDE}; movimientos ortogonales de costo 1.`,
  parse(raw) {
    const grid = parseGrid(raw['grid']);
    if (!grid.ok) return grid;
    const heuristic = parseHeuristic(raw['heuristic']);
    if (!heuristic.ok) return heuristic;
    return { ok: true, value: { grid: grid.value, heuristic: heuristic.value } };
  },
  format: ({ grid, heuristic }) => ({ grid, heuristic }),
  random(seed = 1) {
    return { grid: randomGrid(seed), heuristic: 'manhattan' };
  },
  worstCase: () => ({
    grid: Array.from({ length: MAX_SIDE }, (_, row) =>
      Array.from({ length: MAX_SIDE }, (_, column) => {
        if (row === 0 && column === 0) return 'S';
        if (row === MAX_SIDE - 1 && column === MAX_SIDE - 1) return 'G';
        return '.';
      }).join(''),
    ).join('\n'),
    heuristic: 'cero',
  }),
};
