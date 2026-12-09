// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type * as randomModule from '@/lib/random';
import { randomInt } from '@/lib/random';
import ComplexityPlot from './ComplexityPlot';
import type { PlotFamily } from './experiment';

vi.mock('@/lib/random', async (importOriginal) => ({
  ...(await importOriginal<typeof randomModule>()),
  freshSeed: () => 999,
}));

afterEach(cleanup);

// Constantes de módulo: el componente las usa en useMemo y deben conservar su identidad.
const measure = (n: number) => n;
const SIZES = [10, 20, 30];
const FAMILIES: readonly PlotFamily<number>[] = [
  { label: 'Exacta', make: (n) => n, theory: { label: 'n', f: (n) => n } },
  {
    label: 'Aleatoria',
    make: (n, random) => randomInt(random, 0, n),
    theory: { label: 'n/2', f: (n) => n / 2 },
    trials: 4,
  },
  { label: 'Doble', make: (n) => 2 * n, theory: { label: 'n', f: (n) => n } },
];

function renderPlot() {
  return render(
    <ComplexityPlot
      title="Operaciones frente a n"
      operation="operaciones"
      measure={measure}
      sizes={SIZES}
      families={FAMILIES}
    />,
  );
}

/** Filas de la tabla de datos: [n, medido, teoría]. */
function tableRows(): string[][] {
  const table = screen.getByRole('table');
  return within(table)
    .getAllByRole('row')
    .slice(1)
    .map((row) => [...row.querySelectorAll('th, td')].map((cell) => cell.textContent ?? ''));
}

describe('ComplexityPlot', () => {
  it('mide cada tamaño junto a la teoría y lo deja también en una tabla (REQ-6.2)', () => {
    renderPlot();

    expect(tableRows()).toEqual([
      ['10', '10', '10'],
      ['20', '20', '20'],
      ['30', '30', '30'],
    ]);
    expect(screen.getByRole('list', { name: 'Leyenda' }).textContent).toContain('teoría (n)');
  });

  it('la medida es una línea continua con puntos y la teoría, una referencia discontinua', () => {
    const { container } = renderPlot();

    expect(container.querySelector('[data-series="measured"]')?.getAttribute('stroke')).toBe(
      'var(--primary)',
    );
    expect(
      container.querySelector('[data-series="theory"]')?.getAttribute('stroke-dasharray'),
    ).toBe('6 5');
    expect(container.querySelectorAll('circle[r="4"]')).toHaveLength(3);
  });

  it('al elegir otra familia de entradas se vuelve a medir', () => {
    renderPlot();

    fireEvent.click(screen.getByRole('radio', { name: 'Doble' }));

    expect(tableRows()[2]).toEqual(['30', '60', '30']);
  });

  it('solo las familias aleatorias ofrecen «Otras entradas aleatorias», que cambia la medida', () => {
    renderPlot();
    expect(screen.queryByRole('button', { name: 'Otras entradas aleatorias' })).toBeNull();

    fireEvent.click(screen.getByRole('radio', { name: 'Aleatoria' }));
    const before = tableRows();
    fireEvent.click(screen.getByRole('button', { name: 'Otras entradas aleatorias' }));

    expect(tableRows()).not.toEqual(before);
    expect(screen.getByRole('list', { name: 'Leyenda' }).textContent).toContain(
      'promedio de 4 entradas',
    );
  });

  it('con el teclado, la guía recorre los tamaños y anuncia los valores', () => {
    const { container } = renderPlot();
    const plot = screen.getByRole('img');

    fireEvent.focus(plot);
    expect(container.querySelector('[data-tooltip]')?.textContent).toContain('n = 30');

    fireEvent.keyDown(plot, { key: 'ArrowLeft' });
    expect(container.querySelector('[data-tooltip]')?.textContent).toContain('n = 20');
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toBe(
      'n = 20: medido 20, teoría (n) 20.',
    );

    fireEvent.keyDown(plot, { key: 'Home' });
    expect(container.querySelector('[data-tooltip]')?.textContent).toContain('n = 10');
    fireEvent.keyDown(plot, { key: 'Escape' });
    expect(container.querySelector('[data-tooltip]')).toBeNull();
  });

  it('pone etiquetas al final de las líneas solo si no se solapan', () => {
    const { container } = renderPlot();
    // «Exacta»: medida y teoría coinciden, así que no hay etiquetas finales.
    expect([...container.querySelectorAll('svg text')].map((t) => t.textContent)).not.toContain(
      'medido',
    );

    fireEvent.click(screen.getByRole('radio', { name: 'Doble' }));
    expect([...container.querySelectorAll('svg text')].map((t) => t.textContent)).toContain(
      'medido',
    );
  });
});
