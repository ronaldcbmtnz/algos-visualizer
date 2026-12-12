// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import Demo from './Demo';

afterEach(cleanup);

describe('Demo de Miller–Rabin', () => {
  it('muestra la fila 2047 del mapa y anuncia la región desplazable', () => {
    render(<Demo />);
    expect(screen.getByRole('region', { name: /^mapa de testigos;/i })).toBeTruthy();
    expect(screen.getByText(/2047 · compuesto/)).toBeTruthy();
    expect(screen.getByText(/^Paso 1 de \d+$/)).toBeTruthy();
  });
});
