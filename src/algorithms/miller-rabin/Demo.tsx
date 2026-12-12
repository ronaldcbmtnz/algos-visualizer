import type { ReactNode } from 'react';
import AlgorithmPlayer from '@/components/player/AlgorithmPlayer';
import { generateSteps } from './algorithm';
import { millerRabinInput } from './input';
import { pseudocode } from './pseudocode';
import Visualizer from './Visualizer';

/** Isla de la demo: el reproductor con Miller-Rabin. */
export default function Demo({ python }: { python?: ReactNode }) {
  return (
    <AlgorithmPlayer
      label="Demo: Miller-Rabin"
      generate={generateSteps}
      input={millerRabinInput}
      pseudocode={pseudocode}
      Visualizer={Visualizer}
      legend={['current', 'visited', 'accepted', 'conflict']}
      python={python}
    />
  );
}
