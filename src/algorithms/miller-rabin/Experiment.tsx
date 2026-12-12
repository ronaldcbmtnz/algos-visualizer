import ComplexityPlot from '@/components/content/ComplexityPlot';
import type { PlotFamily } from '@/components/content/experiment';
import { measure, randomPrime, type Measurement } from './measure';

// Constantes de módulo: ComplexityPlot las usa en useMemo y deben conservar su identidad.
const BITS = [6, 8, 10, 12, 14, 16, 18, 20, 22];
const VARIABLE = { symbol: 'b', label: 'b (bits de n)' };
const FAMILIES: readonly PlotFamily<Measurement>[] = [
  {
    label: 'Miller-Rabin, una base',
    make: (bits, random) => ({ n: randomPrime(bits, random), method: 'miller-rabin' }),
    theory: { label: '2b, cota', f: (b) => 2 * b },
    trials: 10,
  },
  {
    label: 'División de prueba',
    make: (bits, random) => ({ n: randomPrime(bits, random), method: 'trial' }),
    theory: { label: '½·√2ᵇ, cota', f: (b) => 2 ** (b / 2) / 2 },
    trials: 10,
  },
];

/** Isla del experimento: operaciones frente a los bits de n, con primos al azar. */
export default function Experiment() {
  return (
    <ComplexityPlot
      title="Operaciones con primos al azar frente al número de bits"
      operation="operaciones"
      measure={measure}
      sizes={BITS}
      families={FAMILIES}
      variable={VARIABLE}
    />
  );
}
