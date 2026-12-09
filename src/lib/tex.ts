/**
 * Fórmulas TeX que no pasan por el Markdown, como las de la ficha (`cost.time`,
 * `lowerBound.bound`): se renderizan con KaTeX en build, con las mismas opciones que el plugin de
 * Markdown (`src/lib/markdown/katex.ts`), así se ven igual y sin JavaScript (REQ-4.6).
 */
import katex from 'katex';

/**
 * Convierte TeX en HTML de KaTeX. Un TeX inválido lanza un error que nombra la fórmula, así la
 * construcción falla en vez de publicar una fórmula rota.
 */
export function renderTex(tex: string, display = false): string {
  try {
    return katex.renderToString(tex, {
      displayMode: display,
      throwOnError: true,
      output: 'htmlAndMathml',
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Fórmula inválida: "${tex}"\n${reason}`, { cause: error });
  }
}
