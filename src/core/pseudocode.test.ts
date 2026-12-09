import { describe, expect, it } from 'vitest';
import { parsePseudocode } from './pseudocode';

describe('parsePseudocode', () => {
  it('separa las palabras clave marcadas con ** del resto del texto', () => {
    expect(parsePseudocode('**para** i ← 1 **hasta** n **hacer**')).toEqual([
      { kind: 'keyword', text: 'para' },
      { kind: 'text', text: ' i ← 1 ' },
      { kind: 'keyword', text: 'hasta' },
      { kind: 'text', text: ' n ' },
      { kind: 'keyword', text: 'hacer' },
    ]);
  });

  it('trata desde ▹ hasta el final como comentario, sin buscar palabras clave en él', () => {
    expect(parsePseudocode('m ← A[i]  ▹ **si** es mayor')).toEqual([
      { kind: 'text', text: 'm ← A[i]  ' },
      { kind: 'comment', text: '▹ **si** es mayor' },
    ]);
  });

  it('deja tal cual el texto sin marcas y un ** sin cerrar', () => {
    expect(parsePseudocode('m ← A[0]')).toEqual([{ kind: 'text', text: 'm ← A[0]' }]);
    expect(parsePseudocode('a ** b')).toEqual([{ kind: 'text', text: 'a ** b' }]);
  });

  it('una línea vacía no tiene trozos', () => {
    expect(parsePseudocode('')).toEqual([]);
  });
});
