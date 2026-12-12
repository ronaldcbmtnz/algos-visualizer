import type { ReactNode } from 'react';
import AlgorithmPlayer from '@/components/player/AlgorithmPlayer';
import { generateSteps } from './algorithm';
import HeuristicComparison from './HeuristicComparison';
import { aStarInput } from './input';
import { pseudocode } from './pseudocode';
import Visualizer from './Visualizer';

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
      editor={HeuristicComparison}
    />
  );
}
