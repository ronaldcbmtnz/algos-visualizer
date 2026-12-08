import { describe, expect, it } from 'vitest';
import { formatSpeed, formatValue } from './format';

describe('formatValue', () => {
  it.each([
    [7, '7'],
    [0, '0'],
    [-3, '−3'],
    [2.5, '2,5'],
    [-0.25, '−0,25'],
    [Number.POSITIVE_INFINITY, '∞'],
    [Number.NEGATIVE_INFINITY, '−∞'],
    [Number.NaN, '—'],
    [true, 'verdadero'],
    [false, 'falso'],
    [null, '—'],
    ['abab', 'abab'],
  ])('%s se muestra como «%s»', (value, expected) => {
    expect(formatValue(value)).toBe(expected);
  });
});

describe('formatSpeed', () => {
  it('usa coma decimal y el signo ×', () => {
    expect([0.5, 1, 2, 4].map((speed) => formatSpeed(speed as 0.5 | 1 | 2 | 4))).toEqual([
      '0,5×',
      '1×',
      '2×',
      '4×',
    ]);
  });
});
