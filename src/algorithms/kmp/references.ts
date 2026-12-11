import type { Reference } from '@/lib/references';

/** Obras citadas en la página de KMP. */
export const refs = {
  clrs: {
    id: 'clrs',
    authors: ['Cormen, T. H.', 'Leiserson, C. E.', 'Rivest, R. L.', 'Stein, C.'],
    year: 2022,
    title: 'Introduction to Algorithms',
    edition: '4.ª ed.',
    publisher: 'MIT Press',
  },
  kmp: {
    id: 'kmp',
    authors: ['Knuth, D. E.', 'Morris, J. H.', 'Pratt, V. R.'],
    year: 1977,
    title: 'Fast pattern matching in strings',
    publisher: 'SIAM Journal on Computing, 6(2), 323–350',
  },
  rivest: {
    id: 'rivest',
    authors: ['Rivest, R. L.'],
    year: 1977,
    title: 'On the worst-case behavior of string-searching algorithms',
    publisher: 'SIAM Journal on Computing, 6(4), 669–674',
  },
  gusfield: {
    id: 'gusfield',
    authors: ['Gusfield, D.'],
    year: 1997,
    title: 'Algorithms on Strings, Trees, and Sequences',
    publisher: 'Cambridge University Press',
  },
} satisfies Record<string, Reference>;
