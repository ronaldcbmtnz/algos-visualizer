import Compare, { type CompareSide } from '@/components/content/Compare';
import { generateSteps, type MinimaxInput, type MinimaxState } from './algorithm';
import { minimaxInput } from './input';
import { generateNaiveSteps } from './naive';
import OrderSwitch from './OrderSwitch';
import Visualizer from './Visualizer';

const ALFA_BETA: CompareSide<MinimaxInput, MinimaxState> = {
  label: 'α-β: poda lo que no importa',
  generate: generateSteps,
  Visualizer,
};
const MINIMAX: CompareSide<MinimaxInput, MinimaxState> = {
  label: 'Minimax: mira todas las hojas',
  generate: generateNaiveSteps,
  Visualizer,
};

/**
 * Isla de la comparación: α-β frente a minimax sin poda, con el mismo árbol. Con el interruptor
 * se ve que minimax mira siempre las b^d hojas y α-β, según el orden, de casi todas al mínimo.
 */
export default function Comparison() {
  return (
    <Compare
      label="Minimax sin poda frente a α-β, con el mismo árbol"
      input={minimaxInput}
      left={ALFA_BETA}
      right={MINIMAX}
      editor={OrderSwitch}
    />
  );
}
