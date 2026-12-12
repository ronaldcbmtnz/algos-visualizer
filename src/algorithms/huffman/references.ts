import type { Reference } from '@/lib/references';

/** Obras citadas en la página de Huffman. */
export const refs = {
  huffman: {
    id: 'huffman',
    authors: ['Huffman, D. A.'],
    year: 1952,
    title: 'A method for the construction of minimum-redundancy codes',
    publisher: 'Proceedings of the IRE, 40(9), 1098–1101',
  },
  clrs: {
    id: 'clrs',
    authors: ['Cormen, T. H.', 'Leiserson, C. E.', 'Rivest, R. L.', 'Stein, C.'],
    year: 2022,
    title: 'Introduction to Algorithms',
    edition: '4.ª ed.',
    publisher: 'MIT Press',
  },
  kt: {
    id: 'kt',
    authors: ['Kleinberg, J.', 'Tardos, É.'],
    year: 2006,
    title: 'Algorithm Design',
    publisher: 'Pearson',
  },
  coverThomas: {
    id: 'cover-thomas',
    authors: ['Cover, T. M.', 'Thomas, J. A.'],
    year: 2006,
    title: 'Elements of Information Theory',
    edition: '2.ª ed.',
    publisher: 'Wiley',
  },
  shannon: {
    id: 'shannon',
    authors: ['Shannon, C. E.'],
    year: 1948,
    title: 'A mathematical theory of communication',
    publisher: 'Bell System Technical Journal, 27, 379–423 y 623–656',
  },
  fano: {
    id: 'fano',
    authors: ['Fano, R. M.'],
    year: 1949,
    title: 'The transmission of information',
    publisher: 'Technical Report 65, Research Laboratory of Electronics, MIT',
  },
  vanLeeuwen: {
    id: 'van-leeuwen',
    authors: ['van Leeuwen, J.'],
    year: 1976,
    title: 'On the construction of Huffman trees',
    publisher: 'Proceedings of the 3rd ICALP, 382–410',
  },
  larmoreHirschberg: {
    id: 'larmore-hirschberg',
    authors: ['Larmore, L. L.', 'Hirschberg, D. S.'],
    year: 1990,
    title: 'A fast algorithm for optimal length-limited Huffman codes',
    publisher: 'Journal of the ACM, 37(3), 464–473',
  },
} satisfies Record<string, Reference>;
