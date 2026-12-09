/**
 * Navegación por los pasos precomputados de una ejecución (plan.md, «Reproductor»).
 *
 * Los pasos ya están grabados (`StepRecorder`), así que este hook solo guarda en qué paso
 * estamos, si se está reproduciendo y a qué velocidad. Avanzar o retroceder es cambiar un índice.
 */
import { useCallback, useEffect, useMemo, useReducer } from 'react';
import type { Step } from './steps';

/** Velocidades de reproducción (REQ-2.4), como multiplicadores de la velocidad base. */
export const SPEEDS = [0.5, 1, 2, 4] as const;

/** Una de las velocidades de `SPEEDS`. */
export type Speed = (typeof SPEEDS)[number];

/** Velocidad inicial. */
export const DEFAULT_SPEED: Speed = 1;

/** Duración de un paso a 1×, en milisegundos (guía visual §6: 1600, 800, 400 y 200 ms). */
export const BASE_STEP_MS = 800;

/** Inicio de una fase del algoritmo dentro de la ejecución (REQ-2.7). */
export interface PhaseMark {
  /** Nombre de la fase, tal como lo da el paso. */
  name: string;
  /** Índice del paso en el que empieza la fase. */
  index: number;
}

/** Estado y controles que devuelve `usePlayback`. Toda navegación manual pausa la reproducción. */
export interface Playback {
  /** Paso actual, desde 0. */
  index: number;
  /** Número total de pasos. */
  total: number;
  /** Si el paso actual es el primero: el control «anterior» queda inactivo (REQ-2.2). */
  isFirst: boolean;
  /** Si el paso actual es el último: el control «siguiente» queda inactivo (REQ-2.2). */
  isLast: boolean;
  /** Si se está reproduciendo. */
  isPlaying: boolean;
  /** Velocidad elegida. */
  speed: Speed;
  /** Inicio de cada fase, en orden. */
  phases: readonly PhaseMark[];
  /** Avanza un paso; en el último no hace nada. */
  next: () => void;
  /** Retrocede un paso; en el primero no hace nada. */
  prev: () => void;
  /** Va al primer paso. */
  first: () => void;
  /** Va al último paso. */
  last: () => void;
  /** Va al paso `index`, recortado a los límites. */
  goTo: (index: number) => void;
  /** Va al inicio de la fase que ocupa la posición `phase` en `phases`. */
  goToPhase: (phase: number) => void;
  /** Reproduce desde el paso actual; en el último, vuelve a empezar. */
  play: () => void;
  /** Pausa la reproducción. */
  pause: () => void;
  /** Reproduce o pausa (tecla Espacio, REQ-2.6). */
  toggle: () => void;
  /** Cambia la velocidad, también durante la reproducción. */
  setSpeed: (speed: Speed) => void;
}

interface PlaybackState {
  /** Pasos de la ejecución actual: si cambian, se vuelve a empezar. */
  steps: readonly Step<unknown>[];
  index: number;
  isPlaying: boolean;
  speed: Speed;
}

type PlaybackAction =
  | { type: 'next' | 'prev' | 'first' | 'last' | 'play' | 'pause' | 'toggle' | 'tick' }
  | { type: 'goTo'; index: number }
  | { type: 'setSpeed'; speed: Speed }
  | { type: 'reset'; steps: readonly Step<unknown>[] };

/** Estado inicial: primer paso, en pausa y a la velocidad por defecto (REQ-2.1). */
function initialState(steps: readonly Step<unknown>[]): PlaybackState {
  return { steps, index: 0, isPlaying: false, speed: DEFAULT_SPEED };
}

/**
 * Navegación manual: va a `target`, recortado a los límites, y pausa. Si nada cambia devuelve
 * el mismo estado, así React no vuelve a dibujar.
 */
function navigate(state: PlaybackState, target: number): PlaybackState {
  const last = Math.max(state.steps.length - 1, 0);
  const index = Math.min(Math.max(target, 0), last);
  if (index === state.index && !state.isPlaying) return state;
  return { ...state, index, isPlaying: false };
}

