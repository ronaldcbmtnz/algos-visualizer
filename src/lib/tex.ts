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

/** Escapa los caracteres con significado en HTML. */
function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Convierte en HTML un texto corto con fórmulas entre `$…$`, como las notas de la ficha
 * (`cost.timeNote`, `lowerBound.model`), que no pasan por el Markdown. Lo que queda fuera de los
 * `$` es texto literal, sin más marcado. Un `$` sin pareja lanza un error.
 */
export function renderTextWithTex(text: string): string {
  const parts = text.split('$');
  if (parts.length % 2 === 0) throw new Error(`Falta cerrar una fórmula con $ en: "${text}"`);
  return parts.map((part, i) => (i % 2 === 1 ? renderTex(part) : escapeHtml(part))).join('');
}
