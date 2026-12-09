import { describe, expect, it } from 'vitest';
import { randomInt } from '@/lib/random';
import { formatNumber, niceTicks, runExperiment, type PlotFamily } from './experiment';

const identity = (n: number) => n;

describe('runExperiment', () => {
  it('mide cada tamaño y le pone al lado el valor teórico', () => {
    const family: PlotFamily<number> = {
      label: 'Lineal',
      make: (n) => n,
      theory: { label: 'n', f: (n) => n },
    };

    expect(runExperiment(identity, family, [10, 20], 1)).toEqual([
      { n: 10, measured: 10, theory: 10 },
      { n: 20, measured: 20, theory: 20 },
    ]);
  });

  it('promedia varias entradas por tamaño, y con la misma semilla da lo mismo', () => {
    const family: PlotFamily<number> = {
      label: 'Aleatoria',
      make: (n, random) => randomInt(random, 0, n),
      theory: { label: 'n/2', f: (n) => n / 2 },
      trials: 200,
    };
    const first = runExperiment(identity, family, [100, 1000], 42);

    expect(runExperiment(identity, family, [100, 1000], 42)).toEqual(first);
    expect(runExperiment(identity, family, [100, 1000], 43)).not.toEqual(first);
    // Con 200 entradas, el promedio de un uniforme en [0, n] queda cerca de n/2.
    expect(first[1]!.measured).toBeGreaterThan(450);
    expect(first[1]!.measured).toBeLessThan(550);
  });

  it('cambiar la lista de tamaños no altera la medida de los que se mantienen', () => {
    const family: PlotFamily<number> = {
      label: 'Aleatoria',
      make: (n, random) => randomInt(random, 0, n),
      theory: { label: 'n/2', f: (n) => n / 2 },
      trials: 3,
    };
    const both = runExperiment(identity, family, [50, 80], 7);
    const firstOnly = runExperiment(identity, family, [50], 7);

    expect(firstOnly[0]).toEqual(both[0]);
  });
});

describe('niceTicks', () => {
  it('va de 0 a un valor redondo que cubre el máximo, con pasos 1, 2 o 5 por una potencia de 10', () => {
    expect(niceTicks(97)).toEqual([0, 20, 40, 60, 80, 100]);
    expect(niceTicks(4.2)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(niceTicks(1200)).toEqual([0, 500, 1000, 1500]);
    expect(niceTicks(0.3)).toEqual([0, 0.1, 0.2, 0.3]);
  });

  it('sin datos positivos da un eje mínimo en vez de dividir entre cero', () => {
    expect(niceTicks(0)).toEqual([0, 1]);
  });
});

describe('formatNumber', () => {
  it('escribe los números en español, con un decimal como mucho', () => {
    expect(formatNumber(1000)).toBe('1000');
    expect(formatNumber(12500)).toBe('12.500');
    expect(formatNumber(3.5)).toBe('3,5');
    expect(formatNumber(2.345)).toBe('2,3');
  });
});
