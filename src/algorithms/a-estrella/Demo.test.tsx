// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { generateSteps } from './algorithm';
import Comparison from './Comparison';
import Demo from './Demo';
import { aStarInput, INITIAL_GRID } from './input';

const TOTAL = generateSteps(aStarInput.initial).length;
const button = (name: string) => screen.getByRole('button', { name });
const counter = () => screen.getByText(/^Paso \d+ de \d+$/).textContent;
const narration = () => document.querySelector('[aria-live="polite"]')?.textContent ?? '';
const figure = () => screen.getByRole('img', { name: /valor de f/ });

afterEach(cleanup);

describe('Demo de A*', () => {
  it('con el ratón: del primer al último paso, con el camino al final', () => {
    render(<Demo />);
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
    expect(narration()).toContain('h = 4');

    for (let k = 1; k < TOTAL; k++) fireEvent.click(button('Paso siguiente'));

    expect(counter()).toBe(`Paso ${TOTAL} de ${TOTAL}`);
    expect(narration()).toContain('camino de 8 pasos');
    expect(figure().querySelector('[data-path]')).not.toBeNull();
  });

  it('con el teclado: Fin, Inicio y flechas desde el dibujo', () => {
    render(<Demo />);
    const group = screen.getByRole('group', { name: 'Visualización' });
    group.focus();

    fireEvent.keyDown(group, { key: 'End' });
    expect(counter()).toBe(`Paso ${TOTAL} de ${TOTAL}`);
    fireEvent.keyDown(group, { key: 'Home' });
    fireEvent.keyDown(group, { key: 'ArrowRight' });
    expect(narration()).toContain('Sacamos de la frontera la casilla de menor f: (2, 1)');
  });

  it('al elegir otra heurística se regenera la ejecución y se actualiza el campo', () => {
    render(<Demo />);
    expect(button('Usar Manhattan').getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(button('Usar h = 0'));

    expect(button('Usar h = 0').getAttribute('aria-pressed')).toBe('true');
    expect((screen.getByLabelText('Heurística') as HTMLInputElement).value).toBe('h = 0');
    const steps = generateSteps({ grid: INITIAL_GRID, heuristic: 'cero' }).length;
    expect(counter()).toBe(`Paso 1 de ${steps}`);
  });

  it('un clic en la rejilla quita un muro; en S avisa y no cambia nada', () => {
    render(<Demo />);
    const cell = (id: string) => document.querySelector(`[data-editor] [data-cell="${id}"]`)!;

    fireEvent.click(cell('2,3'));
    expect((screen.getByLabelText('Mapa') as HTMLTextAreaElement).value).toContain('.S...G.');
    fireEvent.click(cell('2,1'));
    expect(screen.getByRole('alert').textContent).toContain('no pueden ser muros');
  });
});

describe('Comparación con Dijkstra', () => {
  it('muestra los contadores finales de los dos con el mismo mapa', () => {
    render(<Comparison />);
    const row = screen.getByRole('rowheader', { name: 'casillas expandidas' }).closest('tr')!;
    expect([...row.querySelectorAll('td')].map((td) => td.textContent)).toEqual(['13', '30']);
  });
});
