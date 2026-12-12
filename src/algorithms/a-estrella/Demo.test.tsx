// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import Demo from './Demo';

afterEach(cleanup);

describe('Demo de A*', () => {
  it('permite elegir una heurística y muestra su comparación en el mapa actual', () => {
    render(<Demo />);
    const manhattan = screen.getByRole('button', { name: 'Usar Manhattan' });
    const zero = screen.getByRole('button', { name: 'Usar h = 0' });
    expect(manhattan.getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(zero);

    expect(zero.getAttribute('aria-pressed')).toBe('true');
    expect(manhattan.getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByText('Casillas expandidas')).toBeTruthy();
  });
});
