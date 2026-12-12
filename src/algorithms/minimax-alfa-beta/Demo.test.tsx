// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { generateSteps, reorder } from './algorithm';
import Demo from './Demo';
import { minimaxInput } from './input';

const EXAMPLE = minimaxInput.initial;
const TOTAL = generateSteps(EXAMPLE).length;
const button = (name: string) => screen.getByRole('button', { name });
const counter = () => screen.getByText(/^Paso \d+ de \d+$/).textContent;
// La narración es la región viva «atómica»; la línea de estado del interruptor es otra.
const narration = () =>
  document.querySelector('[aria-live="polite"][aria-atomic="true"]')?.textContent ?? '';
const figure = () => screen.getAllByRole('img')[0]!;
const marked = (state: string) => figure().querySelectorAll(`[data-state="${state}"]`).length;

/** Avanza hasta el paso `n` (contando desde 1) con el botón «Paso siguiente». */
function goTo(n: number) {
  for (let k = 1; k < n; k++) fireEvent.click(button('Paso siguiente'));
}

afterEach(cleanup);

describe('Demo de minimax con poda α-β: recorrido completo', () => {
  it('con el ratón: del primer al último paso, con el valor del juego y el camino principal', () => {
    render(<Demo />);
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
    expect(narration()).toContain('Empezamos en la raíz, A (MAX)');

    goTo(TOTAL);

    expect(counter()).toBe(`Paso ${TOTAL} de ${TOTAL}`);
    expect(narration()).toContain('el valor del juego es 5');
    // El camino principal A → B → D → hoja 0: 4 nodos y 3 aristas con trazo doble.
    expect(marked('accepted')).toBe(7);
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
    expect(narration()).toContain('Entramos en B (MIN) con la ventana (−∞, +∞)');
  });

  it('cada nodo de la pila de llamadas muestra su ventana α/β', () => {
    render(<Demo />);
    goTo(9); // entra en E (MAX) con la ventana (−∞, 5)

    const windows = [...figure().querySelectorAll('[data-window]')];
    expect(windows.map((w) => w.getAttribute('data-window'))).toEqual(['A', 'B', 'E']);
    expect(windows[2]!.textContent).toBe('α −∞β 5');
  });

  it('el hijo que devuelve su valor y su arista se ven en «comparando»', () => {
    render(<Demo />);
    goTo(5); // la hoja 0 devuelve 5 a D

    expect(narration()).toContain('La hoja 0 devuelve 5');
    expect(marked('comparing')).toBe(2);
  });

  it('las ramas podadas se ven como descartadas: 1 hoja en E y el subárbol de G en C', () => {
    render(<Demo />);
    goTo(12);
    expect(narration()).toContain('Poda: α = 8 ≥ β = 5');
    expect(marked('discarded')).toBe(2); // la hoja 3 y su arista

    goTo(22 - 12 + 1);
    expect(narration()).toContain('Poda: β = 4 ≤ α = 5');
    expect(marked('discarded')).toBe(8); // además G, las hojas 6 y 7 y sus tres aristas
  });

  it('el interruptor reordena el árbol, reescribe el campo «Hojas» y reinicia la ejecución', () => {
    render(<Demo />);
    goTo(6);

    fireEvent.click(button('Peor jugada primero'));

    const worst = reorder(EXAMPLE, 'worst');
    expect((screen.getByLabelText('Hojas') as HTMLInputElement).value).toBe(
      minimaxInput.format(worst)['leaves'],
    );
    expect(counter()).toBe(`Paso 1 de ${generateSteps(worst).length}`);
    fireEvent.click(button('Último paso'));
    expect(narration()).toContain('α-β evaluó 8 de 8 hojas');
  });

  it('una entrada inválida muestra el error junto al campo y conserva la ejecución', () => {
    render(<Demo />);

    fireEvent.change(screen.getByLabelText('Hojas'), { target: { value: '1, 2, 3' } });
    fireEvent.click(button('Aplicar'));

    expect(screen.getByText(/hacen falta 1, 2, 4, 8 o 16 hojas/)).toBeTruthy();
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
  });

  it('el peor caso y la restauración del ejemplo funcionan desde los botones', () => {
    render(<Demo />);

    fireEvent.click(button('Peor caso'));
    expect(counter()).toBe(`Paso 1 de ${generateSteps(minimaxInput.worstCase!()).length}`);
    fireEvent.click(button('Restaurar'));
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);
  });
});
