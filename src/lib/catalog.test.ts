import { describe, expect, it } from 'vitest';
import {
  compareCatalogItems,
  isVisible,
  matchesFilters,
  usedValues,
  type CatalogItem,
  type Facets,
  type FilterSelection,
} from './catalog';

const KMP: Facets = {
  area: 'cadenas',
  paradigms: ['preprocesamiento'],
  techniques: ['amortizado', 'adversario'],
};
const HULL: Facets = {
  area: 'geometria-computacional',
  paradigms: ['barrido'],
  techniques: ['amortizado', 'reduccion'],
};

/** Selección a partir de listas: áreas, paradigmas y técnicas marcados. */
function select(areas: string[] = [], paradigms: string[] = [], techniques: string[] = []) {
  const selection: FilterSelection = {
    areas: new Set(areas),
    paradigms: new Set(paradigms),
    techniques: new Set(techniques),
  };
  return selection;
}

describe('matchesFilters (REQ-1.2)', () => {
  it('sin nada marcado, todo pasa', () => {
    expect(matchesFilters(KMP, select())).toBe(true);
  });

  it('dentro de una categoría basta uno de los valores marcados («o»)', () => {
    const selection = select(['cadenas', 'grafos']);
    expect(matchesFilters(KMP, selection)).toBe(true);
    expect(matchesFilters(HULL, selection)).toBe(false);
  });

  it('entre categorías hay que cumplirlas todas («y»)', () => {
    expect(matchesFilters(KMP, select([], [], ['amortizado']))).toBe(true);
    expect(matchesFilters(HULL, select([], [], ['amortizado']))).toBe(true);
    expect(matchesFilters(HULL, select(['cadenas'], [], ['amortizado']))).toBe(false);
    expect(matchesFilters(KMP, select(['cadenas'], ['preprocesamiento'], ['adversario']))).toBe(
      true,
    );
  });
});

describe('usedValues (REQ-1.3)', () => {
  it('da los valores que usa algún algoritmo, en el orden de la taxonomía', () => {
    const order = ['preprocesamiento', 'voraz', 'barrido'];
    expect(usedValues([HULL, KMP], 'paradigms', order)).toEqual(['preprocesamiento', 'barrido']);
    expect(usedValues([KMP], 'area', ['grafos', 'cadenas'])).toEqual(['cadenas']);
    expect(usedValues([], 'techniques', ['amortizado'])).toEqual([]);
  });
});

describe('isVisible', () => {
  it('los borradores no se publican, pero se ven en desarrollo (REQ-9.3)', () => {
    expect(isVisible({ title: 'A', draft: true }, false)).toBe(false);
    expect(isVisible({ title: 'A', draft: true }, true)).toBe(true);
    expect(isVisible({ title: 'A', draft: false }, false)).toBe(true);
  });
});

describe('compareCatalogItems', () => {
  it('ordena por order y deja al final los que no lo tienen, por nombre en español', () => {
    const items: CatalogItem[] = [
      { title: 'Ñandú', draft: false },
      { title: 'Huffman', draft: false, order: 2 },
      { title: 'Árboles', draft: false },
      { title: 'KMP', draft: false, order: 1 },
      { title: 'Miller-Rabin', draft: false },
    ];

    expect(items.sort(compareCatalogItems).map((i) => i.title)).toEqual([
      'KMP',
      'Huffman',
      'Árboles',
      'Miller-Rabin',
      'Ñandú',
    ]);
  });
});
