import Compare, { type CompareSide } from '@/components/content/Compare';
import { generateJarvisSteps, generateSteps, type HullState, type Point } from './algorithm';
import { hullInput } from './input';
import PointsEditor from './PointsEditor';
import Visualizer from './Visualizer';

const ANDREW: CompareSide<readonly Point[], HullState> = {
  label: 'Andrew: Θ(n log n)',
  generate: generateSteps,
  Visualizer,
};
const JARVIS: CompareSide<readonly Point[], HullState> = {
  label: 'Jarvis: Θ(n·h)',
  generate: generateJarvisSteps,
  Visualizer,
};

/** Isla de la comparación: Andrew frente a Jarvis («envolver el regalo») con los mismos puntos. */
export default function Comparison() {
  return (
    <Compare
      label="Envolvente convexa: Andrew frente a Jarvis"
      input={hullInput}
      left={ANDREW}
      right={JARVIS}
      editor={PointsEditor}
    />
  );
}
