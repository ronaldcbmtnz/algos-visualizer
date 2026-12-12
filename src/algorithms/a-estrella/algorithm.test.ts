import { describe, expect, it } from 'vitest';
import { DEFAULT_MAX_STEPS } from '@/core/steps';
import { createRandom, randomInt } from '@/lib/random';
import {
  endpoints,
  generateSteps,
  gridRows,
  heuristic,
  HEURISTICS,
  neighborsOf,
  searchPath,
  type Position,
} from './algorithm';
import { aStarInput, INITIAL_GRID, mapInput, MAX_SIDE, openGrid, randomGrid } from './input';
import { toggleWall } from './MapEditor';
import { pseudocode } from './pseudocode';

/** Oráculo: distancias por BFS desde una casilla; `null` en muros y casillas inalcanzables. */
function bfs(rows: readonly string[], from: Position): (number | null)[][] {
  const distance: (number | null)[][] = rows.map((row) => [...row].map(() => null));
  distance[from[0]]![from[1]] = 0;
  const queue: Position[] = [from];
  for (const u of queue) {
    for (const v of neighborsOf(u, rows)) {
      if (rows[v[0]]![v[1]] === '#' || distance[v[0]]![v[1]] !== null) continue;
      distance[v[0]]![v[1]] = distance[u[0]]![u[1]]! + 1;
      queue.push(v);
    }
  }
  return distance;
}

/** Mapa al azar sin garantía de camino, para probar también los que no tienen solución. */
function anyGrid(seed: number): string {
  const random = createRandom(seed);
  const columns = randomInt(random, 3, MAX_SIDE);
  const cells: string[] = Array.from({ length: randomInt(random, 3, MAX_SIDE) * columns }, () =>
    randomInt(random, 0, 99) < 35 ? '#' : '.',
  );
  const start = randomInt(random, 0, cells.length - 1);
  cells[start] = 'S';
  cells[(start + randomInt(random, 1, cells.length - 1)) % cells.length] = 'G';
  return (cells.join('').match(new RegExp(`.{${columns}}`, 'g')) ?? []).join('\n');
}

const SERPENTINE = ['S....', '####.', '.....', '.####', '....G'].join('\n');
const EDGE_CASES = [
  INITIAL_GRID,
  openGrid(MAX_SIDE),
  SERPENTINE,
  'SG.\n...\n...',
  'S#G\n###\n...',
  'S#.\n##.\n..G',
];
const GRIDS = [
  ...EDGE_CASES,
  ...Array.from({ length: 100 }, (_, seed) => anyGrid(seed + 1)),
  ...Array.from({ length: 50 }, (_, seed) => randomGrid(seed + 1)),
];

