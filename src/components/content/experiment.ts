/**
 * Cálculo del experimento empírico (REQ-6.2): mide las operaciones de un algoritmo con entradas de
 * varios tamaños y las pone junto a la curva teórica. Funciones puras, sin React, para probarlas.
 */
import { createRandom, type Random } from '@/lib/random';

/** Una familia de entradas: cómo se genera una de tamaño n y qué dice la teoría para ella. */
export interface PlotFamily<I> {
  /** Nombre para el selector, por ejemplo «Aleatoria» o «Peor caso». */
  label: string;
  /** Genera una entrada de tamaño `n` con el generador dado. */
  make: (n: number, random: Random) => I;
  /** Curva teórica: su nombre, por ejemplo «n − 1», y su valor en n. */
  theory: { label: string; f: (n: number) => number };
  /** Entradas que se promedian por tamaño; para las aleatorias conviene más de una. */
  trials?: number;
}

/** Un punto de la gráfica. */
export interface ExperimentPoint {
  n: number;
  /** Operaciones medidas (el promedio, si hay varias entradas por tamaño). */
  measured: number;
  /** Valor de la curva teórica en n. */
  theory: number;
}

/**
 * Ejecuta el experimento. Cada tamaño usa su propio generador derivado de `seed`, así con la misma
 * semilla el resultado es idéntico y cambiar un tamaño no altera los demás.
 */
export function runExperiment<I>(
  measure: (input: I) => number,
  family: PlotFamily<I>,
  sizes: readonly number[],
  seed: number,
): ExperimentPoint[] {
  const trials = Math.max(1, Math.floor(family.trials ?? 1));
  return sizes.map((n, index) => {
    const random = createRandom(seed + (index + 1) * 7919);
    let total = 0;
    for (let trial = 0; trial < trials; trial++) total += measure(family.make(n, random));
    return { n, measured: total / trials, theory: family.theory.f(n) };
  });
}

/** Paso «redondo» (1, 2 o 5 por una potencia de 10) cercano a `raw`. */
function niceStep(raw: number): number {
  const power = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / power;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return nice * power;
}

/** Marcas del eje desde 0 hasta cubrir `max`, con pasos redondos y unas `target` divisiones. */
export function niceTicks(max: number, target = 5): number[] {
  if (!(max > 0)) return [0, 1];
  const step = niceStep(max / target);
  const count = Math.ceil(max / step);
  return Array.from({ length: count + 1 }, (_, i) => Number((i * step).toPrecision(12)));
}

const NUMBER = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });

/** Número en español con un decimal como mucho: «1000», «12.500», «3,5». */
export function formatNumber(value: number): string {
  return NUMBER.format(value);
}
