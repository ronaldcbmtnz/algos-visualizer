// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { PseudocodeLine } from '@/core/pseudocode';
import Counters from './Counters';
import Narration from './Narration';
import PseudocodePanel from './PseudocodePanel';
import VariablesPanel from './VariablesPanel';

afterEach(cleanup);

const LINES: readonly PseudocodeLine[] = [
  { id: 'init', indent: 0, text: 'm ← A[0]' },
  { id: 'loop', indent: 0, text: '**para** i ← 1 **hasta** n − 1 **hacer**' },
  { id: 'cmp', indent: 1, text: '**si** A[i] > m **entonces**  ▹ nuevo máximo' },
];

describe('Narration', () => {
  it('es una región aria-live que anuncia el número de paso y la narración (REQ-2.10)', () => {
    const { container } = render(<Narration text="Comparamos A[1] con m." index={2} total={9} />);
    const region = container.firstElementChild as HTMLElement;

    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.getAttribute('aria-atomic')).toBe('true');
    expect(region.textContent).toBe('Paso 3 de 9. Comparamos A[1] con m.');
  });
});

describe('PseudocodePanel', () => {
  it('resalta la línea activa con aria-current y una flecha, no solo con color (REQ-2.5)', () => {
    render(<PseudocodePanel lines={LINES} activeLine="loop" />);
    const items = screen.getAllByRole('listitem');

    expect(items).toHaveLength(3);
    expect(items[1]?.getAttribute('aria-current')).toBe('step');
    expect(items[1]?.textContent).toContain('▶');
    expect(items[1]?.textContent).toContain('(línea actual)');
    expect(items[0]?.getAttribute('aria-current')).toBeNull();
    expect(items[0]?.textContent).not.toContain('▶');
  });

  it('pone en negrita las palabras clave marcadas con ** y en cursiva el comentario', () => {
    render(<PseudocodePanel lines={LINES} activeLine={null} />);
    const cmp = screen.getAllByRole('listitem')[2]!;

    expect(within(cmp).getByText('si').tagName).toBe('STRONG');
    expect(within(cmp).getByText('entonces').tagName).toBe('STRONG');
    expect(within(cmp).getByText('▹ nuevo máximo').tagName).toBe('EM');
    expect(cmp.textContent).not.toContain('**');
  });

  it('aplica la sangría de cada línea', () => {
    render(<PseudocodePanel lines={LINES} activeLine={null} />);
    const code = (i: number) => screen.getAllByRole('listitem')[i]!.children[1] as HTMLElement;

    expect(code(1).style.paddingLeft).toBe('0ch');
    expect(code(2).style.paddingLeft).toBe('2ch');
  });

  it('sin línea activa no resalta ninguna', () => {
    render(<PseudocodePanel lines={LINES} activeLine={null} />);

    for (const item of screen.getAllByRole('listitem')) {
      expect(item.getAttribute('aria-current')).toBeNull();
    }
  });
});

describe('VariablesPanel y Counters', () => {
  it('muestran cada nombre con su valor en español (REQ-2.5)', () => {
    render(
      <>
        <VariablesPanel vars={{ i: 3, m: -2, encontrado: true, d: Number.POSITIVE_INFINITY }} />
        <Counters counters={{ comparaciones: 12 }} />
      </>,
    );
    const variables = screen.getByRole('region', { name: 'Variables' });
    const counters = screen.getByRole('region', { name: 'Contadores' });

    expect(within(variables).getByText('i').nextElementSibling?.textContent).toBe('3');
    expect(within(variables).getByText('m').nextElementSibling?.textContent).toBe('−2');
    expect(within(variables).getByText('encontrado').nextElementSibling?.textContent).toBe(
      'verdadero',
    );
    expect(within(variables).getByText('d').nextElementSibling?.textContent).toBe('∞');
    expect(within(counters).getByText('comparaciones').nextElementSibling?.textContent).toBe('12');
  });

  it('sin valores en el paso lo dicen en vez de quedar en blanco', () => {
    render(
      <>
        <VariablesPanel vars={undefined} />
        <Counters counters={{}} />
      </>,
    );

    expect(screen.getByText('Ninguna en este paso.')).toBeTruthy();
    expect(screen.getByText('Todavía ninguno.')).toBeTruthy();
  });
});
