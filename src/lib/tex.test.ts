import { describe, expect, it } from 'vitest';
import { renderTex, renderTextWithTex } from './tex';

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

describe('renderTextWithTex', () => {
  it('convierte solo lo que va entre $ y escapa el resto', () => {
    const html = renderTextWithTex('peor caso, con $m \\leq n$ y a < b');

    expect(html.match(/class="katex"/g)).toHaveLength(1);
    expect(html).toContain('peor caso, con ');
    expect(html).toContain(' y a &lt; b');
    expect(html).not.toContain('$');
  });

  it('sin fórmulas devuelve el mismo texto', () => {
    expect(renderTextWithTex('peor caso')).toBe('peor caso');
  });

  it('un $ sin pareja lanza un error que muestra el texto', () => {
    expect(() => renderTextWithTex('cuesta $n pasos')).toThrow('cuesta $n pasos');
  });
});
