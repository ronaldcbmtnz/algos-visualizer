import Figure from '@/components/svg/Figure';
import GridView, { type GridCell } from '@/components/svg/GridView';
import type { Step } from '@/core/steps';
import type { StateName } from '@/lib/palette';
import type { AStarState } from './algorithm';

const CELL_SIZE = 32;

function markStatus(status: AStarState['status'][number][number]): StateName | null {
  if (status === 'open') return 'frontier';
  if (status === 'closed') return 'visited';
  return status;
}

function describe(state: AStarState): string {
  const open = state.status.flat().filter((status) => status === 'open').length;
  const closed = state.status.flat().filter((status) => status === 'closed').length;
  const path =
    state.path.length === 0
      ? 'Todavía no hay camino confirmado.'
      : `Camino de ${state.path.length - 1} pasos.`;
  return `Mapa de ${state.grid.length} filas. Casillas en frontera: ${open}; cerradas: ${closed}. ${path}`;
}

export default function Visualizer({ step }: { step: Step<AStarState> }) {
  const state = step.state;
  const cells: GridCell[][] = state.grid.map((row, r) =>
    [...row].map((cell, c) => ({
      wall: cell === '#',
      state:
        state.comparing?.[0] === r && state.comparing[1] === c
          ? 'comparing'
          : markStatus(state.status[r]![c]!),
      label: cell === 'S' || cell === 'G' ? cell : (state.labels[r]![c] ?? undefined),
    })),
  );
  const width = state.grid[0]!.length * CELL_SIZE + 32;
  const height = state.grid.length * CELL_SIZE + 32;

  return (
    <Figure width={width} height={height} label={describe(state)}>
      <GridView cells={cells} x={16} y={16} cellSize={CELL_SIZE} path={state.path} />
    </Figure>
  );
}
