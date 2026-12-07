/** Cálculo de contraste según WCAG 2.1 (https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio). */

const HEX = /^#([0-9a-f]{6})$/i;

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Luminancia relativa de un color `#RRGGBB`, entre 0 (negro) y 1 (blanco). */
export function relativeLuminance(hex: string): number {
  const match = HEX.exec(hex);
  if (!match?.[1]) throw new Error(`Color no válido: "${hex}" (se espera #RRGGBB)`);
  const n = Number.parseInt(match[1], 16);
  const r = channel((n >> 16) & 0xff);
  const g = channel((n >> 8) & 0xff);
  const b = channel(n & 0xff);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Razón de contraste entre dos colores, de 1 (iguales) a 21 (negro sobre blanco). */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}

/** Mínimos WCAG AA: texto normal, texto grande (≥ 14 px en negrita) y objetos gráficos. */
export const WCAG_AA = { text: 4.5, largeText: 3, graphics: 3 } as const;
