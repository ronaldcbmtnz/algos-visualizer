// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { generateSteps } from './algorithm';
import Demo from './Demo';
import { huffmanInput } from './input';

const TOTAL = generateSteps(huffmanInput.initial).length;
const button = (name: string) => screen.getByRole('button', { name });
const counter = () => screen.getByText(/^Paso \d+ de \d+$/).textContent;
const narration = () =>
  document.querySelector('[aria-live="polite"][aria-atomic="true"]')?.textContent ?? '';
const figure = () => screen.getAllByRole('img')[0]!;
const marked = (state: string) => figure().querySelectorAll(`[data-state="${state}"]`).length;

/** Avanza hasta el paso `n` (contando desde 1) con el botón «Paso siguiente». */
function goTo(n: number) {
  for (let k = 1; k < n; k++) fireEvent.click(button('Paso siguiente'));
}

afterEach(cleanup);

describe('Demo de Huffman: recorrido completo', () => {
  it('con el ratón: del primer al último paso, con los bits del texto codificado', () => {
    render(<Demo />);
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
    expect(narration()).toContain('Fase 1: construimos el árbol');
    // Las 8 hojas, con su símbolo debajo.
    expect(figure().querySelectorAll('[data-symbol]')).toHaveLength(8);

    goTo(TOTAL);

    expect(counter()).toBe(`Paso ${TOTAL} de ${TOTAL}`);
    expect(narration()).toContain('«ferrocarril» ocupa 31 bits');
    expect(figure().textContent).toContain('1010');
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
    expect(narration()).toContain(
      'Sacamos de la cola los dos árboles de menor frecuencia: «f» (1) y «e» (1)',
    );
  });

  it('al fusionar: los dos que salen y el nodo nuevo en «actual»; la cola en «frontera»', () => {
    render(<Demo />);
    goTo(2); // salen «f» y «e»
    expect(marked('current')).toBe(2);
    expect(marked('frontier')).toBe(6);

    goTo(2); // el nodo nuevo, con sus dos aristas
    expect(marked('current')).toBe(3);
    expect(marked('frontier')).toBe(6);
  });

  it('al leer un código: el camino en «aceptado» y su fila de la tabla en «actual»', () => {
    render(<Demo />);
    goTo(20); // el código de «r»: 11

    expect(narration()).toContain('«r»: derecha (1), derecha (1) → 11');
    // La raíz, el nodo de 7 y la hoja «r», con sus dos aristas.
    expect(marked('accepted')).toBe(5);
    // Las tres celdas de la fila de «r».
    expect(marked('current')).toBe(3);
  });

  it('con una entrada propia: la ejecución empieza de nuevo con ese texto', () => {
    render(<Demo />);

    fireEvent.change(screen.getByLabelText('Texto a comprimir'), {
      target: { value: 'abracadabra' },
    });
    fireEvent.click(button('Aplicar'));
    fireEvent.click(button('Último paso'));

    expect(narration()).toContain('«abracadabra» ocupa 23 bits');
  });

  it('una entrada inválida muestra el error junto al campo y conserva la ejecución', () => {
    render(<Demo />);

    fireEvent.change(screen.getByLabelText('Texto a comprimir'), {
      target: { value: 'abcdefghijk' },
    });
    fireEvent.click(button('Aplicar'));

    expect(screen.getByText(/Como máximo 10 símbolos distintos/)).toBeTruthy();
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
  });

  it('el peor caso y la restauración del ejemplo funcionan desde los botones', () => {
    render(<Demo />);

    fireEvent.click(button('Peor caso'));
    expect(counter()).toBe(`Paso 1 de ${generateSteps(huffmanInput.worstCase!()).length}`);
    fireEvent.click(button('Restaurar'));
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
  });
});
