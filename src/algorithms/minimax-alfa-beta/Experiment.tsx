import ComplexityPlot from '@/components/content/ComplexityPlot';
import type { PlotFamily } from '@/components/content/experiment';
import { randomInt, type Random } from '@/lib/random';
import { countLeaves, criticalLeaves, reorder, type MinimaxInput } from './algorithm';

/** Árbol binario con n hojas (n = 2^d) y valores distintos: una permutación de 1…n al azar. */
function binaryTree(n: number, random: Random): MinimaxInput {
  const leaves = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) {
    const j = randomInt(random, 0, i);
    [leaves[i], leaves[j]] = [leaves[j]!, leaves[i]!];
  }
  return { branching: 2, leaves };
}

/** Las b^d hojas que mira minimax sin poda: la referencia de arriba. */
const NO_PRUNING = { label: 'N (minimax sin poda)', f: (n: number) => n };

// Constantes de módulo: ComplexityPlot las usa en useMemo y deben conservar su identidad.
/** Número de hojas N = 2^d, con d de 4 a 12. */
const SIZES = [16, 32, 64, 128, 256, 512, 1024, 2048, 4096];
const FAMILIES: readonly PlotFamily<MinimaxInput>[] = [
  {
    label: 'Mejor orden: cada jugador mira primero su mejor jugada',
    make: (n, random) => reorder(binaryTree(n, random), 'best'),
    theory: {
      label: '2^⌈d/2⌉ + 2^⌊d/2⌋ − 1, de Knuth y Moore',
      f: (n) => criticalLeaves(2, Math.round(Math.log2(n))),
    },
  },
  {
    label: 'Orden al azar (hojas distintas)',
    make: (n, random) => binaryTree(n, random),
    theory: NO_PRUNING,
    trials: 20,
  },
  {
    label: 'Peor orden: cada jugador mira primero su peor jugada',
    make: (n, random) => reorder(binaryTree(n, random), 'worst'),
    theory: NO_PRUNING,
    trials: 5,
  },
];

/** Isla del experimento: hojas que mira α-β frente al número de hojas del árbol. */
export default function Experiment() {
  return (
    <ComplexityPlot
      title="Hojas evaluadas por α-β frente al número de hojas del árbol"
      operation="hojas evaluadas"
      measure={countLeaves}
      sizes={SIZES}
      families={FAMILIES}
    />
  );
}
