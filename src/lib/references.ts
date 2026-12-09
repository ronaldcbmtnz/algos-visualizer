/**
 * Referencias bibliográficas (REQ-4.5), citadas en el texto como autor y año (decidido con el
 * usuario el 2026-12-08): «(Cormen et al., 2022, cap. 32)». Cada algoritmo declara las suyas en un
 * módulo y las usa en `<Cite>` y en `<References>`.
 */

/** Una obra citada. */
export interface Reference {
  /** Identificador único en la página: el ancla de la entrada es `ref-<id>`. */
  id: string;
  /** Autores como «Apellido, Iniciales.», en el orden de la obra. */
  authors: readonly string[];
  year: number;
  title: string;
  /** Edición, por ejemplo «4.ª ed.». */
  edition?: string;
  /** Editorial, o revista con volumen y páginas. */
  publisher?: string;
  /** Enlace a la obra, si es de acceso abierto. */
  url?: string;
}

/** Apellido de un autor escrito como «Apellido, Iniciales.». */
function surname(author: string): string {
  return author.split(',')[0]?.trim() ?? author;
}

/** Une una lista en español: «A», «A y B», «A, B y C». */
function joinSpanish(items: readonly string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} y ${items.at(-1)}`;
}

/**
 * Autores de la cita en el texto: uno o dos apellidos, o el primero con «et al.» si son tres o más.
 */
export function citationAuthors(reference: Reference): string {
  const { authors } = reference;
  if (authors.length >= 3) return `${surname(authors[0]!)} et al.`;
  return joinSpanish(authors.map(surname));
}

/** Cita en el texto, sin paréntesis: «Cormen et al., 2022, cap. 32». */
export function citationText(reference: Reference, locator?: string): string {
  const base = `${citationAuthors(reference)}, ${reference.year}`;
  return locator === undefined || locator === '' ? base : `${base}, ${locator}`;
}

/**
 * Entrada de la lista de referencias en dos trozos, para poner el título en cursiva entre ellos:
 * «Cormen, T. H., … y Stein, C. (2022).» + *Introduction to Algorithms* + « (4.ª ed.). MIT Press.»
 */
export function referenceParts(reference: Reference): { lead: string; afterTitle: string } {
  const lead = `${joinSpanish(reference.authors)} (${reference.year}).`;
  const edition = reference.edition ? ` (${reference.edition})` : '';
  const publisher = reference.publisher ? `. ${reference.publisher}` : '';
  return { lead, afterTitle: `${edition}${publisher}.` };
}

/** Ordena las referencias por apellido del primer autor y año, como en una bibliografía. */
export function sortReferences(references: readonly Reference[]): Reference[] {
  return [...references].sort(
    (a, b) =>
      surname(a.authors[0] ?? '').localeCompare(surname(b.authors[0] ?? ''), 'es') ||
      a.year - b.year,
  );
}
