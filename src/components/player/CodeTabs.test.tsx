// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import CodeTabs from './CodeTabs';

afterEach(cleanup);

/** Las pestañas con un pseudocódigo y un Python mínimos. */
function renderTabs() {
  return render(<CodeTabs pseudocode={<p>pseudo</p>} python={<pre>def max_of(a): ...</pre>} />);
}

/** Panel visible en este momento. */
const visiblePanel = () => screen.getByRole('tabpanel');

describe('CodeTabs', () => {
  it('sin Python muestra solo el pseudocódigo, sin pestañas', () => {
    render(<CodeTabs pseudocode={<p>pseudo</p>} />);

    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.getByText('pseudo')).toBeTruthy();
  });

  it('con Python ofrece las pestañas «Pseudocódigo» y «Python» (REQ-2.8)', () => {
    renderTabs();
    const tabs = screen.getAllByRole('tab');

    expect(tabs.map((tab) => tab.textContent)).toEqual(['Pseudocódigo', 'Python']);
    expect(tabs[0]?.getAttribute('aria-selected')).toBe('true');
    expect(visiblePanel().textContent).toBe('pseudo');
  });

  it('al elegir Python lo muestra y deja el pseudocódigo oculto pero en la página', () => {
    renderTabs();

    fireEvent.click(screen.getByRole('tab', { name: 'Python' }));

    expect(visiblePanel().textContent).toBe('def max_of(a): ...');
    expect(screen.getByText('pseudo').closest('[role=tabpanel]')?.hasAttribute('hidden')).toBe(
      true,
    );
  });

  it('las flechas, Inicio y Fin cambian de pestaña y mueven el foco (patrón de ARIA)', () => {
    renderTabs();
    const [pseudo, python] = screen.getAllByRole('tab') as [HTMLElement, HTMLElement];
    pseudo.focus();

    fireEvent.keyDown(pseudo, { key: 'ArrowRight' });
    expect(python.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(python);

    fireEvent.keyDown(python, { key: 'ArrowRight' });
    expect(pseudo.getAttribute('aria-selected')).toBe('true');

    fireEvent.keyDown(pseudo, { key: 'End' });
    expect(python.getAttribute('aria-selected')).toBe('true');
    fireEvent.keyDown(python, { key: 'Home' });
    expect(pseudo.getAttribute('aria-selected')).toBe('true');
  });

  it('solo la pestaña elegida está en el orden de tabulación', () => {
    renderTabs();
    const [pseudo, python] = screen.getAllByRole('tab') as [HTMLElement, HTMLElement];

    expect(pseudo.tabIndex).toBe(0);
    expect(python.tabIndex).toBe(-1);
  });
});
