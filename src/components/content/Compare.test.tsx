// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { InputSpec } from '@/core/input';
import { StepRecorder, type Step } from '@/core/steps';
import Compare, { type CompareSide } from './Compare';

/** «Rápido»: n + 1 pasos y n comparaciones. */
function fast(n: number): readonly Step<number>[] {
  const recorder = new StepRecorder<number>();
  for (let i = 0; i <= n; i++) {
    recorder.push({
      state: i,
      line: null,
      narration: `Rápido ${i}`,
      counters: { comparaciones: i },
    });
  }
  return recorder.steps;
}

/** «Lento»: n² comparaciones en n + 1 pasos; con n = 9 supera el tope a propósito. */
function slow(n: number): readonly Step<number>[] {
  const recorder = new StepRecorder<number>({ maxSteps: n === 9 ? 3 : 3000 });
  for (let i = 0; i <= n; i++) {
    recorder.push({
      state: i,
      line: null,
      narration: `Lento ${i}`,
      counters: { comparaciones: i * n },
    });
  }
  return recorder.steps;
}

const Drawing = ({ step }: { step: Step<number> }) => <p>valor {step.state}</p>;

const LEFT: CompareSide<number, number> = { label: 'Rápido', generate: fast, Visualizer: Drawing };
const RIGHT: CompareSide<number, number> = { label: 'Lento', generate: slow, Visualizer: Drawing };

const input: InputSpec<number> = {
  fields: [{ id: 'n', label: 'n' }],
  initial: 3,
  limits: 'De 1 a 10.',
  parse: (raw) => {
    const n = Number(raw['n']);
    return Number.isInteger(n) && n >= 1 && n <= 10
      ? { ok: true, value: n }
      : { ok: false, field: 'n', error: 'Un entero de 1 a 10.' };
  },
  format: (n) => ({ n: String(n) }),
  random: () => 5,
};

function renderCompare() {
  return render(<Compare label="Rápido frente a lento" input={input} left={LEFT} right={RIGHT} />);
}

const pane = (name: string) => screen.getByRole('region', { name });
const submit = (value: string) => {
  fireEvent.change(screen.getByLabelText('n'), { target: { value } });
  fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));
};
/** Fila de la tabla final de un contador: [nombre, izquierda, derecha]. */
const finalRow = (counter: string) =>
  [...within(screen.getByRole('table')).getByText(counter).closest('tr')!.children].map(
    (cell) => cell.textContent,
  );

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Compare', () => {
  it('ejecuta los dos algoritmos con la misma entrada, en columnas con su nombre (REQ-6.1)', () => {
    renderCompare();

    expect(within(pane('Rápido')).getByText('Paso 1 de 4')).toBeTruthy();
    expect(within(pane('Lento')).getByText('Paso 1 de 4')).toBeTruthy();
  });

  it('pone los contadores finales de ambos lado a lado (REQ-6.1)', () => {
    renderCompare();

    expect(screen.getByRole('table').querySelector('caption')?.textContent).toBe(
      'Al terminar, con la misma entrada',
    );
    expect(finalRow('comparaciones')).toEqual(['comparaciones', '3', '9']);
  });

  it('cada columna avanza por su cuenta, también con el teclado', () => {
    renderCompare();

    fireEvent.click(within(pane('Rápido')).getByRole('button', { name: 'Último paso' }));
    fireEvent.keyDown(screen.getByRole('group', { name: 'Visualización: Lento' }), {
      key: 'ArrowRight',
    });

    expect(within(pane('Rápido')).getByText('Paso 4 de 4')).toBeTruthy();
    expect(within(pane('Lento')).getByText('Paso 2 de 4')).toBeTruthy();
  });

  it('una entrada nueva regenera las dos ejecuciones y la tabla', () => {
    renderCompare();

    submit('6');

    expect(within(pane('Rápido')).getByText('Paso 1 de 7')).toBeTruthy();
    expect(within(pane('Lento')).getByText('Paso 1 de 7')).toBeTruthy();
    expect(finalRow('comparaciones')).toEqual(['comparaciones', '6', '36']);
  });

  it('si uno de los dos falla, explica el motivo y conserva ambas ejecuciones', () => {
    renderCompare();

    submit('9');

    expect(screen.getByRole('alert').textContent).toContain('más de 3 pasos');
    expect(within(pane('Rápido')).getByText('Paso 1 de 4')).toBeTruthy();
    expect(finalRow('comparaciones')).toEqual(['comparaciones', '3', '9']);
  });
});
