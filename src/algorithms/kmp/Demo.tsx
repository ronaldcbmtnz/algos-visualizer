import type { ReactNode } from 'react';
import AlgorithmPlayer from '@/components/player/AlgorithmPlayer';
import { generateSteps } from './algorithm';
import { kmpInput } from './input';
import { pseudocode } from './pseudocode';
import Visualizer from './Visualizer';

/** Isla de la demo: el reproductor con KMP. */
export default function Demo({ python }: { python?: ReactNode }) {
  return (
    <AlgorithmPlayer
      label="Demo: Knuth-Morris-Pratt"
      generate={generateSteps}
      input={kmpInput}
      pseudocode={pseudocode}
      Visualizer={Visualizer}
      legend={['current', 'comparing', 'frontier', 'visited', 'accepted', 'conflict', 'hint']}
      python={python}
    />
  );
}
