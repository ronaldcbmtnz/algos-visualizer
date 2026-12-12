import type { Reference } from '@/lib/references';

export const refs = {
  rabin: {
    id: 'rabin',
    authors: ['Rabin, M. O.'],
    year: 1980,
    title: 'Probabilistic algorithm for testing primality',
    publisher: 'Journal of Number Theory, 12(1), 128–138',
  },
  clrs: {
    id: 'clrs',
    authors: ['Cormen, T. H.', 'Leiserson, C. E.', 'Rivest, R. L.', 'Stein, C.'],
    year: 2022,
    title: 'Introduction to Algorithms',
    edition: '4.ª ed.',
    publisher: 'MIT Press',
  },
  miller: {
    id: 'miller',
    authors: ['Miller, G. L.'],
    year: 1976,
    title: 'Riemann’s hypothesis and tests for primality',
    publisher: 'Journal of Computer and System Sciences, 13(3), 300–317',
  },
} satisfies Record<string, Reference>;
