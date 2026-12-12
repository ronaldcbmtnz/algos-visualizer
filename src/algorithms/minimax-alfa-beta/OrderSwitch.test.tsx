// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { reorder } from './algorithm';
import { minimaxInput } from './input';
import OrderSwitch from './OrderSwitch';

afterEach(cleanup);

const EXAMPLE = minimaxInput.initial;
const button = (name: string) => screen.getByRole('button', { name });
const pressed = (name: string) => button(name).getAttribute('aria-pressed');
const status = () => screen.getByText(/^Ahora:/).textContent;

describe('OrderSwitch: el interruptor del orden de los hijos', () => {
  it('marca el orden actual y compara las hojas que mira α-β con el mínimo posible', () => {
    render(<OrderSwitch value={EXAMPLE} onChange={() => {}} />);

    expect(screen.getByRole('group', { name: 'Orden de los hijos' })).toBeTruthy();
    expect(pressed('Mejor jugada primero')).toBe('true');
    expect(pressed('Peor jugada primero')).toBe('false');
    expect(status()).toBe(
      'Ahora: cada jugador mira primero su mejor jugada. α-β mira 5 de 8 hojas; ' +
        'ningún algoritmo puede mirar menos de 5.',
    );
  });

  it('con el peor orden, α-β mira las 8 hojas', () => {
    render(<OrderSwitch value={reorder(EXAMPLE, 'worst')} onChange={() => {}} />);

    expect(pressed('Peor jugada primero')).toBe('true');
    expect(status()).toContain('α-β mira 8 de 8 hojas');
  });

  it('al pulsar un botón entrega el árbol reordenado', () => {
    const onChange = vi.fn();
    render(<OrderSwitch value={EXAMPLE} onChange={onChange} />);

    fireEvent.click(button('Peor jugada primero'));

    expect(onChange).toHaveBeenCalledWith(reorder(EXAMPLE, 'worst'));
  });

  it('con un orden propio no marca ningún botón', () => {
    render(
      <OrderSwitch
        value={{ branching: 2, leaves: [5, 2, 1, 8, 4, 3, 9, 6] }}
        onChange={() => {}}
      />,
    );

    expect(pressed('Mejor jugada primero')).toBe('false');
    expect(pressed('Peor jugada primero')).toBe('false');
    expect(status()).toContain('Ahora: el orden que escribiste.');
  });

  it('con una sola hoja habla en singular', () => {
    render(<OrderSwitch value={{ branching: 2, leaves: [7] }} onChange={() => {}} />);

    expect(status()).toContain('α-β mira 1 de 1 hoja; ningún algoritmo puede mirar menos de 1.');
  });
});
