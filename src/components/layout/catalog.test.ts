import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { builtinEnvironments } from 'vitest/runtime';
import type { AlgorithmEntry } from '@/lib/algorithms';
import Catalog from './Catalog.astro';
import { applyFilters, countText, setupCatalog } from './catalog-filter';

/** Una entrada de la colección con lo mínimo que usa el catálogo. */
function entry(id: string, area: string, paradigms: string[], techniques: string[]) {
  return {
    id,
    data: {
      title: id,
      summary: `Resumen de ${id}.`,
      area,
      paradigms,
      techniques,
      draft: false,
    },
  } as unknown as AlgorithmEntry;
}

const ENTRIES = [
  entry('kmp', 'cadenas', ['preprocesamiento'], ['amortizado', 'adversario']),
  entry('huffman', 'compresion', ['voraz'], ['intercambio']),
  entry('a-estrella', 'grafos', ['busqueda-informada'], ['admisibilidad', 'amortizado']),
];

// El .astro se renderiza en Node; después se activa jsdom para probar el script sobre ese HTML.
let catalogHtml = '';
let emptyHtml = '';
let teardown: () => unknown;

beforeAll(async () => {
  const container = await AstroContainer.create();
  catalogHtml = await container.renderToString(Catalog, { props: { entries: ENTRIES } });
  emptyHtml = await container.renderToString(Catalog, { props: { entries: [] } });
  const environment = await builtinEnvironments.jsdom.setup(globalThis, {});
  teardown = () => environment.teardown(globalThis);
});

afterAll(async () => {
  await teardown();
});

/** Pone el catálogo en la página y devuelve su raíz. */
function mount(html = catalogHtml): HTMLElement {
  document.body.innerHTML = html;
  return document.querySelector<HTMLElement>('[data-catalog]')!;
}

const visibleTitles = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>('[data-catalog-item]')]
    .filter((item) => !item.hidden)
    .map((item) => item.querySelector('a')!.textContent!.trim());
const count = (root: HTMLElement) => root.querySelector('[data-catalog-count]')!.textContent;
const check = (root: HTMLElement, name: string, value: string) => {
  root.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`)!.checked = true;
  applyFilters(root);
};

describe('catálogo sin JavaScript', () => {
  it('muestra todas las tarjetas y deja los filtros ocultos (REQ-1.1)', () => {
    const root = mount();

    expect(visibleTitles(root)).toEqual(['kmp', 'huffman', 'a-estrella']);
    expect(root.querySelector<HTMLFormElement>('[data-catalog-filters]')!.hidden).toBe(true);
    expect(count(root)?.trim()).toBe('3 algoritmos');
  });

  it('cada tarjeta enseña su área, paradigmas y técnicas, enlazados a sus páginas', () => {
    const root = mount();
    const kmp = root.querySelector('[data-catalog-item]')!;

    expect(kmp.textContent).toContain('Cadenas');
    expect(kmp.textContent).toContain('Preprocesamiento');
    expect(kmp.textContent).toContain('Argumento adversario');
    expect(kmp.querySelector('a[href$="/tecnicas/amortizado/"]')).not.toBeNull();
  });

  it('solo ofrece los valores que usa algún algoritmo', () => {
    const root = mount();
    const areas = [...root.querySelectorAll<HTMLInputElement>('input[name="areas"]')];

    expect(areas.map((input) => input.value)).toEqual(['cadenas', 'compresion', 'grafos']);
  });
});

describe('catálogo con JavaScript (REQ-1.2, REQ-1.5)', () => {
  let root: HTMLElement;

  beforeEach(() => {
    root = mount();
    setupCatalog(root);
  });

  it('muestra los filtros', () => {
    expect(root.querySelector<HTMLFormElement>('[data-catalog-filters]')!.hidden).toBe(false);
  });

  it('dentro de una categoría combina con «o» y entre categorías con «y»', () => {
    check(root, 'areas', 'cadenas');
    expect(visibleTitles(root)).toEqual(['kmp']);
    expect(count(root)).toBe('Mostrando 1 de 3 algoritmos');

    check(root, 'areas', 'grafos');
    expect(visibleTitles(root)).toEqual(['kmp', 'a-estrella']);

    check(root, 'techniques', 'admisibilidad');
    expect(visibleTitles(root)).toEqual(['a-estrella']);
  });

  it('sin resultados lo dice y ofrece «Quitar filtros», que vuelve a mostrar todo', () => {
    check(root, 'areas', 'compresion');
    check(root, 'techniques', 'amortizado');

    const empty = root.querySelector<HTMLElement>('[data-catalog-empty]')!;
    expect(visibleTitles(root)).toEqual([]);
    expect(empty.hidden).toBe(false);
    expect(empty.textContent).toContain('Ningún algoritmo cumple todos los filtros a la vez.');

    root.querySelector<HTMLButtonElement>('[data-catalog-clear]')!.click();
    expect(visibleTitles(root)).toHaveLength(3);
    expect(empty.hidden).toBe(true);
    expect(document.activeElement).toBe(root.querySelector('input'));
  });
});

describe('catálogo vacío', () => {
  it('sin algoritmos publicados lo explica y no muestra filtros', () => {
    const root = mount(emptyHtml);

    expect(root.textContent).toContain('Todavía no hay algoritmos publicados');
    expect(root.querySelector('[data-catalog-filters]')).toBeNull();
  });
});

describe('countText', () => {
  it('dice cuántos hay y, con filtros, cuántos se muestran', () => {
    expect(countText(1, 1)).toBe('1 algoritmo');
    expect(countText(6, 6)).toBe('6 algoritmos');
    expect(countText(0, 6)).toBe('Mostrando 0 de 6 algoritmos');
  });
});
