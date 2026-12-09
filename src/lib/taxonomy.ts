/**
 * Taxonomía del catálogo (REQ-1.3): áreas, paradigmas de diseño y técnicas de análisis. Cada
 * entrada tiene un identificador (el que se escribe en la ficha del algoritmo y aparece en la URL),
 * un nombre y una descripción breve para su página. Añadir una entrada es añadir una línea; la
 * validación de las fichas (T21) acepta automáticamente los identificadores de aquí.
 */

/** Una entrada de la taxonomía. */
export interface TaxonomyEntry {
  /** Nombre visible, en español. */
  name: string;
  /** Qué es, en una o dos frases, para la página de la entrada. */
  description: string;
}

/** Áreas: de qué trata el problema. Cada algoritmo pertenece a una sola. */
export const AREAS = {
  cadenas: {
    name: 'Cadenas',
    description:
      'Algoritmos que buscan, comparan o transforman texto: encontrar un patrón, contar apariciones o medir cuánto se parecen dos palabras.',
  },
  'geometria-computacional': {
    name: 'Geometría computacional',
    description:
      'Problemas sobre puntos, segmentos y polígonos del plano, resueltos con operaciones exactas como el test de orientación.',
  },
  compresion: {
    name: 'Compresión',
    description:
      'Representar la información con menos bits sin perder nada, aprovechando que unos símbolos aparecen más que otros.',
  },
  grafos: {
    name: 'Grafos',
    description:
      'Problemas sobre nodos unidos por aristas, como encontrar el camino más corto entre dos puntos de un mapa.',
  },
  'teoria-de-juegos': {
    name: 'Teoría de juegos',
    description:
      'Decidir la mejor jugada en juegos de dos jugadores por turnos, suponiendo que el rival también juega lo mejor posible.',
  },
  'teoria-de-numeros': {
    name: 'Teoría de números',
    description:
      'Algoritmos sobre los enteros (divisibilidad, primos, aritmética modular), base de la criptografía.',
  },
} as const satisfies Record<string, TaxonomyEntry>;

/** Paradigmas de diseño: cómo está construido el algoritmo. */
export const PARADIGMS = {
  preprocesamiento: {
    name: 'Preprocesamiento',
    description:
      'Invertir trabajo al principio en estudiar una parte de la entrada para que el resto del algoritmo no repita esfuerzo.',
  },
  voraz: {
    name: 'Voraz',
    description:
      'Tomar en cada paso la decisión que parece mejor en ese momento, sin deshacerla nunca, y demostrar que así se llega al óptimo.',
  },
  barrido: {
    name: 'Barrido',
    description:
      'Recorrer los datos en un orden fijo, por ejemplo de izquierda a derecha, manteniendo una estructura con lo visto hasta ahora.',
  },
  'busqueda-informada': {
    name: 'Búsqueda informada',
    description:
      'Explorar un espacio de estados guiándose por una estimación (la heurística) de lo que falta para llegar a la meta.',
  },
  'ramificacion-y-poda': {
    name: 'Ramificación y poda',
    description:
      'Recorrer un árbol de posibilidades descartando las ramas de las que se puede demostrar que no cambian la respuesta.',
  },
  aleatorizado: {
    name: 'Aleatorizado',
    description:
      'Tomar decisiones al azar para obtener un algoritmo más simple o más rápido, con una probabilidad de error acotada.',
  },
} as const satisfies Record<string, TaxonomyEntry>;

