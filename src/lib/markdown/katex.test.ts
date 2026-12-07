import { describe, expect, it } from 'vitest';
import { markdownToHtml, mdxToJs } from 'satteri';
import { katexPlugin } from './katex';

const options = { features: { math: true }, hastPlugins: [katexPlugin] };

function html(md: string): string {
  return markdownToHtml(md, options).html;
}

describe('plugin KaTeX (REQ-4.6)', () => {
  it('renderiza fórmulas en línea como HTML estático', () => {
    const out = html('El costo es $\\Theta(n + m)$ en el peor caso.');
    expect(out).toContain('class="katex"');
    expect(out).not.toContain('katex-display');
    expect(out).not.toContain('math-inline');
  });

  it('renderiza bloques $$ en líneas propias en modo display, sin el <pre> de código', () => {
    const out = html('$$\n\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}\n$$\n');
    expect(out).toContain('katex-display');
    expect(out).not.toContain('<pre');
  });

  it('incluye MathML para lectores de pantalla', () => {
    expect(html('$\\Omega(n \\log n)$')).toContain('<math');
  });

  it('no toca el código normal', () => {
    expect(html('Usa `x = 1`.')).toContain('<code>x = 1</code>');
  });

  it('hace fallar la construcción ante TeX inválido', () => {
    expect(() => html('$\\frac{1}{$')).toThrow(/Fórmula inválida/);
  });

  it('funciona también en MDX', () => {
    const { code } = mdxToJs('Cota: $\\Omega(n)$\n\n<Demo />\n', options);
    expect(code).toContain('katex');
  });
});
