import { describe, expect, it } from 'vitest';
import {
  AREAS,
  AREA_SLUGS,
  PARADIGMS,
  PARADIGM_SLUGS,
  TAXONOMY_KIND_LIST,
  TECHNIQUES,
  TECHNIQUE_SLUGS,
  taxonomyName,
  taxonomyPath,
  type TaxonomyEntry,
} from './taxonomy';

const GROUPS: [string, Record<string, TaxonomyEntry>, readonly string[]][] = [
  ['áreas', AREAS, AREA_SLUGS],
  ['paradigmas', PARADIGMS, PARADIGM_SLUGS],
  ['técnicas', TECHNIQUES, TECHNIQUE_SLUGS],
];

describe.each(GROUPS)('taxonomía: %s', (_name, group, slugs) => {
  it('los identificadores van en kebab-case, sin tildes, porque forman parte de la URL', () => {
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('la lista de identificadores es la del grupo, en el mismo orden', () => {
    expect(slugs).toEqual(Object.keys(group));
    expect(slugs.length).toBeGreaterThan(0);
  });

  it('cada entrada tiene nombre y una descripción completa para su página (REQ-1.3)', () => {
    for (const { name, description } of Object.values(group)) {
      expect(name.trim()).not.toBe('');
      expect(description.length).toBeGreaterThan(40);
      expect(description.endsWith('.')).toBe(true);
    }
  });
});

describe('categorías y rutas', () => {
  it('cada categoría tiene su página índice y una por entrada, sin la base del sitio', () => {
    expect(TAXONOMY_KIND_LIST).toEqual(['areas', 'paradigmas', 'tecnicas']);
    expect(taxonomyPath('areas')).toBe('/areas/');
    expect(taxonomyPath('tecnicas', 'amortizado')).toBe('/tecnicas/amortizado/');
  });

  it('da el nombre visible de una entrada y falla con una que no existe', () => {
    expect(taxonomyName('paradigmas', 'voraz')).toBe('Voraz');
    expect(() => taxonomyName('areas', 'magia')).toThrow('«magia» no existe en areas.');
  });
});

describe('taxonomía de la v1', () => {
  it('incluye los identificadores que usa el ejemplo de ficha de plan.md', () => {
    expect(AREA_SLUGS).toContain('cadenas');
    expect(PARADIGM_SLUGS).toContain('preprocesamiento');
    expect(TECHNIQUE_SLUGS).toEqual(expect.arrayContaining(['amortizado', 'adversario']));
  });

  it('tiene 6 áreas, 6 paradigmas y 8 técnicas, una o más por algoritmo de la v1', () => {
    expect([AREA_SLUGS.length, PARADIGM_SLUGS.length, TECHNIQUE_SLUGS.length]).toEqual([6, 6, 8]);
  });
});
