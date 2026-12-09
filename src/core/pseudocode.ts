/**
 * Pseudocódigo de un algoritmo (plan.md, «Contratos de interfaz»; guía de contenido §5).
 *
 * Cada línea tiene un identificador estable que los pasos citan para resaltarla. Las palabras
 * clave se marcan a mano con `**…**` (decidido con el usuario) y los comentarios empiezan con `▹`.
 */

/** Una línea de pseudocódigo. */
export interface PseudocodeLine {
  /** Identificador estable: los pasos lo citan en `Step.line`. */
  id: string;
  /** Texto de la línea, con las palabras clave entre `**`. */
  text: string;
  /** Nivel de sangría, desde 0. */
  indent: number;
}

/** Trozo de una línea según cómo se muestra. */
export interface PseudocodeSegment {
  /** `keyword` va en negrita y `comment` como comentario. */
  kind: 'text' | 'keyword' | 'comment';
  /** Texto del trozo, ya sin los `**`. */
  text: string;
}

/** Marca de comentario del pseudocódigo. */
export const COMMENT_MARK = '▹';

const KEYWORD = /\*\*(.+?)\*\*/g;

/**
 * Divide una línea en texto, palabras clave (`**para**`) y comentario (desde `▹` hasta el final).
 * Dentro del comentario no se buscan palabras clave, y un `**` sin cerrar se deja tal cual.
 */
export function parsePseudocode(text: string): PseudocodeSegment[] {
  const segments: PseudocodeSegment[] = [];
  const commentAt = text.indexOf(COMMENT_MARK);
  const code = commentAt === -1 ? text : text.slice(0, commentAt);

  let last = 0;
  for (const match of code.matchAll(KEYWORD)) {
    if (match.index > last) segments.push({ kind: 'text', text: code.slice(last, match.index) });
    segments.push({ kind: 'keyword', text: match[1] ?? '' });
    last = match.index + match[0].length;
  }
  if (last < code.length) segments.push({ kind: 'text', text: code.slice(last) });
  if (commentAt !== -1) segments.push({ kind: 'comment', text: text.slice(commentAt) });
  return segments;
}