describe('searchPath', () => {
  it('con las cuatro heurísticas coincide con BFS, haya camino o no', () => {
    const solvable = GRIDS.filter((grid) => searchPath({ grid, heuristic: 'cero' }).path !== null);
    expect(solvable.length).toBeGreaterThan(60);
    expect(GRIDS.length - solvable.length).toBeGreaterThan(20);
    for (const grid of GRIDS) {
      const rows = gridRows(grid);
      const { start, goal } = endpoints(rows);
      const expected = bfs(rows, start)[goal[0]]![goal[1]];
      for (const { id } of HEURISTICS) {
        expect(searchPath({ grid, heuristic: id }).cost).toBe(expected);
      }
    }
  });

  it('el camino va de S a G por casillas libres vecinas y mide lo que dice', () => {
    for (const grid of GRIDS) {
      const rows = gridRows(grid);
      const { start, goal } = endpoints(rows);
      for (const { id } of HEURISTICS) {
        const { path, cost } = searchPath({ grid, heuristic: id });
        if (path === null) continue;
        expect(path[0]).toEqual(start);
        expect(path.at(-1)).toEqual(goal);
        expect(path).toHaveLength(cost! + 1);
        path.forEach(([r, c], i) => {
          expect(rows[r]![c]).not.toBe('#');
          if (i > 0) expect(heuristic(path[i - 1]!, [r, c], 'manhattan')).toBe(1);
        });
      }
    }
  });

  it('solo expande casillas con g* + h ≤ C*, y todas las que cumplen g* + h < C*', () => {
    for (const grid of GRIDS) {
      const rows = gridRows(grid);
      const { start, goal } = endpoints(rows);
      const fromStart = bfs(rows, start);
      for (const { id } of HEURISTICS) {
        const { cost, expanded } = searchPath({ grid, heuristic: id });
        if (cost === null) continue;
        const keys = new Set(expanded.map(String));
        expect(keys.size).toBe(expanded.length); // ninguna se expande dos veces
        fromStart.forEach((row, r) =>
          row.forEach((g, c) => {
            if (g === null) return;
            const f = g + heuristic([r, c], goal, id);
            if (f < cost - 1e-9) expect(keys.has(String([r, c]))).toBe(true);
            if (f > cost + 1e-9) expect(keys.has(String([r, c]))).toBe(false);
          }),
        );
      }
    }
  });

  it('en la rejilla abierta: 2n − 1 casillas con Manhattan y n² con h = 0', () => {
    for (const n of [3, 5, 11, 20]) {
      const grid = openGrid(n);
      expect(searchPath({ grid, heuristic: 'manhattan' }).expansions).toBe(2 * n - 1);
      expect(searchPath({ grid, heuristic: 'cero' }).expansions).toBe(n * n);
      expect(searchPath({ grid, heuristic: 'euclidea' }).expansions).toBe((n - 1) ** 2 + 2);
      expect(searchPath({ grid, heuristic: 'chebyshev' }).expansions).toBe((n - 1) ** 2 + 2);
    }
  });
});

describe('heurísticas', () => {
  it('son consistentes y admisibles en esta rejilla', () => {
    for (const grid of GRIDS) {
      const rows = gridRows(grid);
      const { goal } = endpoints(rows);
      const toGoal = bfs(rows, goal);
      for (const { id } of HEURISTICS) {
        expect(heuristic(goal, goal, id)).toBe(0);
        toGoal.forEach((row, r) =>
          row.forEach((distance, c) => {
            const h = heuristic([r, c], goal, id);
            if (distance !== null) expect(h).toBeLessThanOrEqual(distance + 1e-9);
            for (const v of neighborsOf([r, c], rows)) {
              expect(h).toBeLessThanOrEqual(1 + heuristic(v, goal, id) + 1e-9);
            }
          }),
        );
      }
    }
  });
});

describe('generateSteps', () => {
  it('el último paso coincide con la implementación', () => {
    for (const grid of GRIDS) {
      for (const { id } of HEURISTICS) {
        const result = searchPath({ grid, heuristic: id });
        const last = generateSteps({ grid, heuristic: id }).at(-1)!;
        expect(last.state.path).toEqual(result.path ?? []);
        expect(last.line).toBe(result.path === null ? 'fail' : 'goal');
        expect(last.phase).toBe(result.path === null ? 'sin camino' : 'camino');
        expect(last.counters).toEqual({
          'casillas expandidas': result.expansions,
          'vecinas examinadas': result.edgeChecks,
        });
      }
    }
  });

  it('invariante: la f que sale nunca baja y toda casilla sale con su g mínima', () => {
    for (const grid of GRIDS) {
      const rows = gridRows(grid);
      const { start, goal } = endpoints(rows);
      const best = bfs(rows, start);
      for (const { id } of HEURISTICS) {
        let previous = -Infinity;
        for (const step of generateSteps({ grid, heuristic: id })) {
          if (step.line !== 'expand') continue;
          const [r, c] = String(step.vars!['u']).match(/\d+/g)!.map(Number) as [number, number];
          const g = Number(step.vars!['g']);
          expect(g).toBe(best[r]![c]);
          const f = g + heuristic([r, c], goal, id);
          expect(f).toBeGreaterThanOrEqual(previous - 1e-9);
          previous = f;
        }
      }
    }
  });

  it('cada paso cita una línea del pseudocódigo y, al mirar vecinas, se ve la casilla actual', () => {
    const ids = new Set(pseudocode.map((line) => line.id));
    for (const grid of EDGE_CASES) {
      for (const step of generateSteps({ grid, heuristic: 'manhattan' })) {
        expect(ids.has(step.line!)).toBe(true);
        if (step.state.comparing !== null) {
          expect(step.state.status.flat().filter((s) => s === 'current')).toHaveLength(1);
        }
      }
    }
  });

  it('el mapa más grande no supera el tope de pasos (RNF-2)', () => {
    for (const grid of [aStarInput.worstCase!().grid, ...GRIDS]) {
      for (const { id } of HEURISTICS) {
        expect(generateSteps({ grid, heuristic: id }).length).toBeLessThanOrEqual(
          DEFAULT_MAX_STEPS,
        );
      }
    }
  });

  it('el ejemplo de la página: camino de 8 pasos con 13, 21, 21 y 30 casillas', () => {
    const expansions = (id: 'manhattan' | 'euclidea' | 'chebyshev' | 'cero') =>
      searchPath({ grid: INITIAL_GRID, heuristic: id }).expansions;
    expect(searchPath(aStarInput.initial).cost).toBe(8);
    expect([
      expansions('manhattan'),
      expansions('euclidea'),
      expansions('chebyshev'),
      expansions('cero'),
    ]).toEqual([13, 21, 21, 30]);
  });
});

