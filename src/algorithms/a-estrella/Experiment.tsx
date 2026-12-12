import ComplexityPlot from '@/components/content/ComplexityPlot';
import type { PlotFamily } from '@/components/content/experiment';
import { HEURISTICS, searchPath, type AStarInput } from './algorithm';

function openGrid(size: number): string {
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => {
      if (row === 0 && column === 0) return 'S';
      if (row === size - 1 && column === size - 1) return 'G';
      return '.';
    }).join(''),
  ).join('\n');
}

const SIZES = [5, 7, 9, 11, 13, 15, 17, 19, 21];
const FAMILIES: readonly PlotFamily<AStarInput>[] = HEURISTICS.map(({ id, label }) => ({
  label: label,
  make: (n) => ({ grid: openGrid(n), heuristic: id }),
  theory: { label: 'n² (casillas de la rejilla)', f: (n) => n * n },
}));

export default function Experiment() {
  return (
    <ComplexityPlot
      title="Casillas expandidas frente al lado de una rejilla abierta"
      operation="casillas expandidas"
      measure={(input) => searchPath(input).expansions}
      sizes={SIZES}
      families={FAMILIES}
    />
  );
}
