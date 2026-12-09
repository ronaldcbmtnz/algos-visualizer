/**
 * Colecciones de contenido de Astro (REQ-9.1, REQ-9.2). Un algoritmo es una carpeta
 * `src/algorithms/<slug>/` con su `index.mdx`; el nombre de la carpeta es su identificador. Las
 * carpetas que empiezan por `_`, como la plantilla, no forman parte del catálogo.
 */
import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { algorithmSchema } from '@/lib/algorithm-schema';

const algoritmos = defineCollection({
  loader: glob({
    base: './src/algorithms',
    pattern: '[!_]*/index.mdx',
    generateId: ({ entry }) => entry.split('/')[0] ?? entry,
  }),
  schema: algorithmSchema,
});

export const collections = { algoritmos };
