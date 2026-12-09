import Compare, { type CompareSide } from '@/components/content/Compare';
import { generateSteps, type MaxState } from './algorithm';
import { maxInput } from './input';
import { generateNaiveSteps } from './naive';
import Visualizer from './Visualizer';

const RECORRIDO: CompareSide<readonly number[], MaxState> = {
  label: 'Recorrido (n − 1 comparaciones)',
  generate: generateSteps,
  Visualizer,
};
const INGENUO: CompareSide<readonly number[], MaxState> = {
  label: 'Ingenuo: probar cada candidato',
  generate: generateNaiveSteps,
  Visualizer,
};

/** Isla de la comparación de la demo: el recorrido frente a la solución ingenua. */
export default function Comparison() {
  return (
    <Compare
      label="Máximo: recorrido frente a solución ingenua"
      input={maxInput}
      left={RECORRIDO}
      right={INGENUO}
    />
  );
}
