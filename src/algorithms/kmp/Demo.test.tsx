// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { generateSteps } from './algorithm';
import Demo from './Demo';
import { kmpInput } from './input';

const TOTAL = generateSteps(kmpInput.initial).length;
const button = (name: string) => screen.getByRole('button', { name });
const counter = () => screen.getByText(/^Paso \d+ de \d+$/).textContent;
const narration = () => document.querySelector('[aria-live="polite"]')?.textContent ?? '';
const figure = () => screen.getByRole('img');

afterEach(cleanup);

describe('Demo de KMP: recorrido completo', () => {
  it('con el ratón: del primer al último paso, con las apariciones al final', () => {
    render(<Demo />);
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
    expect(narration()).toContain('Fase 1');

    for (let k = 1; k < TOTAL; k++) fireEvent.click(button('Paso siguiente'));

    expect(counter()).toBe(`Paso ${TOTAL} de ${TOTAL}`);
    expect(narration()).toContain('3 apariciones (posiciones 0, 2 y 8)');
    // Al final, las letras de las apariciones (0–6 y 8–12) en «aceptado».
    expect(figure().querySelectorAll('g[data-state="accepted"]').length).toBe(12);
  });

  it('con el teclado: Fin, Inicio y flechas desde el dibujo', () => {
    render(<Demo />);
    const group = screen.getByRole('group', { name: 'Visualización' });
    group.focus();

    fireEvent.keyDown(group, { key: 'End' });
    expect(counter()).toBe(`Paso ${TOTAL} de ${TOTAL}`);
    fireEvent.keyDown(group, { key: 'Home' });
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
    fireEvent.keyDown(group, { key: 'ArrowRight' });
    expect(narration()).toContain('Comparamos P[1] = «b» con P[0] = «a»');
  });

  it('al comparar: las dos celdas en «comparando» y el arco «=?»', () => {
    render(<Demo />);
    fireEvent.click(button('Paso siguiente'));

    expect(figure().querySelectorAll('g[data-state="comparing"]')).toHaveLength(2);
    expect(figure().querySelector('[data-compare]')?.textContent).toBe('=?');
  });

  it('con una entrada propia: la ejecución empieza de nuevo con esos datos', () => {
    render(<Demo />);

    fireEvent.change(screen.getByLabelText('Texto T'), { target: { value: 'aabaa' } });
    fireEvent.change(screen.getByLabelText('Patrón P'), { target: { value: 'aa' } });
    fireEvent.click(button('Aplicar'));
    fireEvent.click(button('Último paso'));

    expect(narration()).toContain('2 apariciones (posiciones 0 y 3)');
  });

  it('una entrada inválida muestra el error junto al campo y conserva la ejecución', () => {
    render(<Demo />);

    fireEvent.change(screen.getByLabelText('Patrón P'), { target: { value: 'a b' } });
    fireEvent.click(button('Aplicar'));

    expect(screen.getByText(/sobran espacios/)).toBeTruthy();
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
  });

  it('el peor caso y la restauración del ejemplo funcionan desde los botones', () => {
    render(<Demo />);

    fireEvent.click(button('Peor caso'));
    expect(counter()).toBe(`Paso 1 de ${generateSteps(kmpInput.worstCase!()).length}`);
    fireEvent.click(button('Restaurar'));
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
  });

  it('las apariciones encontradas llevan el fondo de marcador «pista»', () => {
    render(<Demo />);
    const steps = generateSteps(kmpInput.initial);
    const afterFirst = steps.findIndex((s) => s.state.matches.length === 1 && !s.state.full);
    for (let k = 0; k < afterFirst; k++) fireEvent.click(button('Paso siguiente'));

    expect(figure().querySelectorAll('[data-marker]').length).toBeGreaterThanOrEqual(1);
  });
});
