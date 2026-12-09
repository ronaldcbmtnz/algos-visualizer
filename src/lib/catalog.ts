/**
 * Reglas del catálogo que no dependen de Astro, para poder probarlas: qué algoritmos se ven y en
 * qué orden.
 */

/** Lo que importa de una ficha para el catálogo. */
export interface CatalogItem {
  title: string;
  order?: number | undefined;
  draft: boolean;
}

/**
 * Indica si un algoritmo aparece en el sitio. Los borradores no se publican (REQ-9.3), pero se ven
 * con `npm run dev` para poder revisarlos mientras se escriben.
 */
export function isVisible(item: CatalogItem, dev: boolean): boolean {
  return dev || !item.draft;
}

import type { TaxonomyKind } from './taxonomy';

/** Dónde está un algoritmo en la taxonomía. */
export interface Facets {
  area: string;
  paradigms: readonly string[];
  techniques: readonly string[];
}

/** Valores marcados en cada filtro del catálogo. */
export interface FilterSelection {
  areas: ReadonlySet<string>;
  paradigms: ReadonlySet<string>;
  techniques: ReadonlySet<string>;
}

/**
 * Indica si un algoritmo cumple los filtros (REQ-1.2): dentro de una categoría basta con uno de
 * los valores marcados («o») y entre categorías hay que cumplirlas todas («y»), decidido con el
 * usuario el 2026-12-09. Una categoría sin nada marcado no filtra.
 */
export function matchesFilters(item: Facets, selection: FilterSelection): boolean {
  const anyOf = (selected: ReadonlySet<string>, values: readonly string[]) =>
    selected.size === 0 || values.some((value) => selected.has(value));
  return (
    anyOf(selection.areas, [item.area]) &&
    anyOf(selection.paradigms, item.paradigms) &&
    anyOf(selection.techniques, item.techniques)
  );
}

/**
 * Valores de una categoría que usa al menos un algoritmo, en el orden de la taxonomía: solo esos
 * tienen página (REQ-1.3) y opción en los filtros.
 */
export function usedValues(
  items: readonly Facets[],
  key: keyof Facets,
  order: readonly string[],
): string[] {
  const used = new Set(items.flatMap((item) => item[key]));
  return order.filter((value) => used.has(value));
}

/** Dato de la ficha que corresponde a cada categoría de la taxonomía. */
export const FACET_BY_KIND = {
  areas: 'area',
  paradigmas: 'paradigms',
  tecnicas: 'techniques',
} as const satisfies Record<TaxonomyKind, keyof Facets>;

/** Indica si un algoritmo tiene `value` en la categoría `kind` de la taxonomía. */
export function hasValue(item: Facets, kind: TaxonomyKind, value: string): boolean {
  const values: readonly string[] = ([] as string[]).concat(item[FACET_BY_KIND[kind]]);
  return values.includes(value);
}

/** Orden del catálogo: primero por `order` (los que no lo tienen, al final) y luego por nombre. */
export function compareCatalogItems(a: CatalogItem, b: CatalogItem): number {
  const byOrder = (a.order ?? Number.POSITIVE_INFINITY) - (b.order ?? Number.POSITIVE_INFINITY);
  if (byOrder !== 0 && !Number.isNaN(byOrder)) return byOrder;
  return a.title.localeCompare(b.title, 'es');
}
