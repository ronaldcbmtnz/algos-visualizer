import { describe, expect, it } from 'vitest';
import { DEFAULT_MAX_STEPS } from '@/core/steps';
import { createRandom, randomInt, type Random } from '@/lib/random';
import { generateSteps, HEURISTICS, searchPath, type AStarInput, type Position } from './algorithm';
import { aStarInput, MAX_SIDE } from './input';
import { pseudocode } from './pseudocode';

function oracle(grid: string): number | null {
  const rows = grid.trim().split(/\r?\n/);
  const start: Position = [0, 0];
  const goal: Position = [
    rows.findIndex((row) => row.includes('G')),
    rows[rows.findIndex((row) => row.includes('G'))]!.indexOf('G'),
  ];
  const queue: { position: Position; distance: number }[] = [{ position: start, distance: 0 }];
  const seen = new Set(['0,0']);
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.position[0] === goal[0] && current.position[1] === goal[1]) {
      return current.distance;
    }
    const neighbors: Position[] = [
      [current.position[0] - 1, current.position[1]],
      [current.position[0], current.position[1] + 1],
      [current.position[0] + 1, current.position[1]],
      [current.position[0], current.position[1] - 1],
    ];
    for (const [row, column] of neighbors) {
      const id = `${row},${column}`;
      if (
        row >= 0 &&
        row < rows.length &&
        column >= 0 &&
        column < rows[0]!.length &&
        rows[row]![column] !== '#' &&
        !seen.has(id)
      ) {
        seen.add(id);
        queue.push({ position: [row, column], distance: current.distance + 1 });
      }
    }
  }
  return null;
}

function randomInput(random: Random): AStarInput {
  return aStarInput.random(randomInt(random, 1, 1_000_000));
}

const random = createRandom(2044);
const INPUTS = [
  aStarInput.initial,
  aStarInput.worstCase!(),
  ...Array.from({ length: 100 }, () => randomInput(random)),
];

describe('A*', () => {
  it('rechaza mapas deformes, sin salida o con símbolos ajenos', () => {
    const invalid = [
      { raw: { grid: '', heuristic: 'manhattan' }, error: /Escribe el mapa/ },
      { raw: { grid: 'S.G.\n...\n....', heuristic: 'manhattan' }, error: /misma longitud/ },
      { raw: { grid: 'S.G\n...\n..?', heuristic: 'manhattan' }, error: /solo admite/ },
      {
        raw: { grid: 'S..\n...\n...', heuristic: 'manhattan' },
        error: /exactamente una S y una G/,
      },
      { raw: { grid: aStarInput.initial.grid, heuristic: 'desconocida' }, error: /heurística/ },
    ];
    for (const { raw, error } of invalid) {
      expect(aStarInput.parse(raw)).toMatchObject({
        ok: false,
        error: expect.stringMatching(error),
      });
    }
  });

  it('coincide con BFS en cien mapas aleatorios y en los casos borde', () => {
    for (const input of INPUTS) {
      const expected = oracle(input.grid);
      for (const { id } of HEURISTICS) {
        expect(searchPath({ ...input, heuristic: id }).cost).toBe(expected);
      }
    }
    expect(searchPath({ grid: 'S#G\n###\n...', heuristic: 'manhattan' }).path).toBeNull();
  });

  it('cada paso conserva el mapa y los contadores; el último da el camino de BFS', () => {
    const ids = new Set(pseudocode.map((line) => line.id));
    for (const input of INPUTS) {
      const steps = generateSteps(input);
      expect(steps.length).toBeLessThanOrEqual(DEFAULT_MAX_STEPS);
      for (const [index, step] of steps.entries()) {
        expect(ids.has(step.line!)).toBe(true);
        expect(step.state.status).toHaveLength(step.state.grid.length);
        expect(step.counters!['expansiones']).toBeGreaterThanOrEqual(
          index === 0 ? 0 : steps[index - 1]!.counters!['expansiones']!,
        );
      }
      const last = steps.at(-1)!;
      expect(last.state.path.length === 0 ? null : last.state.path.length - 1).toBe(
        oracle(input.grid),
      );
      expect(last.counters!['expansiones']).toBe(searchPath(input).expansions);
    }
  });

  it('no supera el tope de pasos en el mapa máximo abierto', () => {
    const steps = generateSteps(aStarInput.worstCase!());
    expect(steps.length).toBeLessThanOrEqual(DEFAULT_MAX_STEPS);
    expect(steps.at(-1)!.state.grid).toHaveLength(MAX_SIDE);
  });
});
