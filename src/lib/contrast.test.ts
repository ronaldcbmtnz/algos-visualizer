import { describe, expect, it } from 'vitest';
import { contrastRatio, relativeLuminance } from './contrast';

describe('contraste WCAG', () => {
  it('negro sobre blanco da 21:1 y un color consigo mismo 1:1', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#4338CA', '#4338CA')).toBeCloseTo(1, 5);
  });

  it('es simétrico', () => {
    expect(contrastRatio('#1E2330', '#FAF8F3')).toBeCloseTo(
      contrastRatio('#FAF8F3', '#1E2330'),
      10,
    );
  });

  it('coincide con un valor de referencia conocido (#777777 sobre blanco ≈ 4,48)', () => {
    expect(contrastRatio('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2);
  });

  it('rechaza colores mal escritos', () => {
    expect(() => relativeLuminance('red')).toThrow(/Color no válido/);
    expect(() => relativeLuminance('#FFF')).toThrow(/Color no válido/);
  });
});
