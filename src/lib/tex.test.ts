import { describe, expect, it } from 'vitest';
import { renderTex } from './tex';

describe('renderTex', () => {
  it('convierte TeX en HTML de KaTeX con MathML para lectores de pantalla', () => {
    const html = renderTex('\\Theta(n + m)');

    expect(html).toContain('class="katex"');
    expect(html).toContain('<math');
    expect(html).not.toContain('katex-display');
  });

  it('en modo bloque centra la fórmula', () => {
    expect(renderTex('\\Omega(n)', true)).toContain('katex-display');
  });

  it('un TeX inválido lanza un error que nombra la fórmula, para que falle el build', () => {
    expect(() => renderTex('\\Thetaa(n)')).toThrow('Fórmula inválida: "\\Thetaa(n)"');
  });
});
