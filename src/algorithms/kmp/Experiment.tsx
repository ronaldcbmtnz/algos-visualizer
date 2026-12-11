import ComplexityPlot from '@/components/content/ComplexityPlot';
import type { PlotFamily } from '@/components/content/experiment';
import { randomInt, type Random } from '@/lib/random';
import { countSearchComparisons, type KmpInput } from './algorithm';

/** Palabra al azar sobre {a, b}. */
function word(n: number, random: Random): string {
  return Array.from({ length: n }, () => (randomInt(random, 0, 1) === 0 ? 'a' : 'b')).join('');
}

// Constantes de módulo: ComplexityPlot las usa en useMemo y deben conservar su identidad.
const SIZES = [50, 100, 200, 400, 800, 1600];
const FAMILIES: readonly PlotFamily<KmpInput>[] = [
  {
    label: 'Peor caso (aⁿ, patrón aaaab)',
    make: (n) => ({ text: 'a'.repeat(n), pattern: 'aaaab' }),
    theory: { label: '2n (cota)', f: (n) => 2 * n },
  },
  {
    label: 'Texto al azar sobre {a, b}, patrón abab',
    make: (n, random) => ({ text: word(n, random), pattern: 'abab' }),
    theory: { label: '2n (cota)', f: (n) => 2 * n },
    trials: 20,
  },
];

/** Isla del experimento: comparaciones de la búsqueda de KMP frente al largo del texto. */
export default function Experiment() {
  return (
    <ComplexityPlot
      title="Comparaciones de la búsqueda frente al largo del texto"
      operation="comparaciones"
      measure={countSearchComparisons}
      sizes={SIZES}
      families={FAMILIES}
    />
  );
}
