import { describe, expect, it } from 'vitest';
import {
  citationAuthors,
  citationText,
  referenceParts,
  sortReferences,
  type Reference,
} from './references';

const CLRS: Reference = {
  id: 'clrs',
  authors: ['Cormen, T. H.', 'Leiserson, C. E.', 'Rivest, R. L.', 'Stein, C.'],
  year: 2022,
  title: 'Introduction to Algorithms',
  edition: '4.ª ed.',
  publisher: 'MIT Press',
};
const PREPARATA: Reference = {
  id: 'preparata',
  authors: ['Preparata, F. P.', 'Shamos, M. I.'],
  year: 1985,
  title: 'Computational Geometry: An Introduction',
  publisher: 'Springer',
};
const KNUTH: Reference = {
  id: 'knuth',
  authors: ['Knuth, D. E.'],
  year: 1997,
  title: 'The Art of Computer Programming',
};

describe('citas autor-año', () => {
  it('un autor, dos autores unidos con «y», o el primero con «et al.» si son tres o más', () => {
    expect(citationAuthors(KNUTH)).toBe('Knuth');
    expect(citationAuthors(PREPARATA)).toBe('Preparata y Shamos');
    expect(citationAuthors(CLRS)).toBe('Cormen et al.');
  });

  it('la cita lleva el año y, si se da, el lugar dentro de la obra', () => {
    expect(citationText(CLRS)).toBe('Cormen et al., 2022');
    expect(citationText(CLRS, 'cap. 32')).toBe('Cormen et al., 2022, cap. 32');
  });
});

describe('entradas de la lista', () => {
  it('lista todos los autores y deja el título aparte para la cursiva', () => {
    expect(referenceParts(CLRS)).toEqual({
      lead: 'Cormen, T. H., Leiserson, C. E., Rivest, R. L. y Stein, C. (2022).',
      afterTitle: ' (4.ª ed.). MIT Press.',
    });
  });

  it('puntúa bien sin edición, sin editorial o sin ninguna', () => {
    expect(referenceParts(PREPARATA).afterTitle).toBe('. Springer.');
    const editionOnly: Reference = {
      id: 'x',
      authors: ['Cormen, T. H.'],
      year: 2022,
      title: 'Introduction to Algorithms',
      edition: '4.ª ed.',
    };
    expect(referenceParts(editionOnly).afterTitle).toBe(' (4.ª ed.).');
    expect(referenceParts(KNUTH).afterTitle).toBe('.');
  });

  it('se ordenan por apellido del primer autor, como en una bibliografía', () => {
    expect(sortReferences([PREPARATA, KNUTH, CLRS]).map((r) => r.id)).toEqual([
      'clrs',
      'knuth',
      'preparata',
    ]);
  });
});

describe('citas en las páginas', () => {
  // Sätteri y Prettier tratan una línea que empieza con `<Cite` como un bloque: la frase se corta y
  // la cita abre un párrafo nuevo (docs/como-agregar-algoritmo.md §8).
  const pages = import.meta.glob<string>('/src/algorithms/*/index.mdx', {
    query: '?raw',
    import: 'default',
    eager: true,
  });

  it.each(Object.entries(pages))('%s no empieza ninguna línea con <Cite', (_, source) => {
    expect(source.split('\n').filter((line) => line.startsWith('<Cite'))).toEqual([]);
  });
});
