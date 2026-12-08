import type { ReactNode } from 'react';
import AlgorithmPlayer from '@/components/player/AlgorithmPlayer';
import { generateSteps } from './algorithm';
import { maxInput } from './input';
import { pseudocode } from './pseudocode';
import Visualizer from './Visualizer';

/** Isla de la demo: el reproductor con el algoritmo del máximo. */
export default function Demo({ python }: { python?: ReactNode }) {
  return (
    <AlgorithmPlayer
      label="Demo: máximo de un arreglo"
      generate={generateSteps}
      input={maxInput}
      pseudocode={pseudocode}
      Visualizer={Visualizer}
      legend={['current', 'comparing', 'frontier', 'visited', 'accepted']}
      python={python}
    />
  );
}
