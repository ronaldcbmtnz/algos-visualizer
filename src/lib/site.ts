/** Identidad del sitio (RNF-7): el nombre se escribe exactamente así. */
export const SITE_NAME = 'algosMATCOM';

export const SITE_DESCRIPTION =
  'Algoritmos explicados paso a paso: visualizaciones interactivas, correctitud, costo y cotas inferiores.';

/** Título de pestaña: `<página> · algosMATCOM`, o solo el nombre en la portada. */
export function pageTitle(title?: string): string {
  return title ? `${title} · ${SITE_NAME}` : SITE_NAME;
}

/** Clave de localStorage donde se recuerda el tema elegido (REQ-8.1). */
export const THEME_STORAGE_KEY = 'algosmatcom:tema';