/** Técnicas de análisis: cómo se demuestra su correctitud, su costo o su cota inferior. */
export const TECHNIQUES = {
  amortizado: {
    name: 'Análisis amortizado',
    description:
      'Acotar el costo total de una secuencia de operaciones aunque alguna sea cara, repartiendo su costo entre las demás.',
  },
  adversario: {
    name: 'Argumento adversario',
    description:
      'Probar una cota inferior imaginando un rival que elige la entrada sobre la marcha para obligar al algoritmo a trabajar.',
  },
  intercambio: {
    name: 'Argumento de intercambio',
    description:
      'Demostrar que una elección voraz es óptima transformando cualquier solución óptima en otra que la contiene sin empeorarla.',
  },
  reduccion: {
    name: 'Reducción',
    description:
      'Relacionar dos problemas: si uno se resuelve con el otro, las cotas inferiores del primero pasan al segundo.',
  },
  'arbol-de-decision': {
    name: 'Árbol de decisión',
    description:
      'Modelar un algoritmo por comparaciones como un árbol cuyas hojas son las respuestas posibles: su altura da una cota inferior.',
  },
  admisibilidad: {
    name: 'Admisibilidad de la heurística',
    description:
      'Probar que una búsqueda encuentra la solución óptima cuando su estimación nunca sobrestima el costo real.',
  },
  recurrencias: {
    name: 'Recurrencias',
    description:
      'Expresar el costo de un algoritmo en función del de subproblemas más pequeños y resolver la ecuación resultante.',
  },
  probabilistico: {
    name: 'Análisis probabilístico',
    description:
      'Acotar la probabilidad de error o el costo esperado de un algoritmo que toma decisiones al azar.',
  },
} as const satisfies Record<string, TaxonomyEntry>;

/** Identificador de un área. */
export type AreaSlug = keyof typeof AREAS;
/** Identificador de un paradigma. */
export type ParadigmSlug = keyof typeof PARADIGMS;
/** Identificador de una técnica de análisis. */
export type TechniqueSlug = keyof typeof TECHNIQUES;

/** Identificadores de un grupo, en orden, como tupla no vacía (la forma que pide `z.enum`). */
function slugsOf<K extends string>(group: Record<K, TaxonomyEntry>): [K, ...K[]] {
  return Object.keys(group) as [K, ...K[]];
}

export const AREA_SLUGS = slugsOf(AREAS);
export const PARADIGM_SLUGS = slugsOf(PARADIGMS);
export const TECHNIQUE_SLUGS = slugsOf(TECHNIQUES);

/**
 * Las tres categorías, por el segmento de URL de sus páginas (`/areas/`, `/paradigmas/`,
 * `/tecnicas/`), con los textos de su página índice.
 */
export const TAXONOMY_KINDS = {
  areas: {
    title: 'Áreas',
    singular: 'Área',
    description: 'De qué trata el problema que resuelve cada algoritmo.',
    entries: AREAS as Record<string, TaxonomyEntry>,
  },
  paradigmas: {
    title: 'Paradigmas',
    singular: 'Paradigma',
    description: 'Cómo está diseñado cada algoritmo.',
    entries: PARADIGMS as Record<string, TaxonomyEntry>,
  },
  tecnicas: {
    title: 'Técnicas de análisis',
    singular: 'Técnica',
    description:
      'Cómo se demuestra su correctitud, se calcula su costo o se prueba su cota inferior.',
    entries: TECHNIQUES as Record<string, TaxonomyEntry>,
  },
} as const;

/** Una de las tres categorías, por su segmento de URL. */
export type TaxonomyKind = keyof typeof TAXONOMY_KINDS;

/** Las categorías en el orden de la cabecera. */
export const TAXONOMY_KIND_LIST = Object.keys(TAXONOMY_KINDS) as TaxonomyKind[];

/** Ruta de la página índice de una categoría o de una de sus entradas, sin la base del sitio. */
export function taxonomyPath(kind: TaxonomyKind, slug?: string): string {
  return slug === undefined ? `/${kind}/` : `/${kind}/${slug}/`;
}

/**
 * Nombre visible de una entrada.
 *
 * @throws Si la entrada no existe: la ficha ya se validó contra la taxonomía, así que sería un error
 * del código.
 */
export function taxonomyName(kind: TaxonomyKind, slug: string): string {
  const entry = TAXONOMY_KINDS[kind].entries[slug];
  if (entry === undefined) throw new Error(`«${slug}» no existe en ${kind}.`);
  return entry.name;
}