/** Calcula el siguiente estado del reproductor. Es una función pura. */
function reducer(state: PlaybackState, action: PlaybackAction): PlaybackState {
  const last = Math.max(state.steps.length - 1, 0);
  switch (action.type) {
    case 'next':
      return navigate(state, state.index + 1);
    case 'prev':
      return navigate(state, state.index - 1);
    case 'first':
      return navigate(state, 0);
    case 'last':
      return navigate(state, last);
    case 'goTo':
      return navigate(state, action.index);
    case 'play':
      if (state.isPlaying || state.steps.length < 2) return state;
      // En el último paso, reproducir vuelve a empezar, como en un reproductor de video.
      return { ...state, isPlaying: true, index: state.index === last ? 0 : state.index };
    case 'pause':
      return state.isPlaying ? { ...state, isPlaying: false } : state;
    case 'toggle':
      return reducer(state, { type: state.isPlaying ? 'pause' : 'play' });
    case 'tick': {
      if (!state.isPlaying) return state;
      const index = Math.min(state.index + 1, last);
      // Al llegar al último paso, la reproducción se detiene sola (REQ-2.4).
      return { ...state, index, isPlaying: index < last };
    }
    case 'setSpeed':
      return state.speed === action.speed ? state : { ...state, speed: action.speed };
    case 'reset':
      return { ...state, steps: action.steps, index: 0, isPlaying: false };
  }
}

/**
 * Busca dónde empieza cada fase. Un paso con `phase` nombra la fase que empieza o continúa, así
 * que hay marca solo cuando el nombre cambia; los pasos sin `phase` continúan la fase anterior.
 */
function phaseMarks(steps: readonly Step<unknown>[]): PhaseMark[] {
  const marks: PhaseMark[] = [];
  let current: string | undefined;
  steps.forEach((step, index) => {
    if (step.phase !== undefined && step.phase !== current) {
      marks.push({ name: step.phase, index });
      current = step.phase;
    }
  });
  return marks;
}

/**
 * Maneja la navegación y la reproducción automática por los pasos de una ejecución.
 *
 * Empieza en el primer paso y en pausa (REQ-2.1). Si `steps` cambia (por ejemplo, porque el
 * estudiante cambió la entrada), vuelve al primer paso y se pausa; la velocidad se conserva.
 * Por eso `steps` debe conservar su identidad entre renders (guardado en un estado): un arreglo
 * nuevo en cada render reiniciaría la reproducción sin parar.
 */
export function usePlayback(steps: readonly Step<unknown>[]): Playback {
  const [state, dispatch] = useReducer(reducer, steps, initialState);

  // Patrón de React para ajustar el estado cuando cambia una prop: se despacha durante el
  // render y React vuelve a renderizar antes de pintar. En este render ya se devuelve el estado
  // reiniciado, para que nadie lea un índice que no existe en los pasos nuevos.
  let current = state;
  if (state.steps !== steps) {
    dispatch({ type: 'reset', steps });
    current = reducer(state, { type: 'reset', steps });
  }

  useEffect(() => {
    if (!state.isPlaying) return;
    // Un temporizador por paso: se rearma en cada avance, y la limpieza lo cancela al pausar,
    // al cambiar de velocidad o al desmontar. Así no queda nada reproduciéndose de fondo.
    const id = setTimeout(() => dispatch({ type: 'tick' }), BASE_STEP_MS / state.speed);
    return () => clearTimeout(id);
  }, [state.isPlaying, state.index, state.speed]);

  const phases = useMemo(() => phaseMarks(steps), [steps]);

  const controls = useMemo(
    () => ({
      next: () => dispatch({ type: 'next' }),
      prev: () => dispatch({ type: 'prev' }),
      first: () => dispatch({ type: 'first' }),
      last: () => dispatch({ type: 'last' }),
      goTo: (index: number) => dispatch({ type: 'goTo', index }),
      play: () => dispatch({ type: 'play' }),
      pause: () => dispatch({ type: 'pause' }),
      toggle: () => dispatch({ type: 'toggle' }),
      setSpeed: (speed: Speed) => dispatch({ type: 'setSpeed', speed }),
    }),
    [],
  );

  const goToPhase = useCallback(
    (phase: number) => {
      const mark = phases[phase];
      if (mark) dispatch({ type: 'goTo', index: mark.index });
    },
    [phases],
  );

  const total = current.steps.length;
  return {
    index: current.index,
    total,
    isFirst: current.index === 0,
    isLast: current.index >= total - 1,
    isPlaying: current.isPlaying,
    speed: current.speed,
    phases,
    ...controls,
    goToPhase,
  };
}
