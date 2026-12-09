/**
 * Filtros del catálogo de la portada (REQ-1.2, REQ-1.5). Mejora el HTML de `Catalog.astro`: sin
 * JavaScript se ven todas las tarjetas; con él aparecen los filtros y se ocultan las que no cumplen.
 */
import { matchesFilters, type FilterSelection } from '@/lib/catalog';

/** Texto del recuento: «6 algoritmos» o, con filtros, «Mostrando 2 de 6 algoritmos». */
export function countText(shown: number, total: number): string {
  const noun = (n: number) => (n === 1 ? 'algoritmo' : 'algoritmos');
  return shown === total
    ? `${total} ${noun(total)}`
    : `Mostrando ${shown} de ${total} ${noun(total)}`;
}

/** Valores marcados en el formulario de filtros. */
function readSelection(form: HTMLFormElement): FilterSelection {
  const checked = (name: string) =>
    new Set(
      [...form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)].map(
        (input) => input.value,
      ),
    );
  return {
    areas: checked('areas'),
    paradigms: checked('paradigms'),
    techniques: checked('techniques'),
  };
}

/** Aplica los filtros a las tarjetas y actualiza el recuento y el estado vacío. Devuelve cuántas quedan. */
export function applyFilters(root: HTMLElement): number {
  const form = root.querySelector<HTMLFormElement>('[data-catalog-filters]');
  if (form === null) return 0;
  const selection = readSelection(form);
  const items = [...root.querySelectorAll<HTMLElement>('[data-catalog-item]')];

  let shown = 0;
  for (const item of items) {
    const visible = matchesFilters(
      {
        area: item.dataset['area'] ?? '',
        paradigms: (item.dataset['paradigms'] ?? '').split(' '),
        techniques: (item.dataset['techniques'] ?? '').split(' '),
      },
      selection,
    );
    item.hidden = !visible;
    if (visible) shown += 1;
  }

  const count = root.querySelector('[data-catalog-count]');
  if (count) count.textContent = countText(shown, items.length);
  const empty = root.querySelector<HTMLElement>('[data-catalog-empty]');
  if (empty) empty.hidden = shown > 0;
  return shown;
}

/** Prepara un catálogo: muestra los filtros, reacciona a ellos y conecta «Quitar filtros». */
export function setupCatalog(root: HTMLElement): void {
  const form = root.querySelector<HTMLFormElement>('[data-catalog-filters]');
  if (form === null || root.dataset['catalogReady'] === 'true') return;
  root.dataset['catalogReady'] = 'true';

  form.hidden = false;
  form.addEventListener('change', () => applyFilters(root));
  root.querySelector('[data-catalog-clear]')?.addEventListener('click', () => {
    form.reset();
    applyFilters(root);
    // El botón desaparece con el estado vacío: el foco vuelve al primer filtro.
    form.querySelector<HTMLInputElement>('input')?.focus();
  });
  applyFilters(root);
}

/** Prepara todos los catálogos de la página. */
export function setupCatalogs(scope: ParentNode = document): void {
  for (const root of scope.querySelectorAll<HTMLElement>('[data-catalog]')) setupCatalog(root);
}
