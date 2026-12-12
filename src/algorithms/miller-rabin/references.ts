import type { Reference } from '@/lib/references';

/** Obras citadas en la página de Miller-Rabin. */
export const refs = {
  miller: {
    id: 'miller',
    authors: ['Miller, G. L.'],
    year: 1976,
    title: 'Riemann’s hypothesis and tests for primality',
    publisher: 'Journal of Computer and System Sciences, 13(3), 300–317',
  },
  rabin: {
    id: 'rabin',
    authors: ['Rabin, M. O.'],
    year: 1980,
    title: 'Probabilistic algorithm for testing primality',
    publisher: 'Journal of Number Theory, 12(1), 128–138',
  },
  monier: {
    id: 'monier',
    authors: ['Monier, L.'],
    year: 1980,
    title: 'Evaluation and comparison of two efficient probabilistic primality testing algorithms',
    publisher: 'Theoretical Computer Science, 12(1), 97–108',
  },
  aks: {
    id: 'aks',
    authors: ['Agrawal, M.', 'Kayal, N.', 'Saxena, N.'],
    year: 2004,
    title: 'PRIMES is in P',
    publisher: 'Annals of Mathematics, 160(2), 781–793',
  },
  tao: {
    id: 'tao',
    authors: ['Tao, T.'],
    year: 2011,
    title: 'A remark on primality testing and decimal expansions',
    publisher: 'Journal of the Australian Mathematical Society, 91(3), 405–413',
  },
  sorenson: {
    id: 'sorenson',
    authors: ['Sorenson, J.', 'Webster, J.'],
    year: 2017,
    title: 'Strong pseudoprimes to twelve prime bases',
    publisher: 'Mathematics of Computation, 86(304), 985–1003',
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
