// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { generateSteps } from './algorithm';
import Comparison from './Comparison';
import Demo from './Demo';
import { millerRabinInput } from './input';
import WitnessMap, { liarsOf, MAP_NUMBERS } from './WitnessMap';

const TOTAL = generateSteps(millerRabinInput.initial).length;
const button = (name: string) => screen.getByRole('button', { name });
const counter = () => screen.getByText(/^Paso \d+ de \d+$/).textContent;
const narration = () => document.querySelector('[aria-live="polite"]')?.textContent ?? '';
const figure = () => screen.getByRole('img', { name: /^Miller-Rabin con n/ });

afterEach(cleanup);

describe('Demo de Miller-Rabin', () => {
  it('con el ratón: del primer al último paso, con el testigo al final', () => {
    render(<Demo />);
    expect(counter()).toBe(`Paso 1 de ${TOTAL}`);

    for (let k = 1; k < TOTAL; k++) fireEvent.click(button('Paso siguiente'));

    expect(narration()).toContain('2 es un testigo y 561 es compuesto');
    expect(figure().getAttribute('aria-label')).toContain('263, 166, 67, 1');
    // La base 2 y el último residuo, en «conflicto»; la base 50, en «aceptado».
    expect(figure().querySelectorAll('g[data-state="conflict"]')).toHaveLength(2);
    expect(figure().querySelectorAll('g[data-state="accepted"]')).toHaveLength(1);
  });

  it('con el teclado: Fin, Inicio y flechas desde el dibujo', () => {
    render(<Demo />);
    const group = screen.getByRole('group', { name: 'Visualización' });
    group.focus();

    fireEvent.keyDown(group, { key: 'End' });
    expect(counter()).toBe(`Paso ${TOTAL} de ${TOTAL}`);
    fireEvent.keyDown(group, { key: 'Home' });
    fireEvent.keyDown(group, { key: 'ArrowRight' });
    expect(narration()).toContain('Probamos a = 50');
  });

  it('con un par se resuelve en un paso, aunque queden bases escritas', () => {
    render(<Demo />);
    fireEvent.change(screen.getByLabelText('Número n'), { target: { value: '100' } });
    fireEvent.click(button('Aplicar'));

    expect(counter()).toBe('Paso 1 de 1');
    expect(narration()).toContain('100 es par');
  });
});

describe('Comparación con la división de prueba', () => {
  it('muestra los contadores finales de los dos', () => {
    render(<Comparison />);
    const cells = (name: string) =>
      [...screen.getByRole('rowheader', { name }).closest('tr')!.querySelectorAll('td')].map(
        (td) => td.textContent,
      );
    expect(cells('multiplicaciones')[0]).toBe('19');
    expect(cells('divisiones')[1]).toBe('50');
  });
});

describe('Mapa de testigos', () => {
  it('marca cada base mentirosa, y solo esas', () => {
    render(<WitnessMap />);
    const map = screen.getByRole('img', { name: /^Mapa de testigos/ });
    const liars = MAP_NUMBERS.reduce((total, n) => total + liarsOf(n).length, 0);
    expect(map.querySelectorAll('[data-kind="liar"]')).toHaveLength(liars);
  });
});
