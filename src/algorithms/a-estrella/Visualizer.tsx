import Figure from '@/components/svg/Figure';
import GridView, { type GridCell } from '@/components/svg/GridView';
import type { Step } from '@/core/steps';
import type { StateName } from '@/lib/palette';
import type { AStarState } from './algorithm';

/** Casilla con sitio para una f como «12,4» a 14 px. */
const CELL_SIZE = 40;
const MARGIN = 12;

function stateOf(s: AStarState, row: number, column: number): StateName | null {
  if (s.path.some(([r, c]) => r === row && c === column)) return 'accepted';
  if (s.comparing?.[0] === row && s.comparing[1] === column) return 'comparing';
  switch (s.status[row]![column]!) {
    case 'open':
      return 'frontier';
    case 'closed':
      return 'visited';
    case 'current':
      return 'current';
    case null:
      return null;
  }
}

/** Dibuja la rejilla: S, G, muros y, en cada casilla descubierta, su f = g + h. */
export default function Visualizer({ step }: { step: Step<AStarState> }) {
  const s = step.state;
  const columns = s.grid[0]!.length;
  const cells: GridCell[][] = s.grid.map((line, row) =>
    [...line].map((cell, column) => ({
      wall: cell === '#',
      state: stateOf(s, row, column),
      label:
        cell === 'S' || cell === 'G'
          ? cell
          : s.labels[row]![column] === null
            ? undefined
            : String(s.labels[row]![column]).replace('.', ','),
    })),
  );
  const count = (status: 'open' | 'closed') =>
    s.status.flat().filter((value) => value === status).length;
  const label =
    `Mapa de ${s.grid.length} × ${columns} casillas con el valor de f en las descubiertas. ` +
    `En la frontera: ${count('open')}; cerradas: ${count('closed')}. ` +
    (s.path.length === 0 ? 'Aún no hay camino.' : `Camino de ${s.path.length - 1} pasos.`);

  return (
    <Figure
      width={columns * CELL_SIZE + 2 * MARGIN}
      height={s.grid.length * CELL_SIZE + 2 * MARGIN}
      label={label}
    >
      <GridView cells={cells} x={MARGIN} y={MARGIN} cellSize={CELL_SIZE} path={s.path} />
    </Figure>
  );
}
