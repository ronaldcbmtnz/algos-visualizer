// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { KeyboardEvent } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useKeyboard, type KeyboardControls } from './useKeyboard';

/** Controles falsos que registran cada llamada. */
function makeControls() {
  return { next: vi.fn(), prev: vi.fn(), first: vi.fn(), last: vi.fn(), toggle: vi.fn() };
}

/** Comprueba que no se llamó a ningún control. */
function expectNothingCalled(controls: ReturnType<typeof makeControls>) {
  for (const control of Object.values(controls)) expect(control).not.toHaveBeenCalled();
}

/** Un reproductor mínimo con los elementos que pueden tener el foco. */
function Player({ controls }: { controls: KeyboardControls }) {
  const onKeyDown = useKeyboard(controls);
  const swallow = (event: KeyboardEvent) => event.preventDefault();
  return (
    <>
      <div data-testid="player" tabIndex={0} onKeyDown={onKeyDown}>
        <button type="button">Paso siguiente</button>
        <input aria-label="Texto" />
        <textarea aria-label="Notas" />
        <select aria-label="Velocidad">
          <option>1×</option>
        </select>
        <div data-testid="editable" contentEditable suppressContentEditableWarning>
          abc
        </div>
        <button type="button" role="tab" aria-selected="true">
          Python
        </button>
        <button type="button" onKeyDown={swallow}>
          Ya atendido
        </button>
      </div>
      <button type="button">Fuera del reproductor</button>
    </>
  );
}

afterEach(cleanup);

describe('useKeyboard', () => {
  it.each([
    ['ArrowLeft', 'prev'],
    ['ArrowRight', 'next'],
    [' ', 'toggle'],
    ['Home', 'first'],
    ['End', 'last'],
  ] as const)('«%s» llama a %s y evita la acción por defecto (REQ-2.6)', (key, action) => {
    const controls = makeControls();
    render(<Player controls={controls} />);

    const notPrevented = fireEvent.keyDown(screen.getByTestId('player'), { key });

    expect(controls[action]).toHaveBeenCalledOnce();
    expect(notPrevented).toBe(false);
  });

  it.each(['Texto', 'Notas', 'Velocidad'])('deja las teclas al campo «%s» (REQ-2.6)', (label) => {
    const controls = makeControls();
    render(<Player controls={controls} />);
    const field = screen.getByLabelText(label);

    for (const key of ['ArrowLeft', 'ArrowRight', ' ', 'Home', 'End']) {
      expect(fireEvent.keyDown(field, { key })).toBe(true);
    }
    expectNothingCalled(controls);
  });

  it('deja las teclas al texto editable', () => {
    const controls = makeControls();
    render(<Player controls={controls} />);

    fireEvent.keyDown(screen.getByTestId('editable'), { key: 'ArrowRight' });
    expectNothingCalled(controls);
  });

  it('en un botón, Espacio lo pulsa a él, pero las flechas mueven el reproductor', () => {
    const controls = makeControls();
    render(<Player controls={controls} />);
    const button = screen.getByRole('button', { name: 'Paso siguiente' });

    expect(fireEvent.keyDown(button, { key: ' ' })).toBe(true);
    expect(controls.toggle).not.toHaveBeenCalled();

    fireEvent.keyDown(button, { key: 'ArrowRight' });
    expect(controls.next).toHaveBeenCalledOnce();
  });

  it('deja las flechas, Inicio y Fin a las pestañas, que navegan con ellas', () => {
    const controls = makeControls();
    render(<Player controls={controls} />);
    const tab = screen.getByRole('tab', { name: 'Python' });

    for (const key of ['ArrowLeft', 'ArrowRight', 'Home', 'End']) fireEvent.keyDown(tab, { key });
    expectNothingCalled(controls);
  });

  it.each([
    { key: 'ArrowLeft', altKey: true },
    { key: 'Home', ctrlKey: true },
    { key: ' ', shiftKey: true },
    { key: 'ArrowRight', metaKey: true },
  ])('ignora las combinaciones con modificadores: %o', (init) => {
    const controls = makeControls();
    render(<Player controls={controls} />);

    expect(fireEvent.keyDown(screen.getByTestId('player'), init)).toBe(true);
    expectNothingCalled(controls);
  });

  it('ignora otras teclas', () => {
    const controls = makeControls();
    render(<Player controls={controls} />);

    for (const key of ['a', 'Enter', 'ArrowUp', 'Escape']) {
      fireEvent.keyDown(screen.getByTestId('player'), { key });
    }
    expectNothingCalled(controls);
  });

  it('ignora las teclas que ya atendió un elemento de dentro', () => {
    const controls = makeControls();
    render(<Player controls={controls} />);

    fireEvent.keyDown(screen.getByRole('button', { name: 'Ya atendido' }), { key: 'ArrowRight' });
    expectNothingCalled(controls);
  });

  it('no responde a las teclas pulsadas fuera del reproductor', () => {
    const controls = makeControls();
    render(<Player controls={controls} />);

    fireEvent.keyDown(screen.getByRole('button', { name: 'Fuera del reproductor' }), {
      key: 'ArrowRight',
    });
    expectNothingCalled(controls);
  });
});
