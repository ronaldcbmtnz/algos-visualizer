// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { InputSpec } from '@/core/input';
import InputPanel from './InputPanel';

interface Search {
  text: string;
  pattern: string;
}

/** Especificación de prueba con dos campos, como la de KMP. */
function makeSpec(overrides: Partial<InputSpec<Search>> = {}): InputSpec<Search> {
  return {
    fields: [
      { id: 'text', label: 'Texto', hint: 'Solo letras minúsculas.' },
      { id: 'pattern', label: 'Patrón' },
    ],
    initial: { text: 'abab', pattern: 'ab' },
    limits: 'Texto de hasta 20 letras.',
    parse(raw) {
      const text = raw['text'] ?? '';
      const pattern = raw['pattern'] ?? '';
      if (pattern === '') {
        return { ok: false, field: 'pattern', error: 'El patrón no puede estar vacío.' };
      }
      if (text.length > 20) return { ok: false, error: 'El texto tiene más de 20 letras.' };
      return { ok: true, value: { text, pattern } };
    },
    format: (value) => ({ text: value.text, pattern: value.pattern }),
    random: vi.fn(() => ({ text: 'zzz', pattern: 'z' })),
    worstCase: () => ({ text: 'aaaa', pattern: 'aab' }),
    ...overrides,
  };
}

/** Campo por su etiqueta. */
const field = (label: string) => screen.getByLabelText(label) as HTMLInputElement;
const button = (name: string) => screen.getByRole('button', { name });

afterEach(cleanup);

describe('InputPanel', () => {
  it('muestra un campo por cada entrada, con su ayuda, y los límites (REQ-3.1, REQ-3.3)', () => {
    render(<InputPanel spec={makeSpec()} onSubmit={() => null} />);

    expect(field('Texto').value).toBe('abab');
    expect(field('Patrón').value).toBe('ab');
    expect(field('Texto').getAttribute('aria-describedby')).toContain('ayuda');
    expect(screen.getByText('Solo letras minúsculas.')).toBeTruthy();
    expect(screen.getByText('Texto de hasta 20 letras.')).toBeTruthy();
  });

  it('al aplicar una entrada válida la entrega ya convertida', () => {
    const onSubmit = vi.fn(() => null);
    render(<InputPanel spec={makeSpec()} onSubmit={onSubmit} />);

    fireEvent.change(field('Texto'), { target: { value: 'abcab' } });
    fireEvent.click(button('Aplicar'));

    expect(onSubmit).toHaveBeenCalledWith({ text: 'abcab', pattern: 'ab' });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('una entrada inválida se explica junto a su campo y no se entrega (REQ-3.4)', () => {
    const onSubmit = vi.fn(() => null);
    render(<InputPanel spec={makeSpec()} onSubmit={onSubmit} />);

    fireEvent.change(field('Patrón'), { target: { value: '' } });
    fireEvent.click(button('Aplicar'));

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('El patrón no puede estar vacío.');
    expect(field('Patrón').getAttribute('aria-invalid')).toBe('true');
    expect(field('Patrón').getAttribute('aria-describedby')).toContain(alert.id);
    expect(field('Texto').getAttribute('aria-invalid')).toBe('false');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('un error sin campo va bajo el formulario, y al corregir el campo desaparece su error', () => {
    render(<InputPanel spec={makeSpec()} onSubmit={() => null} />);

    fireEvent.change(field('Texto'), { target: { value: 'a'.repeat(21) } });
    fireEvent.click(button('Aplicar'));
    expect(screen.getByRole('alert').textContent).toContain('más de 20 letras');

    fireEvent.change(field('Patrón'), { target: { value: '' } });
    fireEvent.click(button('Aplicar'));
    expect(screen.getByRole('alert').textContent).toContain('vacío');
    fireEvent.change(field('Patrón'), { target: { value: 'b' } });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('si el reproductor rechaza la entrada (p. ej., demasiados pasos), muestra su motivo', () => {
    render(<InputPanel spec={makeSpec()} onSubmit={() => 'Demasiados pasos.'} />);

    fireEvent.click(button('Aplicar'));
    expect(screen.getByRole('alert').textContent).toContain('Demasiados pasos.');
  });

  it('«Ejemplo aleatorio» pone el ejemplo en los campos y lo usa con una semilla (REQ-3.2)', () => {
    const spec = makeSpec();
    const onSubmit = vi.fn(() => null);
    render(<InputPanel spec={spec} onSubmit={onSubmit} />);

    fireEvent.click(button('Ejemplo aleatorio'));

    expect(spec.random).toHaveBeenCalledWith(expect.any(Number));
    expect(field('Texto').value).toBe('zzz');
    expect(onSubmit).toHaveBeenCalledWith({ text: 'zzz', pattern: 'z' });
  });

  it('«Peor caso» aparece solo si el algoritmo lo tiene (REQ-3.2)', () => {
    const onSubmit = vi.fn(() => null);
    const { unmount } = render(<InputPanel spec={makeSpec()} onSubmit={onSubmit} />);

    fireEvent.click(button('Peor caso'));
    expect(field('Patrón').value).toBe('aab');
    expect(onSubmit).toHaveBeenCalledWith({ text: 'aaaa', pattern: 'aab' });
    unmount();

    const withoutWorst = makeSpec();
    delete withoutWorst.worstCase;
    render(<InputPanel spec={withoutWorst} onSubmit={() => null} />);
    expect(screen.queryByRole('button', { name: 'Peor caso' })).toBeNull();
  });

  it('«Restaurar» vuelve al ejemplo original con un solo clic (REQ-3.5)', () => {
    const onSubmit = vi.fn(() => null);
    render(<InputPanel spec={makeSpec()} onSubmit={onSubmit} />);

    fireEvent.change(field('Texto'), { target: { value: 'xyz' } });
    fireEvent.click(button('Restaurar'));

    expect(field('Texto').value).toBe('abab');
    expect(onSubmit).toHaveBeenLastCalledWith({ text: 'abab', pattern: 'ab' });
  });

  it('admite campos de varias líneas', () => {
    const spec = makeSpec({
      fields: [
        { id: 'text', label: 'Texto', multiline: true },
        { id: 'pattern', label: 'Patrón' },
      ],
    });
    render(<InputPanel spec={spec} onSubmit={() => null} />);

    expect(field('Texto').tagName).toBe('TEXTAREA');
  });
});
