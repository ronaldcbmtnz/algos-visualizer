import ComplexityPlot from '@/components/content/ComplexityPlot';
import type { PlotFamily } from '@/components/content/experiment';
import { randomInt } from '@/lib/random';
import { countComparisons } from './algorithm';

/** La cota de la página: 2n (construir el montículo) + 5(n − 1)⌊log₂ n⌋ (las n − 1 fusiones). */
const BOUND = {
  label: '2n + 5(n − 1)⌊log₂ n⌋ (cota)',
  f: (n: number) => 2 * n + 5 * (n - 1) * Math.floor(Math.log2(n)),
};

// Constantes de módulo: ComplexityPlot las usa en useMemo y deben conservar su identidad.
/** Número de símbolos distintos. */
const SIZES = [16, 32, 64, 128, 256, 512, 1024, 2048];
const FAMILIES: readonly PlotFamily<readonly number[]>[] = [
  {
    label: 'Frecuencias al azar (de 1 a 100)',
    make: (n, random) => Array.from({ length: n }, () => randomInt(random, 1, 100)),
    theory: BOUND,
    trials: 10,
  },
  {
    label: 'Todas iguales',
    make: (n) => Array.from({ length: n }, () => 1),
    theory: BOUND,
  },
  {
    label: 'Ya ordenadas, de menor a mayor',
    make: (n) => Array.from({ length: n }, (_, i) => i + 1),
    theory: BOUND,
  },
];

/** Isla del experimento: comparaciones de la cola de prioridad frente al número de símbolos. */
export default function Experiment() {
  return (
    <ComplexityPlot
      title="Comparaciones de la cola de prioridad frente al número de símbolos distintos"
      operation="comparaciones"
      measure={countComparisons}
      sizes={SIZES}
      families={FAMILIES}
    />
  );
}
