import { describe, expect, it } from 'vitest';
import { DEFAULT_MAX_STEPS, StepLimitError, StepRecorder, type Step } from './steps';

interface ArrayState {
  items: number[];
  meta: { pivot: number };
}

function step(state: ArrayState, narration = 'paso'): Step<ArrayState> {
  return { state, line: null, narration };
}

describe('StepRecorder', () => {
  it('graba los pasos en orden', () => {
    const recorder = new StepRecorder<ArrayState>();
    recorder.push(step({ items: [1], meta: { pivot: 0 } }, 'primero'));
    recorder.push(step({ items: [1, 2], meta: { pivot: 1 } }, 'segundo'));

    expect(recorder.steps.map((s) => s.narration)).toEqual(['primero', 'segundo']);
    expect(recorder.steps[1]?.state.items).toEqual([1, 2]);
  });

  it('copia el paso: mutar el estado después de grabarlo no cambia lo grabado', () => {
    const recorder = new StepRecorder<ArrayState>();
    const state: ArrayState = { items: [3, 1, 2], meta: { pivot: 0 } };
    const vars = { i: 0 };
    const counters = { comparaciones: 0 };

    recorder.push({ state, line: 'l1', narration: 'antes', vars, counters });
    state.items[0] = 99;
    state.meta.pivot = 2;
    vars.i = 5;
    counters.comparaciones = 7;
    recorder.push({ state, line: 'l2', narration: 'después', vars, counters });

    const [before, after] = recorder.steps;
    expect(before?.state).toEqual({ items: [3, 1, 2], meta: { pivot: 0 } });
    expect(before?.vars).toEqual({ i: 0 });
    expect(before?.counters).toEqual({ comparaciones: 0 });
    expect(after?.state).toEqual({ items: [99, 1, 2], meta: { pivot: 2 } });
  });

  it('congela el paso grabado, también en profundidad', () => {
    const recorder = new StepRecorder<ArrayState>();
    recorder.push({
      state: { items: [1, 2], meta: { pivot: 0 } },
      line: 'l1',
      narration: 'paso',
      vars: { i: 0 },
      counters: { comparaciones: 1 },
    });
    const recorded = recorder.steps[0]!;

    // Los módulos ES están en modo estricto: escribir en un objeto congelado lanza TypeError.
    expect(() => {
      recorded.narration = 'otra';
    }).toThrow(TypeError);
    expect(() => {
      recorded.state.items[0] = 9;
    }).toThrow(TypeError);
    expect(() => {
      recorded.state.items.push(3);
    }).toThrow(TypeError);
    expect(() => {
      recorded.state.meta.pivot = 1;
    }).toThrow(TypeError);
    expect(() => {
      recorded.vars!['i'] = 1;
    }).toThrow(TypeError);
    expect(() => {
      recorded.counters!['comparaciones'] = 2;
    }).toThrow(TypeError);
    expect(recorded.state).toEqual({ items: [1, 2], meta: { pivot: 0 } });
  });

  it('copia Map y Set, y congela sus elementos', () => {
    interface GraphState {
      dist: Map<string, { value: number }>;
      visited: Set<string>;
    }
    const recorder = new StepRecorder<GraphState>();
    const state: GraphState = { dist: new Map([['a', { value: 0 }]]), visited: new Set(['a']) };

    recorder.push({ state, line: null, narration: 'paso' });
    state.dist.set('b', { value: 4 });
    state.visited.add('b');

    const recorded = recorder.steps[0]!.state;
    expect([...recorded.dist.keys()]).toEqual(['a']);
    expect([...recorded.visited]).toEqual(['a']);
    expect(() => {
      recorded.dist.get('a')!.value = 1;
    }).toThrow(TypeError);
  });

  it('admite arreglos tipados: los copia aunque no pueda congelarlos', () => {
    const recorder = new StepRecorder<{ bits: Uint8Array }>();
    const state = { bits: new Uint8Array([1, 0, 1]) };

    recorder.push({ state, line: null, narration: 'paso' });
    state.bits[0] = 0;

    expect([...recorder.steps[0]!.state.bits]).toEqual([1, 0, 1]);
  });

  it('rechaza estados con funciones', () => {
    const recorder = new StepRecorder<{ f: () => void }>();
    expect(() =>
      recorder.push({ state: { f: () => {} }, line: null, narration: 'paso' }),
    ).toThrow();
    expect(recorder.steps).toHaveLength(0);
  });

  describe('tope de pasos', () => {
    it('por defecto admite exactamente 3000 pasos', () => {
      expect(DEFAULT_MAX_STEPS).toBe(3000);
      const recorder = new StepRecorder<number>();
      for (let i = 0; i < DEFAULT_MAX_STEPS; i++) {
        recorder.push({ state: i, line: null, narration: `paso ${i}` });
      }
      expect(recorder.steps).toHaveLength(3000);

      expect(() => recorder.push({ state: 3000, line: null, narration: 'de más' })).toThrow(
        StepLimitError,
      );
      expect(recorder.steps).toHaveLength(3000);
    });

    it('respeta un tope propio e informa de él en el error', () => {
      const recorder = new StepRecorder<number>({ maxSteps: 2 });
      recorder.push({ state: 0, line: null, narration: 'a' });
      recorder.push({ state: 1, line: null, narration: 'b' });

      let error: unknown;
      try {
        recorder.push({ state: 2, line: null, narration: 'c' });
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(StepLimitError);
      expect(error).toBeInstanceOf(Error);
      expect((error as StepLimitError).name).toBe('StepLimitError');
      expect((error as StepLimitError).maxSteps).toBe(2);
      expect((error as StepLimitError).message).toBe('La ejecución supera el tope de 2 pasos.');
    });

    it('rechaza topes que no son enteros positivos', () => {
      for (const maxSteps of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
        expect(() => new StepRecorder({ maxSteps })).toThrow(RangeError);
      }
    });
  });
});
