// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Step } from './steps';
import { BASE_STEP_MS, DEFAULT_SPEED, SPEEDS, usePlayback, type Playback } from './usePlayback';

/** Crea un paso por elemento; `undefined` deja el paso sin fase. */
function makeSteps(phases: readonly (string | undefined)[]): Step<number>[] {
  return phases.map((phase, i) => ({
    state: i,
    line: null,
    narration: `Paso ${i}`,
    ...(phase === undefined ? {} : { phase }),
  }));
}

/** Crea `n` pasos sin fases. */
function plainSteps(n: number): Step<number>[] {
  return makeSteps(Array.from({ length: n }, () => undefined));
}

/** Deja pasar `ms` milisegundos del reloj simulado y deja que React procese el resultado. */
function elapse(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('usePlayback', () => {
  it('empieza en el primer paso, en pausa y a 1× (REQ-2.1)', () => {
    const steps = plainSteps(5);
    const { result } = renderHook(() => usePlayback(steps));

    expect(DEFAULT_SPEED).toBe(1);
    expect(result.current).toMatchObject({
      index: 0,
      total: 5,
      isFirst: true,
      isLast: false,
      isPlaying: false,
      speed: DEFAULT_SPEED,
    });
  });

  it('avanza y retrocede de uno en uno sin salirse de los límites (REQ-2.2)', () => {
    const steps = plainSteps(3);
    const { result } = renderHook(() => usePlayback(steps));

    act(() => result.current.prev());
    expect(result.current.index).toBe(0);

    act(() => result.current.next());
    act(() => result.current.next());
    expect(result.current).toMatchObject({ index: 2, isFirst: false, isLast: true });

    act(() => result.current.next());
    expect(result.current.index).toBe(2);

    act(() => result.current.prev());
    expect(result.current.index).toBe(1);
  });

  it('va al primer paso, al último o a uno concreto, recortando los índices fuera de rango', () => {
    const steps = plainSteps(5);
    const { result } = renderHook(() => usePlayback(steps));

    act(() => result.current.last());
    expect(result.current.index).toBe(4);
    act(() => result.current.first());
    expect(result.current.index).toBe(0);
    act(() => result.current.goTo(3));
    expect(result.current.index).toBe(3);
    act(() => result.current.goTo(99));
    expect(result.current.index).toBe(4);
    act(() => result.current.goTo(-2));
    expect(result.current.index).toBe(0);
  });

  describe('reproducción (REQ-2.4)', () => {
    it('ofrece las velocidades 0,5×, 1×, 2× y 4×', () => {
      expect(SPEEDS).toEqual([0.5, 1, 2, 4]);
    });

    it('avanza un paso cada 800 ms a 1× (guía visual §6) y se detiene sola en el último', () => {
      expect(BASE_STEP_MS).toBe(800);
      const steps = plainSteps(3);
      const { result } = renderHook(() => usePlayback(steps));

      act(() => result.current.play());
      expect(result.current.isPlaying).toBe(true);

      elapse(BASE_STEP_MS - 1);
      expect(result.current.index).toBe(0);
      elapse(1);
      expect(result.current.index).toBe(1);
      elapse(BASE_STEP_MS);
      expect(result.current).toMatchObject({ index: 2, isPlaying: false });

      elapse(5 * BASE_STEP_MS);
      expect(result.current.index).toBe(2);
    });

    it.each(SPEEDS)('a %s× cada paso dura BASE_STEP_MS / velocidad', (speed) => {
      const steps = plainSteps(3);
      const { result } = renderHook(() => usePlayback(steps));

      act(() => result.current.setSpeed(speed));
      act(() => result.current.play());

      elapse(BASE_STEP_MS / speed - 1);
      expect(result.current.index).toBe(0);
      elapse(1);
      expect(result.current.index).toBe(1);
    });

    it('cambiar la velocidad durante la reproducción usa la nueva duración', () => {
      const steps = plainSteps(3);
      const { result } = renderHook(() => usePlayback(steps));

      act(() => result.current.play());
      elapse(BASE_STEP_MS / 2);
      act(() => result.current.setSpeed(4));

      elapse(BASE_STEP_MS / 4 - 1);
      expect(result.current.index).toBe(0);
      elapse(1);
      expect(result.current.index).toBe(1);
    });

    it('pausar detiene el avance', () => {
      const steps = plainSteps(5);
      const { result } = renderHook(() => usePlayback(steps));

      act(() => result.current.play());
      elapse(BASE_STEP_MS);
      act(() => result.current.pause());
      expect(result.current).toMatchObject({ index: 1, isPlaying: false });

      elapse(3 * BASE_STEP_MS);
      expect(result.current.index).toBe(1);
    });

    it('toggle alterna entre reproducir y pausar', () => {
      const steps = plainSteps(5);
      const { result } = renderHook(() => usePlayback(steps));

      act(() => result.current.toggle());
      expect(result.current.isPlaying).toBe(true);
      act(() => result.current.toggle());
      expect(result.current.isPlaying).toBe(false);
    });

    it('en el último paso, reproducir vuelve al inicio', () => {
      const steps = plainSteps(4);
      const { result } = renderHook(() => usePlayback(steps));

      act(() => result.current.last());
      act(() => result.current.play());
      expect(result.current).toMatchObject({ index: 0, isPlaying: true });
    });

    it('con un solo paso no hay nada que reproducir', () => {
      const steps = plainSteps(1);
      const { result } = renderHook(() => usePlayback(steps));

      act(() => result.current.play());
      expect(result.current).toMatchObject({
        index: 0,
        isFirst: true,
        isLast: true,
        isPlaying: false,
      });
    });

    it.each([
      ['siguiente', (p: Playback) => p.next()],
      ['anterior', (p: Playback) => p.prev()],
      ['primero', (p: Playback) => p.first()],
      ['último', (p: Playback) => p.last()],
      ['ir a un paso', (p: Playback) => p.goTo(2)],
      ['saltar a una fase', (p: Playback) => p.goToPhase(1)],
    ] as const)('navegar a mano («%s») pausa la reproducción', (_name, navigate) => {
      const steps = makeSteps(['a', undefined, 'b', undefined]);
      const { result } = renderHook(() => usePlayback(steps));

      act(() => result.current.play());
      elapse(BASE_STEP_MS);
      act(() => navigate(result.current));
      expect(result.current.isPlaying).toBe(false);

      const index = result.current.index;
      elapse(3 * BASE_STEP_MS);
      expect(result.current.index).toBe(index);
    });
  });

  describe('fases (REQ-2.7)', () => {
    it('marca dónde empieza cada fase y permite saltar a ella', () => {
      const steps = makeSteps([
        'preprocesamiento',
        undefined,
        'preprocesamiento',
        'búsqueda',
        undefined,
      ]);
      const { result } = renderHook(() => usePlayback(steps));

      expect(result.current.phases).toEqual([
        { name: 'preprocesamiento', index: 0 },
        { name: 'búsqueda', index: 3 },
      ]);
      act(() => result.current.goToPhase(1));
      expect(result.current.index).toBe(3);

      // Una fase que no existe no hace nada.
      act(() => result.current.goToPhase(5));
      expect(result.current.index).toBe(3);
    });

    it('una fase que vuelve más adelante tiene su propia marca', () => {
      const steps = makeSteps(['a', 'b', 'a']);
      const { result } = renderHook(() => usePlayback(steps));

      expect(result.current.phases.map((mark) => mark.index)).toEqual([0, 1, 2]);
    });

    it('sin fases no hay marcas', () => {
      const steps = plainSteps(3);
      const { result } = renderHook(() => usePlayback(steps));

      expect(result.current.phases).toEqual([]);
    });
  });

  it('al cambiar los pasos vuelve al primero y se pausa, conservando la velocidad', () => {
    const { result, rerender } = renderHook(
      ({ steps }: { steps: Step<number>[] }) => usePlayback(steps),
      { initialProps: { steps: plainSteps(5) } },
    );

    act(() => result.current.setSpeed(2));
    act(() => result.current.play());
    elapse(BASE_STEP_MS / 2);
    expect(result.current.index).toBe(1);

    rerender({ steps: plainSteps(3) });
    expect(result.current).toMatchObject({ index: 0, total: 3, isPlaying: false, speed: 2 });

    elapse(5 * BASE_STEP_MS);
    expect(result.current.index).toBe(0);
  });

  it('nunca devuelve un índice que no existe en los pasos nuevos, ni en el render intermedio', () => {
    // Se compara con la longitud de los pasos que recibió el hook en ese mismo render.
    const seen: { index: number; length: number }[] = [];
    const { result, rerender } = renderHook(
      ({ steps }: { steps: Step<number>[] }) => {
        const playback = usePlayback(steps);
        seen.push({ index: playback.index, length: steps.length });
        return playback;
      },
      { initialProps: { steps: plainSteps(5) } },
    );

    act(() => result.current.last());
    rerender({ steps: plainSteps(3) });

    expect(result.current.index).toBe(0);
    expect(seen.every(({ index, length }) => index < length)).toBe(true);
  });

  it('al desmontar no deja temporizadores pendientes', () => {
    const steps = plainSteps(5);
    const { result, unmount } = renderHook(() => usePlayback(steps));

    expect(vi.getTimerCount()).toBe(0);
    act(() => result.current.play());
    expect(vi.getTimerCount()).toBe(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
