/**
 * Datos de la página «Acerca de» (RNF-8): autoría, referencias generales y el origen y la licencia
 * de cada recurso de terceros que se publica con el sitio.
 */
import type { Reference } from './references';

/** Repositorio del proyecto. */
export const REPO_URL = 'https://github.com/ronaldcbmtnz/algos-visualizer';

/** Integrantes del equipo, como quieren aparecer (dato aportado por el usuario el 2026-12-09). */
export const TEAM = [
  'Josué Javier Senarega Claro',
  'Ronald Cabrera Martínez',
  'Jery Rodríguez Fernández',
] as const;

/** Libros de referencia del curso para todo el sitio; cada algoritmo cita además los suyos. */
export const GENERAL_REFERENCES: readonly Reference[] = [
  {
    id: 'clrs',
    authors: ['Cormen, T. H.', 'Leiserson, C. E.', 'Rivest, R. L.', 'Stein, C.'],
    year: 2022,
    title: 'Introduction to Algorithms',
    edition: '4.ª ed.',
    publisher: 'MIT Press',
  },
  {
    id: 'kleinberg',
    authors: ['Kleinberg, J.', 'Tardos, É.'],
    year: 2005,
    title: 'Algorithm Design',
    publisher: 'Pearson',
  },
  {
    id: 'dasgupta',
    authors: ['Dasgupta, S.', 'Papadimitriou, C. H.', 'Vazirani, U. V.'],
    year: 2006,
    title: 'Algorithms',
    publisher: 'McGraw-Hill',
  },
];

/** Un recurso de terceros incluido en el sitio. */
export interface ThirdPartyResource {
  /** Qué es. */
  name: string;
  /** Autoría u origen. */
  author: string;
  /** Licencia. */
  license: string;
  /** Para qué se usa en el sitio. */
  use: string;
}

/** Recursos de terceros que se sirven con el sitio (constitución, principio 6: autoalojados). */
export const THIRD_PARTY: readonly ThirdPartyResource[] = [
  {
    name: 'Atkinson Hyperlegible Next',
    author: 'Braille Institute of America',
    license: 'SIL Open Font License 1.1',
    use: 'Fuente de la prosa, de las etiquetas de las visualizaciones y del texto de los videos.',
  },
  {
    name: 'JetBrains Mono',
    author: 'JetBrains',
    license: 'SIL Open Font License 1.1',
    use: 'Fuente del código, el pseudocódigo, las variables y los valores de los videos.',
  },
  {
    name: 'KaTeX',
    author: 'Khan Academy y colaboradores',
    license: 'MIT',
    use: 'Fórmulas matemáticas, renderizadas al construir el sitio.',
  },
  {
    name: 'Temas de color GitHub de alto contraste',
    author: 'GitHub, distribuidos con Shiki',
    license: 'MIT',
    use: 'Colores del código en Python.',
  },
  {
    name: 'Calm Track',
    author: 'pmiller, publicada en OpenGameArt.org (opengameart.org/content/calm-track)',
    license: 'CC0 1.0 (dominio público)',
    use: 'Música de fondo de los videos, a volumen bajo (manim/musica/CREDITOS.md).',
  },
];
