import { describe, expect, it } from 'vitest';
import { REQUIRED_SECTIONS, sectionProblems } from './sections';

describe('sectionProblems (REQ-4.1)', () => {
  it('acepta las secciones obligatorias en orden, con recomendadas entre ellas', () => {
    const headings = [
      ...REQUIRED_SECTIONS.slice(0, 9),
      'Compruébalo tú',
      'Pon a prueba lo aprendido',
      'Referencias',
    ];
    expect(sectionProblems(headings)).toEqual([]);
  });

  it('nombra las secciones que faltan', () => {
    const headings = REQUIRED_SECTIONS.filter((s) => s !== 'Pseudocódigo' && s !== 'Referencias');
    expect(sectionProblems(headings)).toEqual([
      'Faltan secciones obligatorias: «Pseudocódigo», «Referencias».',
    ]);
  });

  it('señala una sección fuera de orden', () => {
    const headings = [...REQUIRED_SECTIONS];
    [headings[7], headings[8]] = [headings[8]!, headings[7]!];

    expect(sectionProblems(headings)).toEqual([
      'La sección «¿Se puede hacer mejor?» debe ir después de «¿Cuánto cuesta?».',
    ]);
  });

  it('ignora los espacios alrededor del título', () => {
    expect(sectionProblems(REQUIRED_SECTIONS.map((s) => ` ${s} `))).toEqual([]);
  });
});
