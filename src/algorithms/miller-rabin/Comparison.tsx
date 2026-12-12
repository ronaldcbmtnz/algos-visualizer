import Compare, { type CompareSide } from '@/components/content/Compare';
import { generateSteps, type MillerRabinState } from './algorithm';
import { numberInput } from './input';
import { generateTrialSteps, type TrialState } from './naive';
import TrialVisualizer from './TrialVisualizer';
import Visualizer from './Visualizer';

const MILLER_RABIN: CompareSide<number, MillerRabinState> = {
  label: 'Miller-Rabin, solo con la base 2',
  // Con n ≤ 3 o par no se usa ninguna base.
  generate: (n) => generateSteps({ n, bases: n <= 3 || n % 2 === 0 ? [] : [2] }),
  Visualizer,
};
const TRIAL: CompareSide<number, TrialState> = {
  label: 'División de prueba',
  generate: generateTrialSteps,
  Visualizer: TrialVisualizer,
};

/** Isla de la comparación: una base de Miller-Rabin frente a la división de prueba. */
export default function Comparison() {
  return (
    <Compare
      label="Primalidad: Miller-Rabin frente a la división de prueba"
      input={numberInput}
      left={MILLER_RABIN}
      right={TRIAL}
    />
  );
}
