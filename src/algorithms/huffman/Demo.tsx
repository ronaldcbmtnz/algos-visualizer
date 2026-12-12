import type { ReactNode } from 'react';
import AlgorithmPlayer from '@/components/player/AlgorithmPlayer';
import { generateSteps } from './algorithm';
import { huffmanInput } from './input';
import { pseudocode } from './pseudocode';
import Visualizer from './Visualizer';

/** Isla de la demo: el reproductor con Huffman. */
export default function Demo({ python }: { python?: ReactNode }) {
  return (
    <AlgorithmPlayer
      label="Demo: códigos de Huffman"
      generate={generateSteps}
      input={huffmanInput}
      pseudocode={pseudocode}
      Visualizer={Visualizer}
      legend={['frontier', 'current', 'accepted']}
      python={python}
    />
  );
}
