import { describe, expect, it } from 'vitest';
import { DEFAULT_MAX_STEPS } from '@/core/steps';
import { createRandom, randomInt } from '@/lib/random';
import { generateSteps, maxOf } from './algorithm';
import { MAX_LENGTH, MAX_VALUE, MIN_VALUE, maxInput } from './input';

/** 100 arreglos aleatorios con semilla fija, dentro de los límites (constitución). */
const random = createRandom(2026);
const RANDOM_INPUTS = Array.from({ length: 100 }, () =>
  Array.from({ length: randomInt(random, 1, MAX_LENGTH) }, () =>
    randomInt(random, MIN_VALUE, MAX_VALUE),
  ),
);
const EDGE_CASES = [[5], [-1, -1, -1], [3, 2, 1], [1, 2, 3], [MIN_VALUE, MAX_VALUE], [0, 0]];
const ALL_INPUTS = [...EDGE_CASES, ...RANDOM_INPUTS];

describe('maxOf', () => {
  it('coincide con el oráculo (Math.max) en 100 entradas aleatorias y en los casos borde', () => {
    for (const values of ALL_INPUTS) expect(maxOf(values)).toBe(Math.max(...values));
  });

  it('rechaza el arreglo vacío', () => {
    expect(() => maxOf([])).toThrow(RangeError);
  });
});

describe('generateSteps', () => {
  it('el último paso coincide con la implementación', () => {
    for (const values of ALL_INPUTS) {
      const last = generateSteps(values).at(-1)!;
      expect(last.state.done).toBe(true);
      expect(values[last.state.best]).toBe(maxOf(values));
      expect(last.vars?.['m']).toBe(maxOf(values));
    }
  });

  it('en cada paso, m es el máximo del prefijo ya examinado (invariante)', () => {
    for (const values of ALL_INPUTS) {
      for (const step of generateSteps(values)) {
        const { best, examined } = step.state;
        expect(best).toBeLessThan(Math.max(examined, 1));
        expect(values[best]).toBe(Math.max(...values.slice(0, Math.max(examined, 1))));
        expect(step.vars?.['m']).toBe(values[best]);
      }
    }
  });

  it('hace exactamente n − 1 comparaciones', () => {
    for (const values of ALL_INPUTS) {
      expect(generateSteps(values).at(-1)?.counters?.['comparaciones']).toBe(values.length - 1);
    }
  });

  it('el peor caso permitido no supera el tope de pasos (RNF-2)', () => {
    const worst = maxInput.worstCase!();
    const steps = generateSteps(worst);

    expect(worst).toHaveLength(MAX_LENGTH);
    // Inicio, una comparación y una actualización por elemento, y el final.
    expect(steps).toHaveLength(1 + 2 * (MAX_LENGTH - 1) + 1);
    expect(steps.length).toBeLessThanOrEqual(DEFAULT_MAX_STEPS);
  });

  it('tiene dos fases y cada paso cita una línea del pseudocódigo', () => {
    const steps = generateSteps([4, 9, 2]);
    const phases = steps.map((s) => s.phase);

    expect(phases[0]).toBe('inicialización');
    expect(phases.slice(1).every((p) => p === 'recorrido')).toBe(true);
    expect(steps.every((s) => s.line !== null)).toBe(true);
  });

  it('un solo elemento: el inicio y el final, sin comparaciones', () => {
    const steps = generateSteps([7]);
    expect(steps).toHaveLength(2);
    expect(steps[1]?.narration).toContain('el máximo es 7');
  });
});

describe('maxInput', () => {
  it('acepta enteros separados por comas o espacios, también con el signo −', () => {
    expect(maxInput.parse({ values: '4, 9 2;  −3' })).toEqual({ ok: true, value: [4, 9, 2, -3] });
  });

  it.each([
    ['', 'al menos un número'],
    ['  ,  ', 'al menos un número'],
    ['4, x', '«x» no es un número entero'],
    ['1.5', '«1.5» no es un número entero'],
    ['100', 'fuera del rango'],
    [Array.from({ length: 13 }, () => '1').join(','), 'Como máximo 12'],
  ])('rechaza «%s» explicando el motivo junto al campo (REQ-3.3, REQ-3.4)', (raw, message) => {
    const result = maxInput.parse({ values: raw });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.field).toBe('values');
      expect(result.error).toContain(message);
    }
  });

  it('format y parse son inversos', () => {
    for (const values of ALL_INPUTS) {
      expect(maxInput.parse(maxInput.format(values))).toEqual({ ok: true, value: values });
    }
  });

  it('el ejemplo aleatorio es el mismo con la misma semilla y respeta los límites', () => {
    expect(maxInput.random(7)).toEqual(maxInput.random(7));
    for (let seed = 0; seed < 50; seed++) {
      const values = maxInput.random(seed);
      expect(maxInput.parse(maxInput.format(values)).ok).toBe(true);
    }
  });

  it('el ejemplo inicial y el peor caso son entradas válidas', () => {
    expect(maxInput.parse(maxInput.format(maxInput.initial)).ok).toBe(true);
    expect(maxInput.parse(maxInput.format(maxInput.worstCase!())).ok).toBe(true);
  });
});
