import type { Reference } from '@/lib/references';

/** Obras citadas en la página de A*. */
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
  pohl: {
    id: 'pohl',
    authors: ['Pohl, I.'],
    year: 1970,
    title: 'Heuristic search viewed as path finding in a graph',
    publisher: 'Artificial Intelligence, 1(3–4), 193–204',
  },
  clrs: {
    id: 'clrs',
    authors: ['Cormen, T. H.', 'Leiserson, C. E.', 'Rivest, R. L.', 'Stein, C.'],
    year: 2022,
    title: 'Introduction to Algorithms',
    edition: '4.ª ed.',
    publisher: 'MIT Press',
  },
  russellNorvig: {
    id: 'russell-norvig',
    authors: ['Russell, S.', 'Norvig, P.'],
    year: 2020,
    title: 'Artificial Intelligence: A Modern Approach',
    edition: '4.ª ed.',
    publisher: 'Pearson',
  },
} satisfies Record<string, Reference>;
