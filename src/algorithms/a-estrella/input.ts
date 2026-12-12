import type { InputSpec, ParseResult } from '@/core/input';
import { createRandom, randomInt } from '@/lib/random';
import { heuristicLabel, searchPath, type AStarInput, type HeuristicName } from './algorithm';

export const MIN_SIDE = 3;
export const MAX_SIDE = 11;

/** El ejemplo de «Intuición con un ejemplo»: un muro justo entre S y G. */
export const INITIAL_GRID = ['.......', '...#...', '.S.#.G.', '...#...', '.......'].join('\n');

type Check<T> = { ok: true; value: T } | { ok: false; field: string; error: string };

/** Nombres admitidos, ya sin tildes, espacios ni mayúsculas. */
const HEURISTIC_NAMES: Readonly<Record<string, HeuristicName>> = {
  'h=0': 'cero',
  '0': 'cero',
  cero: 'cero',
  dijkstra: 'cero',
  manhattan: 'manhattan',
  euclidea: 'euclidea',
  chebyshev: 'chebyshev',
};

function parseHeuristic(raw: string | undefined): Check<HeuristicName> {
  const name = (raw ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f\s]/g, '')
    .toLowerCase();
  const value = Object.hasOwn(HEURISTIC_NAMES, name) ? HEURISTIC_NAMES[name] : undefined;
  if (value !== undefined) return { ok: true, value };
  return {
    ok: false,
    field: 'heuristic',
    error: 'Elige una heurística: h = 0, Manhattan, Euclídea o Chebyshev.',
  };
}

export function parseGrid(raw: string | undefined): Check<string> {
  const fail = (error: string) => ({ ok: false as const, field: 'grid', error });
  const rows = (raw ?? '')
    .trim()
    .toUpperCase()
    .split(/\r?\n/)
    .map((row) => row.trim());
  if (rows.join('') === '') return fail('Escribe el mapa con S, G, . y #.');
  const bad = [...rows.join('')].find((cell) => !'.#SG'.includes(cell));
  if (bad !== undefined) {
    return fail(
      `«${bad}» no vale: el mapa solo admite S (inicio), G (meta), . (libre) y # (muro).`,
    );
  }
  if (rows.some((row) => row.length !== rows[0]!.length)) {
    return fail('Todas las filas deben tener la misma longitud.');
  }
  const sides = [rows.length, rows[0]!.length];
  if (sides.some((side) => side < MIN_SIDE || side > MAX_SIDE)) {
    return fail(
      `El mapa debe tener de ${MIN_SIDE} a ${MAX_SIDE} filas y columnas; tiene ${sides.join(' × ')}.`,
    );
  }
  const count = (symbol: string) => rows.join('').split(symbol).length - 1;
  if (count('S') !== 1 || count('G') !== 1) {
    return fail('El mapa debe tener exactamente una S y una G.');
  }
  return { ok: true, value: rows.join('\n') };
}

/** Mapa al azar con S y G en cualquier sitio, muros repartidos y al menos un camino. */
export function randomGrid(seed: number): string {
  const random = createRandom(seed);
  for (;;) {
    const rows = randomInt(random, 5, 8);
    const columns = randomInt(random, 6, 10);
    const cells: string[] = Array.from({ length: rows * columns }, () =>
      randomInt(random, 0, 99) < 28 ? '#' : '.',
    );
    const start = randomInt(random, 0, cells.length - 1);
    const goal = randomInt(random, 0, cells.length - 1);
    const distance =
      Math.abs(Math.floor(start / columns) - Math.floor(goal / columns)) +
      Math.abs((start % columns) - (goal % columns));
    if (distance < 5) continue;
    cells[start] = 'S';
    cells[goal] = 'G';
    const grid = Array.from({ length: rows }, (_, row) =>
      cells.slice(row * columns, (row + 1) * columns).join(''),
    ).join('\n');
    if (searchPath({ grid, heuristic: 'manhattan' }).path !== null) return grid;
  }
}

/** Rejilla abierta de `size` × `size`, con S y G en esquinas opuestas. */
export function openGrid(size: number): string {
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) =>
      row + column === 0 ? 'S' : row + column === 2 * size - 2 ? 'G' : '.',
    ).join(''),
  ).join('\n');
}

const GRID_FIELD = {
  id: 'grid',
  label: 'Mapa',
  multiline: true,
  hint: 'Una fila por línea: S inicio, G meta, . libre y # muro.',
};
const LIMITS = `De ${MIN_SIDE} × ${MIN_SIDE} a ${MAX_SIDE} × ${MAX_SIDE} casillas; se mueve en horizontal y en vertical.`;

/** Entrada de la demo: el mapa y la heurística. */
export const aStarInput: InputSpec<AStarInput> = {
  fields: [
    GRID_FIELD,
    {
      id: 'heuristic',
      label: 'Heurística',
      hint: 'h = 0, Manhattan, Euclídea o Chebyshev; también con los botones de abajo.',
    },
  ],
  initial: { grid: INITIAL_GRID, heuristic: 'manhattan' },
  limits: LIMITS,
  parse(raw): ParseResult<AStarInput> {
    const grid = parseGrid(raw['grid']);
    if (!grid.ok) return grid;
    const heuristic = parseHeuristic(raw['heuristic']);
    if (!heuristic.ok) return heuristic;
    return { ok: true, value: { grid: grid.value, heuristic: heuristic.value } };
  },
  format: ({ grid, heuristic }) => ({ grid, heuristic: heuristicLabel(heuristic) }),
  random: (seed = 1) => ({ grid: randomGrid(seed), heuristic: 'manhattan' }),
  // Sin muros y con h = 0 se expanden todas las casillas antes de llegar a la esquina opuesta.
  worstCase: () => ({ grid: openGrid(MAX_SIDE), heuristic: 'cero' }),
};

/** Entrada de la comparación: solo el mapa, porque cada lado trae su heurística. */
export const mapInput: InputSpec<string> = {
  fields: [GRID_FIELD],
  initial: INITIAL_GRID,
  limits: LIMITS,
  parse: (raw) => parseGrid(raw['grid']),
  format: (grid) => ({ grid }),
  random: (seed = 1) => randomGrid(seed),
  worstCase: () => openGrid(MAX_SIDE),
};
