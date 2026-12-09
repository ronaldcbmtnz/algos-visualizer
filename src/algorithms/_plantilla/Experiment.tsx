import ComplexityPlot from '@/components/content/ComplexityPlot';
import type { PlotFamily } from '@/components/content/experiment';
import { randomInt, type Random } from '@/lib/random';
import { countUpdates } from './naive';

/** Permutación aleatoria de 1..n (Fisher-Yates). */
function permutation(n: number, random: Random): number[] {
  const values = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) {
    const j = randomInt(random, 0, i);
    [values[i], values[j]] = [values[j]!, values[i]!];
  }
  return values;
}

/** Número armónico Hₙ = 1 + 1/2 + … + 1/n. */
function harmonic(n: number): number {
  let sum = 0;
  for (let k = 1; k <= n; k++) sum += 1 / k;
  return sum;
}

// Constantes de módulo: ComplexityPlot las usa en useMemo y deben conservar su identidad.
const SIZES = [10, 25, 50, 100, 200, 400];
const FAMILIES: readonly PlotFamily<readonly number[]>[] = [
  {
    label: 'Aleatoria',
    make: permutation,
    theory: { label: 'Hₙ − 1', f: (n) => harmonic(n) - 1 },
    trials: 20,
  },
  {
    label: 'Peor caso (creciente)',
    make: (n) => Array.from({ length: n }, (_, i) => i + 1),
    theory: { label: 'n − 1', f: (n) => n - 1 },
  },
];

/** Isla del experimento de la demo: cuántas veces cambia m frente a n. */
export default function Experiment() {
  return (
    <ComplexityPlot
      title="Cuántas veces cambia m frente al tamaño del arreglo"
      operation="cambios de m"
      measure={countUpdates}
      sizes={SIZES}
      families={FAMILIES}
    />
  );
}
