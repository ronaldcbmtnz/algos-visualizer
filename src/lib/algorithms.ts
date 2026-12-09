/**
 * Consulta de los algoritmos del catálogo para las páginas (portada, áreas, paradigmas…).
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { compareCatalogItems, isVisible } from './catalog';

/** Un algoritmo de la colección, con su ficha validada en `data`. */
export type AlgorithmEntry = CollectionEntry<'algoritmos'>;

/** Algoritmos visibles (sin borradores en el build, REQ-9.3), en el orden del catálogo. */
export async function getPublishedAlgorithms(): Promise<AlgorithmEntry[]> {
  const entries = await getCollection('algoritmos', ({ data }) =>
    isVisible(data, import.meta.env.DEV),
  );
  return entries.sort((a, b) => compareCatalogItems(a.data, b.data));
}
