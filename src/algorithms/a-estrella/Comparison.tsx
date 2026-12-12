import Compare, { type CompareSide } from '@/components/content/Compare';
import { generateSteps, type AStarState } from './algorithm';
import { mapInput } from './input';
import { WallEditor } from './MapEditor';
import Visualizer from './Visualizer';

const A_STAR: CompareSide<string, AStarState> = {
  label: 'A* con Manhattan',
  generate: (grid) => generateSteps({ grid, heuristic: 'manhattan' }),
  Visualizer,
};
const DIJKSTRA: CompareSide<string, AStarState> = {
  label: 'Dijkstra (h = 0)',
  generate: (grid) => generateSteps({ grid, heuristic: 'cero' }),
  Visualizer,
};

/** Isla de la comparación: A* frente a la búsqueda sin pistas, en el mismo mapa. */
export default function Comparison() {
  return (
    <Compare
      label="Camino mínimo: A* frente a Dijkstra"
      input={mapInput}
      left={A_STAR}
      right={DIJKSTRA}
      editor={WallEditor}
    />
  );
}
