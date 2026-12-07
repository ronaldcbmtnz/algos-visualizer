const EXTERNAL = /^(?:[a-z][a-z\d+\-.]*:|\/\/|#)/i;

/**
 * Antepone la ruta base del sitio (`/algos-visualizer` en GitHub Pages, RNF-5)
 * a un enlace interno. Los enlaces externos, `mailto:` y las anclas `#…` no se tocan.
 *
 * Úsala en TODO enlace interno: `withBase('/algoritmos/kmp/')`.
 */
export function withBase(path: string, base: string = import.meta.env.BASE_URL): string {
  if (EXTERNAL.test(path)) return path;
  const prefix = base.endsWith('/') ? base.slice(0, -1) : base;
  const suffix = path.startsWith('/') ? path : `/${path}`;
  return `${prefix}${suffix}`;
}
