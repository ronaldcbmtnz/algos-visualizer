import type { Reference } from '@/lib/references';

/** Obras citadas en la página de la envolvente convexa. */
export const refs = {
  debergs: {
    id: 'debergs',
    authors: ['de Berg, M.', 'Cheong, O.', 'van Kreveld, M.', 'Overmars, M.'],
    year: 2008,
    title: 'Computational Geometry: Algorithms and Applications',
    edition: '3.ª ed.',
    publisher: 'Springer',
  },
  andrew: {
    id: 'andrew',
    authors: ['Andrew, A. M.'],
    year: 1979,
    title: 'Another efficient algorithm for convex hulls in two dimensions',
    publisher: 'Information Processing Letters, 9(5), 216–219',
  },
  graham: {
    id: 'graham',
    authors: ['Graham, R. L.'],
    year: 1972,
    title: 'An efficient algorithm for determining the convex hull of a finite planar set',
    publisher: 'Information Processing Letters, 1(4), 132–133',
  },
  jarvis: {
    id: 'jarvis',
    authors: ['Jarvis, R. A.'],
    year: 1973,
    title: 'On the identification of the convex hull of a finite set of points in the plane',
    publisher: 'Information Processing Letters, 2(1), 18–21',
  },
  yao: {
    id: 'yao',
    authors: ['Yao, A. C.'],
    year: 1981,
    title: 'A lower bound to finding convex hulls',
    publisher: 'Journal of the ACM, 28(4), 780–787',
  },
  benor: {
    id: 'benor',
    authors: ['Ben-Or, M.'],
    year: 1983,
    title: 'Lower bounds for algebraic computation trees',
    publisher: 'Proceedings of the 15th ACM Symposium on Theory of Computing, 80–86',
  },
  ks: {
    id: 'ks',
    authors: ['Kirkpatrick, D. G.', 'Seidel, R.'],
    year: 1986,
    title: 'The ultimate planar convex hull algorithm?',
    publisher: 'SIAM Journal on Computing, 15(1), 287–299',
  },
  chan: {
    id: 'chan',
    authors: ['Chan, T. M.'],
    year: 1996,
    title: 'Optimal output-sensitive convex hull algorithms in two and three dimensions',
    publisher: 'Discrete & Computational Geometry, 16(4), 361–368',
  },
} satisfies Record<string, Reference>;
