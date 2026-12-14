// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { InputSpec } from '@/core/input';
import type { PseudocodeLine } from '@/core/pseudocode';
import { StepRecorder, type Step } from '@/core/steps';
import { BASE_STEP_MS } from '@/core/usePlayback';
import AlgorithmPlayer from './AlgorithmPlayer';

interface CountState {
  value: number;
}

/** Algoritmo de prueba: cuenta de 0 a n. Con n = 13 falla a propósito. */
function generate(n: number): readonly Step<CountState>[] {
  if (n === 13) throw new Error('fallo de prueba');
  const recorder = new StepRecorder<CountState>({ maxSteps: 51 });
  for (let i = 0; i <= n; i++) {
    recorder.push({
      state: { value: i },
      line: i === 0 ? 'start' : 'loop',
      narration: `Vamos por ${i}.`,
      vars: { i },
      counters: { pasos: i },
      phase: i === 0 ? 'inicio' : 'conteo',
    });
  }
  return recorder.steps;
}

/** El mismo algoritmo, sin variables ni contadores. */
function generateBare(n: number): readonly Step<CountState>[] {
  return generate(n).map(({ state, line, narration }) => ({ state, line, narration }));
}

const input: InputSpec<number> = {
  fields: [{ id: 'n', label: 'Hasta' }],
  initial: 3,
  limits: 'Un entero entre 1 y 100.',
  parse(raw) {
    const n = Number(raw['n']);
    if (!Number.isInteger(n) || n < 1 || n > 100) {
      return { ok: false, field: 'n', error: 'Escribe un entero entre 1 y 100.' };
    }
    return { ok: true, value: n };
  },
  format: (n) => ({ n: String(n) }),
  random: () => 4,
};

const pseudocode: readonly PseudocodeLine[] = [
  { id: 'start', indent: 0, text: 'x ← 0' },
  { id: 'loop', indent: 0, text: '**mientras** x < n **hacer** x ← x + 1' },
];

/** Dibujo de prueba. */
function Visualizer({ step }: { step: Step<CountState> }) {
  return <p data-testid="dibujo">Valor {step.state.value}</p>;
}

/** El reproductor con el algoritmo de prueba. */
function renderPlayer(overrides: { generate?: typeof generate; python?: string } = {}) {
  return render(
    <AlgorithmPlayer
      label="Reproductor de prueba"
      generate={overrides.generate ?? generate}
      input={input}
      pseudocode={pseudocode}
      Visualizer={Visualizer}
      legend={['current', 'accepted']}
      python={overrides.python === undefined ? undefined : <pre>{overrides.python}</pre>}
    />,
  );
}

const drawing = () => screen.getByTestId('dibujo').textContent;
const activeLine = () => document.querySelector('li[aria-current="step"]')?.textContent ?? '';
const button = (name: string) => screen.getByRole('button', { name });

