import type { ReactNode } from 'react';
import AlgorithmPlayer from '@/components/player/AlgorithmPlayer';
import { generateSteps } from './algorithm';
import { hullInput } from './input';
import PointsEditor from './PointsEditor';
import { pseudocode } from './pseudocode';
import Visualizer from './Visualizer';

/** Isla de la demo: el reproductor con la cadena monótona de Andrew y el editor con clic. */
export default function Demo({ python }: { python?: ReactNode }) {
  return (
    <AlgorithmPlayer
      label="Demo: envolvente convexa (cadena monótona de Andrew)"
      generate={generateSteps}
      input={hullInput}
      pseudocode={pseudocode}
      Visualizer={Visualizer}
      legend={['current', 'comparing', 'frontier', 'visited', 'accepted', 'conflict', 'discarded']}
      python={python}
      editor={PointsEditor}
    />
  );
}
