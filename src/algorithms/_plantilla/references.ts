import type { Reference } from '@/lib/references';

/** Obras citadas en la demo del máximo. */
export const refs = {
  clrs: {
    id: 'clrs',
    authors: ['Cormen, T. H.', 'Leiserson, C. E.', 'Rivest, R. L.', 'Stein, C.'],
    year: 2022,
    title: 'Introduction to Algorithms',
    edition: '4.ª ed.',
    publisher: 'MIT Press',
  },
  knuth: {
    id: 'knuth',
    authors: ['Knuth, D. E.'],
    year: 1997,
    title: 'The Art of Computer Programming, vol. 1: Fundamental Algorithms',
    edition: '3.ª ed.',
    publisher: 'Addison-Wesley',
  },
} satisfies Record<string, Reference>;
