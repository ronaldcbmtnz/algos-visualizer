// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BASE_STEP_MS } from '@/core/usePlayback';
import { generateSteps } from './algorithm';
import Demo from './Demo';
import { maxInput } from './input';

const TOTAL = generateSteps(maxInput.initial).length;
const button = (name: string) => screen.getByRole('button', { name });
const counter = () => screen.getByText(/^Paso \d+ de \d+$/).textContent;
const narration = () => document.querySelector('[aria-live="polite"]')?.textContent ?? '';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Demo del máximo (T19): recorrido completo', () => {
  it('con el ratón: del primer al último paso, con el resultado al final', () => {
    render(<Demo />);
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);

    for (let k = 1; k < TOTAL; k++) fireEvent.click(button('Paso siguiente'));

    expect(counter()).toBe(`Paso ${TOTAL} de ${TOTAL}`);
    expect(narration()).toContain('Terminado: el máximo es 11, con 5 comparaciones (n = 6).');
    expect(button('Paso siguiente').getAttribute('aria-disabled')).toBe('true');
  });

  it('con el teclado: Fin, Inicio, flechas y Espacio desde el dibujo', () => {
    vi.useFakeTimers();
    render(<Demo />);
    const figure = screen.getByRole('group', { name: 'Visualización' });
    figure.focus();

    fireEvent.keyDown(figure, { key: 'End' });
    expect(counter()).toBe(`Paso ${TOTAL} de ${TOTAL}`);
    fireEvent.keyDown(figure, { key: 'ArrowLeft' });
    expect(counter()).toBe(`Paso ${TOTAL - 1} de ${TOTAL}`);
    fireEvent.keyDown(figure, { key: 'Home' });
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
    fireEvent.keyDown(figure, { key: 'ArrowRight' });
    expect(narration()).toContain('Comparamos A[1] = 9 con m = 4');

    fireEvent.keyDown(figure, { key: ' ' });
    expect(button('Pausar')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(BASE_STEP_MS);
    });
    expect(counter()).toBe(`Paso 3 de ${TOTAL}`);
    fireEvent.keyDown(figure, { key: ' ' });
    expect(button('Reproducir')).toBeTruthy();
  });

  it('con una entrada propia: la ejecución empieza de nuevo con esos datos', () => {
    render(<Demo />);

    fireEvent.change(screen.getByLabelText('Arreglo A'), { target: { value: '3, 1, 2' } });
    fireEvent.click(button('Aplicar'));
    fireEvent.click(button('Último paso'));

    expect(narration()).toContain('el máximo es 3, con 2 comparaciones (n = 3)');
  });

  it('el peor caso y la restauración del ejemplo funcionan desde los botones', () => {
    render(<Demo />);

    fireEvent.click(button('Peor caso'));
    expect(counter()).toBe('Paso 1 de 24');
    fireEvent.click(button('Restaurar'));
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
  });

  it('al comparar se ven las dos celdas en «comparando» y el arco «=?»', () => {
    render(<Demo />);
    fireEvent.click(button('Paso siguiente'));

    const figure = screen.getByRole('img');
    expect(figure.querySelectorAll('g[data-state="comparing"]')).toHaveLength(2);
    expect(figure.querySelector('[data-compare]')?.textContent).toBe('=?');
  });
});
