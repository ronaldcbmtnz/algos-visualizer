import ComplexityPlot from '@/components/content/ComplexityPlot';
import type { PlotFamily } from '@/components/content/experiment';
import { randomInt, type Random } from '@/lib/random';
import { countOperations, type Point } from './algorithm';

/** n puntos al azar en un cuadrado grande (casi nunca se repiten). */
function square(n: number, random: Random): Point[] {
  return Array.from({ length: n }, () => ({
    x: Math.floor(random() * 1_000_000),
    y: Math.floor(random() * 1_000_000),
  }));
}

/**
 * n puntos sobre una circunferencia: todos están en la envolvente. Se barajan, porque en orden
 * angular el ordenamiento aprovecharía los tramos ya ordenados y mediría menos de la cuenta.
 */
function circle(n: number, random: Random): Point[] {
  const turn = random() * 2 * Math.PI;
  const points = Array.from({ length: n }, (_, k) => {
    const angle = turn + (2 * Math.PI * k) / n;
    return { x: Math.round(1e6 * Math.cos(angle)), y: Math.round(1e6 * Math.sin(angle)) };
  });
  for (let i = n - 1; i > 0; i--) {
    const j = randomInt(random, 0, i);
    [points[i], points[j]] = [points[j]!, points[i]!];
  }
  return points;
}

// Constantes de módulo: ComplexityPlot las usa en useMemo y deben conservar su identidad.
const SIZES = [100, 200, 400, 800, 1600, 3200];
const NLOGN = { label: 'n·log₂ n', f: (n: number) => n * Math.log2(n) };
const FAMILIES: readonly PlotFamily<readonly Point[]>[] = [
  { label: 'Al azar en un cuadrado', make: square, theory: NLOGN, trials: 5 },
  { label: 'Sobre una circunferencia', make: circle, theory: NLOGN, trials: 5 },
];

/** Isla del experimento: comparaciones al ordenar más pruebas de giro, frente a n. */
export default function Experiment() {
  return (
    <ComplexityPlot
      title="Operaciones de Andrew (ordenar y girar) frente al número de puntos"
      operation="comparaciones y giros"
      measure={countOperations}
      sizes={SIZES}
      families={FAMILIES}
    />
  );
}