/** Escribe `value` en el campo y pulsa «Aplicar». */
function submit(value: string) {
  fireEvent.change(screen.getByLabelText('Hasta'), { target: { value } });
  fireEvent.click(button('Aplicar'));
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('AlgorithmPlayer', () => {
  it('es una región con nombre que empieza en el primer paso, sin reproducir (REQ-2.1)', () => {
    renderPlayer();

    expect(screen.getByRole('region', { name: 'Reproductor de prueba' })).toBeTruthy();
    expect(screen.getByText('Paso 1 de 4')).toBeTruthy();
    expect(drawing()).toBe('Valor 0');
    // El ← lleva espacios que no se parten, para que la asignación quede siempre en una línea.
    expect(activeLine()).toMatch(/x\u00a0←\u00a00/);
    expect(button('Reproducir')).toBeTruthy();
  });

  it('al avanzar cambian a la vez dibujo, narración, pseudocódigo, variables y contadores (REQ-2.5)', () => {
    renderPlayer();

    fireEvent.click(button('Paso siguiente'));

    expect(drawing()).toBe('Valor 1');
    expect(screen.getByText('Vamos por 1.')).toBeTruthy();
    expect(activeLine()).toContain('mientras');
    const variables = screen.getByRole('region', { name: 'Variables' });
    const counters = screen.getByRole('region', { name: 'Contadores' });
    expect(within(variables).getByText('i').nextElementSibling?.textContent).toBe('1');
    expect(within(counters).getByText('pasos').nextElementSibling?.textContent).toBe('1');
  });

  it('volver a un paso muestra exactamente lo mismo (REQ-2.9)', () => {
    renderPlayer();
    const snapshot = () => [drawing(), activeLine(), screen.getByText(/^Vamos por/).textContent];

    fireEvent.click(button('Paso siguiente'));
    const first = snapshot();
    fireEvent.click(button('Último paso'));
    fireEvent.click(button('Primer paso'));
    fireEvent.click(button('Paso siguiente'));

    expect(snapshot()).toEqual(first);
  });

  it('los atajos funcionan con el foco en el dibujo, pero no al escribir en la entrada (REQ-2.6)', () => {
    renderPlayer();
    const figure = screen.getByRole('group', { name: 'Visualización' });

    fireEvent.keyDown(figure, { key: 'ArrowRight' });
    expect(screen.getByText('Paso 2 de 4')).toBeTruthy();
    fireEvent.keyDown(figure, { key: 'End' });
    expect(screen.getByText('Paso 4 de 4')).toBeTruthy();

    fireEvent.keyDown(screen.getByLabelText('Hasta'), { key: 'Home' });
    expect(screen.getByText('Paso 4 de 4')).toBeTruthy();
  });

  it('una entrada nueva regenera la ejecución desde el primer paso y detiene la reproducción (REQ-3.1)', () => {
    vi.useFakeTimers();
    renderPlayer();
    fireEvent.click(button('Reproducir'));
    act(() => {
      vi.advanceTimersByTime(BASE_STEP_MS);
    });
    expect(screen.getByText('Paso 2 de 4')).toBeTruthy();

    submit('6');

    expect(screen.getByText('Paso 1 de 7')).toBeTruthy();
    expect(button('Reproducir')).toBeTruthy();
  });

  it('una entrada inválida se explica junto al campo y conserva la ejecución (REQ-3.4)', () => {
    renderPlayer();
    fireEvent.click(button('Paso siguiente'));

    submit('abc');

    expect(screen.getByRole('alert').textContent).toContain('Escribe un entero entre 1 y 100.');
    expect(screen.getByText('Paso 2 de 4')).toBeTruthy();
  });

  it('si la entrada genera demasiados pasos, lo explica y conserva la ejecución', () => {
    renderPlayer();

    submit('60');

    expect(screen.getByRole('alert').textContent).toContain('más de 51 pasos');
    expect(screen.getByText('Paso 1 de 4')).toBeTruthy();
  });

  it('un fallo inesperado del algoritmo se explica sin romper la página', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderPlayer();

    submit('13');

    expect(screen.getByRole('alert').textContent).toContain('No se pudo ejecutar');
    expect(consoleError).toHaveBeenCalled();
    expect(screen.getByText('Paso 1 de 4')).toBeTruthy();
  });

  it('ofrece la pestaña de Python solo si la recibe (REQ-2.8) y muestra la leyenda', () => {
    renderPlayer({ python: 'def count(n): ...' });

    fireEvent.click(screen.getByRole('tab', { name: 'Python' }));
    expect(screen.getByRole('tabpanel').textContent).toBe('def count(n): ...');
    expect(screen.getByRole('list', { name: 'Leyenda' }).textContent).toContain('Aceptado');
    cleanup();

    renderPlayer();
    expect(screen.queryByRole('tab')).toBeNull();
  });

  it('oculta los paneles de variables y contadores si ningún paso los usa', () => {
    renderPlayer({ generate: generateBare });

    expect(screen.queryByRole('region', { name: 'Variables' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Contadores' })).toBeNull();
  });
});
