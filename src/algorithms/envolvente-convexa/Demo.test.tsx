// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { generateSteps } from './algorithm';
import Demo from './Demo';
import { hullInput } from './input';
import { gridPointAt } from './PointsEditor';

const TOTAL = generateSteps(hullInput.initial).length;
const button = (name: string) => screen.getByRole('button', { name });
const counter = () => screen.getByText(/^Paso \d+ de \d+$/).textContent;
const narration = () => document.querySelector('[aria-live="polite"]')?.textContent ?? '';
const figure = () => screen.getByRole('img', { name: /puntos\. Cadena|Envolvente convexa de/ });
const editor = () => document.querySelector('svg[data-editor]') as SVGSVGElement;

afterEach(cleanup);

describe('Demo de la envolvente convexa: recorrido completo', () => {
  it('con el ratón: del primer al último paso, con la envolvente al final', () => {
    render(<Demo />);
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
    expect(narration()).toContain('Fase 1');

    for (let k = 1; k < TOTAL; k++) fireEvent.click(button('Paso siguiente'));

    expect(narration()).toContain('7 vértices (A B E H I G C)');
    expect(figure().querySelectorAll('g[data-state="accepted"]').length).toBeGreaterThanOrEqual(7);
  });

  it('con el teclado: Fin, Inicio y flechas desde el dibujo', () => {
    render(<Demo />);
    const group = screen.getByRole('group', { name: 'Visualización' });
    group.focus();

    fireEvent.keyDown(group, { key: 'End' });
    expect(counter()).toBe(`Paso ${TOTAL} de ${TOTAL}`);
    fireEvent.keyDown(group, { key: 'Home' });
    fireEvent.keyDown(group, { key: 'ArrowRight' });
    expect(narration()).toContain('la cadena inferior empieza en A');
  });

  it('al probar un giro: dos puntos en «comparando» y la recta de barrido', () => {
    render(<Demo />);
    const steps = generateSteps(hullInput.initial);
    const firstTest = steps.findIndex((s) => s.state.test !== null);
    for (let k = 0; k < firstTest; k++) fireEvent.click(button('Paso siguiente'));

    expect(narration()).toContain('gira a la izquierda?');
    expect(figure().querySelectorAll('g[data-state="comparing"]').length).toBeGreaterThanOrEqual(2);
    expect(figure().querySelector('[data-sweep]')).not.toBeNull();
  });

  it('el HTML del build ya trae el rótulo de cada punto, igual que en el navegador', () => {
    const html = renderToString(<Demo />);
    expect(html).toContain('<title>(2, 6): clic para quitarlo</title>');
    expect(html).not.toContain('<title></title>');
  });

  it('con el editor: quitar un punto con clic regenera la ejecución y actualiza el campo', () => {
    render(<Demo />);
    const point = editor().querySelector('[data-editor-point="0"]')!;

    fireEvent.click(point);

    expect((screen.getByLabelText('Puntos') as HTMLTextAreaElement).value).not.toContain('(2, 6)');
    expect(counter()).toBe(`Paso 1 de ${generateSteps(hullInput.initial.slice(1)).length}`);
  });

  it('el editor no deja bajar de 3 puntos y lo explica', () => {
    render(<Demo />);
    fireEvent.change(screen.getByLabelText('Puntos'), {
      target: { value: '(0, 0) (5, 0) (0, 5)' },
    });
    fireEvent.click(button('Aplicar'));

    fireEvent.click(editor().querySelector('[data-editor-point="0"]')!);

    expect(screen.getByText(/al menos 3 puntos/)).toBeTruthy();
  });

  it('el peor caso y la restauración funcionan desde los botones', () => {
    render(<Demo />);
    fireEvent.click(button('Peor caso'));
    expect(counter()).toBe(`Paso 1 de ${generateSteps(hullInput.worstCase!()).length}`);
    fireEvent.click(button('Restaurar'));
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
  });
});

describe('gridPointAt', () => {
  const rect = { left: 100, top: 50, width: 300, height: 300 };

  it('lleva un clic al nudo más cercano, con el eje y hacia arriba', () => {
    // Esquina inferior izquierda del área útil (margen de 16 px): el nudo (0, 0).
    expect(gridPointAt(100 + 16, 50 + 300 - 16, rect)).toEqual({ x: 0, y: 0 });
    // Esquina superior derecha: (20, 20).
    expect(gridPointAt(100 + 300 - 16, 50 + 16, rect)).toEqual({ x: 20, y: 20 });
  });

  it('se queda dentro de la rejilla aunque el clic caiga en el margen', () => {
    expect(gridPointAt(100, 50, rect)).toEqual({ x: 0, y: 20 });
  });
});
