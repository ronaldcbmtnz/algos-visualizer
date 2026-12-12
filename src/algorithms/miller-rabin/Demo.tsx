import type { ReactNode } from 'react';
import AlgorithmPlayer from '@/components/player/AlgorithmPlayer';
import { generateSteps } from './algorithm';
import { millerRabinInput } from './input';
import { pseudocode } from './pseudocode';
import Visualizer from './Visualizer';

export default function Demo({ python }: { python?: ReactNode }) {
  return (
    <AlgorithmPlayer
      label="Demo: Miller–Rabin y mapa de testigos"
      generate={generateSteps}
      input={millerRabinInput}
      pseudocode={pseudocode}
      Visualizer={Visualizer}
      legend={['current', 'conflict', 'accepted']}
      python={python}
    />
  );
}
