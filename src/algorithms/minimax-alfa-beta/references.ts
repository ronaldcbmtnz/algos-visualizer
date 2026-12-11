import type { Reference } from '@/lib/references';

/** Obras citadas en la página de minimax con poda α-β. */
export const refs = {
  knuthMoore: {
    id: 'knuth-moore',
    authors: ['Knuth, D. E.', 'Moore, R. W.'],
    year: 1975,
    title: 'An analysis of alpha-beta pruning',
    publisher: 'Artificial Intelligence, 6(4), 293–326',
  },
  aima: {
    id: 'aima',
    authors: ['Russell, S.', 'Norvig, P.'],
    year: 2021,
    title: 'Artificial Intelligence: A Modern Approach',
    edition: '4.ª ed.',
    publisher: 'Pearson',
  },
  pearl: {
    id: 'pearl',
    authors: ['Pearl, J.'],
    year: 1982,
    title:
      'The solution for the branching factor of the alpha-beta pruning algorithm and its optimality',
    publisher: 'Communications of the ACM, 25(8), 559–564',
  },
  motwaniRaghavan: {
    id: 'motwani-raghavan',
    authors: ['Motwani, R.', 'Raghavan, P.'],
    year: 1995,
    title: 'Randomized Algorithms',
    publisher: 'Cambridge University Press',
  },
} satisfies Record<string, Reference>;
