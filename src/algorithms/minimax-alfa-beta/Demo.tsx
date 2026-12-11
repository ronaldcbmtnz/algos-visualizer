import type { ReactNode } from 'react';
import AlgorithmPlayer from '@/components/player/AlgorithmPlayer';
import { generateSteps } from './algorithm';
import { minimaxInput } from './input';
import OrderSwitch from './OrderSwitch';
import { pseudocode } from './pseudocode';
import Visualizer from './Visualizer';

/** Isla de la demo: el reproductor con α-β y el interruptor del orden de los hijos. */
export default function Demo({ python }: { python?: ReactNode }) {
  return (
    <AlgorithmPlayer
      label="Demo: minimax con poda α-β"
      generate={generateSteps}
      input={minimaxInput}
      pseudocode={pseudocode}
      Visualizer={Visualizer}
      legend={['current', 'comparing', 'frontier', 'visited', 'accepted', 'discarded']}
      python={python}
      editor={OrderSwitch}
    />
  );
}
