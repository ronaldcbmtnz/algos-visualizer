import type { ReactNode } from 'react';
import AlgorithmPlayer from '@/components/player/AlgorithmPlayer';
import { generateSteps } from './algorithm';
import { aStarInput } from './input';
import MapEditor from './MapEditor';
import { pseudocode } from './pseudocode';
import Visualizer from './Visualizer';

/** Isla de la demo: el reproductor con A*, el editor de muros y las cuatro heurísticas. */
export default function Demo({ python }: { python?: ReactNode }) {
  return (
    <AlgorithmPlayer
      label="Demo: A* en una rejilla"
      generate={generateSteps}
      input={aStarInput}
      pseudocode={pseudocode}
      Visualizer={Visualizer}
      legend={['current', 'comparing', 'frontier', 'visited', 'accepted']}
      python={python}
      editor={MapEditor}
    />
  );
}
