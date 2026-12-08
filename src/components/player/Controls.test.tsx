// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Step } from '@/core/steps';
import { BASE_STEP_MS, usePlayback } from '@/core/usePlayback';
import Controls from './Controls';

/** Pasos de prueba: dos fases, «preparación» (pasos 0–1) y «búsqueda» (pasos 2–4). */
const STEPS: readonly Step<number>[] = [0, 1, 2, 3, 4].map((i) => ({
  state: i,
  line: null,
  narration: `Paso ${i}`,
  ...(i === 0 ? { phase: 'preparación' } : i === 2 ? { phase: 'búsqueda' } : {}),
}));

/** Los controles conectados al hook real, como en el reproductor. */
function Harness({ steps = STEPS }: { steps?: readonly Step<number>[] }) {
  const playback = usePlayback(steps);
  return <Controls playback={playback} />;
}

/** Botón por su nombre accesible. */
const button = (name: string) => screen.getByRole('button', { name });

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Controls', () => {
  it('muestra los controles en el orden de la guía visual, con nombres en español', () => {
    render(<Harness />);
    const names = screen
      .getAllByRole('button')
      .slice(0, 5)
      .map((b) => b.getAttribute('aria-label'));

    expect(names).toEqual([
      'Primer paso',
      'Paso anterior',
      'Reproducir',
      'Paso siguiente',
      'Último paso',
    ]);
    expect(screen.getByText('Paso 1 de 5')).toBeTruthy();
  });

  it('en el primer paso, «Primer paso» y «Paso anterior» están inactivos y no hacen nada (REQ-2.2)', () => {
    render(<Harness />);

    expect(button('Primer paso').getAttribute('aria-disabled')).toBe('true');
    expect(button('Paso anterior').getAttribute('aria-disabled')).toBe('true');
    expect(button('Paso siguiente').getAttribute('aria-disabled')).toBe('false');

    fireEvent.click(button('Paso anterior'));
    expect(screen.getByText('Paso 1 de 5')).toBeTruthy();
  });

  it('avanza, retrocede y va a los extremos; en el último paso «siguiente» queda inactivo', () => {
    render(<Harness />);

    fireEvent.click(button('Paso siguiente'));
    expect(screen.getByText('Paso 2 de 5')).toBeTruthy();
    fireEvent.click(button('Último paso'));
    expect(screen.getByText('Paso 5 de 5')).toBeTruthy();
    expect(button('Paso siguiente').getAttribute('aria-disabled')).toBe('true');
    expect(button('Último paso').getAttribute('aria-disabled')).toBe('true');

    fireEvent.click(button('Paso siguiente'));
    expect(screen.getByText('Paso 5 de 5')).toBeTruthy();
    fireEvent.click(button('Paso anterior'));
    expect(screen.getByText('Paso 4 de 5')).toBeTruthy();
    fireEvent.click(button('Primer paso'));
    expect(screen.getByText('Paso 1 de 5')).toBeTruthy();
  });

  it('un botón inactivo conserva el foco, así los atajos siguen funcionando', () => {
    render(<Harness />);
    const next = button('Paso siguiente');
    next.focus();

    fireEvent.click(button('Último paso'));
    expect(next.getAttribute('aria-disabled')).toBe('true');
    expect(next.hasAttribute('disabled')).toBe(false);
  });

  it('reproduce y pausa con el mismo botón, que cambia de nombre (REQ-2.4)', () => {
    render(<Harness />);

    fireEvent.click(button('Reproducir'));
    expect(button('Pausar')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(BASE_STEP_MS);
    });
    expect(screen.getByText('Paso 2 de 5')).toBeTruthy();

    fireEvent.click(button('Pausar'));
    expect(button('Reproducir')).toBeTruthy();
  });

  it('ofrece cuatro velocidades y marca la elegida', () => {
    render(<Harness />);
    const radios = screen.getAllByRole('radio');

    expect(radios.map((r) => r.parentElement?.textContent)).toEqual(['0,5×', '1×', '2×', '4×']);
    expect(screen.getByRole('radio', { name: '1×' })).toHaveProperty('checked', true);

    fireEvent.click(screen.getByRole('radio', { name: '4×' }));
    expect(screen.getByRole('radio', { name: '4×' })).toHaveProperty('checked', true);
    expect(screen.getByRole('radio', { name: '1×' })).toHaveProperty('checked', false);
  });

  describe('barra de progreso', () => {
    it('refleja el paso actual y lo anuncia como «Paso k de N»', () => {
      render(<Harness />);
      const bar = screen.getByRole('slider', { name: 'Progreso de la ejecución' });

      expect(bar).toHaveProperty('value', '0');
      expect(bar.getAttribute('aria-valuetext')).toBe('Paso 1 de 5');
    });

    it('al arrastrarla muestra el paso de esa posición y pausa la reproducción (REQ-2.3)', () => {
      render(<Harness />);
      fireEvent.click(button('Reproducir'));

      fireEvent.change(screen.getByRole('slider'), { target: { value: '3' } });
      expect(screen.getByText('Paso 4 de 5')).toBeTruthy();
      expect(button('Reproducir')).toBeTruthy();
    });

    it('marca dónde empieza cada fase y permite saltar a ella (REQ-2.7)', () => {
      render(<Harness />);
      const preparation = button('preparación');
      const search = button('búsqueda');

      expect(preparation.getAttribute('aria-current')).toBe('step');
      expect(search.getAttribute('aria-current')).toBeNull();

      fireEvent.click(search);
      expect(screen.getByText('Paso 3 de 5')).toBeTruthy();
      expect(button('búsqueda').getAttribute('aria-current')).toBe('step');
    });

    it('sin fases no muestra la lista de fases', () => {
      const steps = STEPS.map(({ state, line, narration }) => ({ state, line, narration }));
      render(<Harness steps={steps} />);

      expect(screen.queryByText('Fases:')).toBeNull();
    });
  });

  it('con un solo paso no se puede reproducir ni mover la barra', () => {
    render(<Harness steps={STEPS.slice(0, 1)} />);

    expect(button('Reproducir').getAttribute('aria-disabled')).toBe('true');
    expect(screen.getByRole('slider')).toHaveProperty('disabled', true);
    expect(screen.getByText('Paso 1 de 1')).toBeTruthy();
  });
});
