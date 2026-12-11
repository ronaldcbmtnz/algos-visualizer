import Compare, { type CompareSide } from '@/components/content/Compare';
import { generateSteps, type KmpInput, type KmpState } from './algorithm';
import { kmpInput } from './input';
import { generateNaiveSteps } from './naive';
import Visualizer from './Visualizer';

const KMP: CompareSide<KmpInput, KmpState> = {
  label: 'KMP (como mucho 2n + 2m comparaciones)',
  generate: generateSteps,
  Visualizer,
};
const INGENUA: CompareSide<KmpInput, KmpState> = {
  label: 'Ingenua: probar cada posición',
  generate: generateNaiveSteps,
  Visualizer,
};

/** Isla de la comparación: KMP frente a la búsqueda ingenua, con la misma entrada. */
export default function Comparison() {
  return (
    <Compare
      label="Búsqueda de patrones: KMP frente a la búsqueda ingenua"
      input={kmpInput}
      left={KMP}
      right={INGENUA}
    />
  );
}
