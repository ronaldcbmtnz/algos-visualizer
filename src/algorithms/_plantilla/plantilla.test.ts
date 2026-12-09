import { describe, expect, it } from 'vitest';
import { algorithmSchema } from '@/lib/algorithm-schema';
import { sectionProblems } from '@/lib/sections';
import * as plantilla from './index.mdx';

// La plantilla no entra en la colección (su carpeta empieza por _), así que el build no la
// valida: esta prueba evita que se quede desfasada respecto al esquema y a la guía.
describe('plantilla de algoritmo (T29)', () => {
  it('su ficha cumple el esquema y es un borrador', () => {
    const result = algorithmSchema.safeParse(plantilla.frontmatter);

    expect(result.error?.issues ?? []).toEqual([]);
    expect(result.data?.draft).toBe(true);
  });

  it('tiene las secciones obligatorias en el orden de la guía (REQ-4.1)', () => {
    const titles = plantilla
      .getHeadings()
      .filter((heading) => heading.depth === 2)
      .map((heading) => heading.text);

    expect(sectionProblems(titles)).toEqual([]);
  });
});
