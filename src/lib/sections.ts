/**
 * Secciones obligatorias de la página de un algoritmo (REQ-4.1), con los títulos exactos y en el
 * orden de la guía de contenido (§3). Entre ellas pueden ir las recomendadas, como «Compruébalo
 * tú» o «Pon a prueba lo aprendido».
 */
export const REQUIRED_SECTIONS = [
  '¿Para qué sirve?',
  'Intuición con un ejemplo',
  'La idea en 60 segundos',
  'Míralo funcionar',
  'Pseudocódigo',
  'El caso general',
  '¿Por qué es correcto?',
  '¿Cuánto cuesta?',
  '¿Se puede hacer mejor?',
  'Referencias',
] as const;

/**
 * Comprueba que los títulos `##` de una página contengan todas las secciones obligatorias en el
 * orden de la guía (decidido con el usuario el 2026-12-09).
 *
 * @returns Los problemas encontrados, en español; vacía si la página cumple.
 */
export function sectionProblems(headings: readonly string[]): string[] {
  const titles = headings.map((heading) => heading.trim());
  const missing = REQUIRED_SECTIONS.filter((section) => !titles.includes(section));
  const problems: string[] = [];
  if (missing.length > 0) {
    problems.push(`Faltan secciones obligatorias: ${missing.map((s) => `«${s}»`).join(', ')}.`);
  }

  const present = REQUIRED_SECTIONS.filter((section) => titles.includes(section));
  present.forEach((section, i) => {
    const previous = present[i - 1];
    if (previous !== undefined && titles.indexOf(section) < titles.indexOf(previous)) {
      problems.push(`La sección «${section}» debe ir después de «${previous}».`);
    }
  });
  return problems;
}
