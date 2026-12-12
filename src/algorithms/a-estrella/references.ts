import type { Reference } from '@/lib/references';

export const refs = {
  hart: {
    id: 'hart',
    authors: ['Hart, P. E.', 'Nilsson, N. J.', 'Raphael, B.'],
    year: 1968,
    title: 'A formal basis for the heuristic determination of minimum cost paths',
    publisher: 'IEEE Transactions on Systems Science and Cybernetics, 4(2), 100–107',
  },
  dechterPearl: {
    id: 'dechter-pearl',
    authors: ['Dechter, R.', 'Pearl, J.'],
    year: 1985,
    title: 'Generalized best-first search strategies and the optimality of A*',
    publisher: 'Journal of the ACM, 32(3), 505–536',
  },
  clrs: {
    id: 'clrs',
    authors: ['Cormen, T. H.', 'Leiserson, C. E.', 'Rivest, R. L.', 'Stein, C.'],
    year: 2022,
    title: 'Introduction to Algorithms',
    edition: '4.ª ed.',
    publisher: 'MIT Press',
  },
} satisfies Record<string, Reference>;
