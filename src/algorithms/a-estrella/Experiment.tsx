import ComplexityPlot from '@/components/content/ComplexityPlot';
import type { PlotFamily } from '@/components/content/experiment';
import { searchPath, type AStarInput } from './algorithm';
import { openGrid } from './input';

// Constantes de módulo: ComplexityPlot las usa en useMemo y deben conservar su identidad.
const SIZES = [3, 6, 9, 12, 15, 18, 21, 24];
const ALL_CELLS = { label: 'n², todas', f: (n: number) => n * n };
const FAMILIES: readonly PlotFamily<AStarInput>[] = [
  {
    label: 'Manhattan',
    make: (n) => ({ grid: openGrid(n), heuristic: 'manhattan' }),
    theory: { label: '2n − 1', f: (n) => 2 * n - 1 },
  },
  {
    label: 'Euclídea',
    make: (n) => ({ grid: openGrid(n), heuristic: 'euclidea' }),
    theory: ALL_CELLS,
  },
  {
    label: 'Chebyshev',
    make: (n) => ({ grid: openGrid(n), heuristic: 'chebyshev' }),
    theory: ALL_CELLS,
  },
  {
    label: 'h = 0 (Dijkstra)',
    make: (n) => ({ grid: openGrid(n), heuristic: 'cero' }),
    theory: ALL_CELLS,
  },
];
const SIDE = { symbol: 'n', label: 'n (lado de la rejilla)' };
const measure = (input: AStarInput) => searchPath(input).expansions;

/** Isla del experimento: casillas expandidas en una rejilla abierta de n × n. */
export default function Experiment() {
  return (
    <ComplexityPlot
      title="Casillas expandidas frente al lado n de una rejilla abierta"
      operation="casillas expandidas"
      measure={measure}
      sizes={SIZES}
      families={FAMILIES}
      variable={SIDE}
    />
  );
}