describe('aStarInput', () => {
  it.each(['h = 0', 'h=0', 'cero', 'Dijkstra', 'MANHATTAN', 'Euclídea', 'euclidea', 'Chebyshev'])(
    'acepta la heurística escrita como «%s»',
    (name) => {
      expect(aStarInput.parse({ grid: INITIAL_GRID, heuristic: name }).ok).toBe(true);
    },
  );

  it.each([
    [{ grid: '', heuristic: 'manhattan' }, 'grid', 'Escribe el mapa'],
    [{ grid: 'S.G.\n...\n....', heuristic: 'manhattan' }, 'grid', 'misma longitud'],
    [{ grid: 'S.G\n...\n..?', heuristic: 'manhattan' }, 'grid', '«?» no vale'],
    [{ grid: 'S..\n...\n...', heuristic: 'manhattan' }, 'grid', 'exactamente una S y una G'],
    [{ grid: 'S.G\n...', heuristic: 'manhattan' }, 'grid', 'tiene 2 × 3'],
    [{ grid: openGrid(MAX_SIDE + 1), heuristic: 'manhattan' }, 'grid', `a ${MAX_SIDE} filas`],
    [{ grid: INITIAL_GRID, heuristic: 'constructor' }, 'heuristic', 'Elige una heurística'],
  ])('rechaza la entrada %# explicando el motivo junto a su campo', (raw, field, message) => {
    const result = aStarInput.parse(raw);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.field).toBe(field);
      expect(result.error).toContain(message);
    }
  });

  it('format y parse son inversos, en la demo y en la comparación', () => {
    for (let seed = 1; seed <= 50; seed++) {
      for (const { id } of HEURISTICS) {
        const value = { grid: randomGrid(seed), heuristic: id };
        expect(aStarInput.parse(aStarInput.format(value))).toEqual({ ok: true, value });
      }
      const grid = mapInput.random(seed);
      expect(mapInput.parse(mapInput.format(grid))).toEqual({ ok: true, value: grid });
    }
  });

  it('el mapa aleatorio se repite con la misma semilla y siempre tiene camino', () => {
    expect(aStarInput.random(7)).toEqual(aStarInput.random(7));
    for (let seed = 1; seed <= 50; seed++) {
      expect(searchPath(aStarInput.random(seed)).path).not.toBeNull();
    }
  });

  it('el ejemplo inicial y el peor caso son entradas válidas', () => {
    for (const value of [aStarInput.initial, aStarInput.worstCase!()]) {
      expect(aStarInput.parse(aStarInput.format(value)).ok).toBe(true);
    }
  });
});

describe('toggleWall', () => {
  it('pone y quita un muro, y no toca S ni G', () => {
    const once = toggleWall(INITIAL_GRID, 0, 0)!;
    expect(gridRows(once)[0]).toBe('#......');
    expect(toggleWall(once, 0, 0)).toBe(INITIAL_GRID);
    expect(toggleWall(INITIAL_GRID, 2, 1)).toBeNull();
    expect(toggleWall(INITIAL_GRID, 2, 5)).toBeNull();
  });
});
