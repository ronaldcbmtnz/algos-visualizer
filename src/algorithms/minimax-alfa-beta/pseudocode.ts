import type { PseudocodeLine } from '@/core/pseudocode';

/**
 * Pseudocódigo de minimax con poda α-β, en la forma «fail-soft» de `algorithm.ts`: cada nodo
 * devuelve el mejor valor que encontró, y deja de mirar hijos en cuanto α ≥ β. Las líneas son
 * cortas (como mucho unos 30 caracteres) para que quepan en el panel sin cortarse.
 *
 * Los pasos citan sus líneas por `id`; al reescribir una línea se conserva su `id`. Un paso cita
 * la última línea que ejecuta: al llegar el valor de un hijo, la que actualiza α (o β).
 */
export const pseudocode: readonly PseudocodeLine[] = [
  { id: 'fn', indent: 0, text: '**función** AlfaBeta(v, α, β)' },
  { id: 'leaf-if', indent: 1, text: '**si** v es hoja **entonces**' },
  { id: 'leaf', indent: 2, text: '**devolver** valor(v)' },
  { id: 'max', indent: 1, text: '**si** v es MAX **entonces**' },
  { id: 'max-init', indent: 2, text: 'mejor ← −∞' },
  { id: 'max-loop', indent: 2, text: '**para** cada hijo h de v **hacer**' },
  { id: 'max-call', indent: 3, text: 'x ← AlfaBeta(h, α, β)' },
  { id: 'max-best', indent: 3, text: 'mejor ← máx(mejor, x)' },
  { id: 'max-upd', indent: 3, text: 'α ← máx(α, mejor)' },
  { id: 'max-test', indent: 3, text: '**si** α ≥ β **entonces**' },
  { id: 'max-cut', indent: 4, text: '**devolver** mejor  ▹ poda' },
  { id: 'max-ret', indent: 2, text: '**devolver** mejor' },
  { id: 'min', indent: 1, text: '**si no**  ▹ v es MIN' },
  { id: 'min-init', indent: 2, text: 'mejor ← +∞' },
  { id: 'min-loop', indent: 2, text: '**para** cada hijo h de v **hacer**' },
  { id: 'min-call', indent: 3, text: 'x ← AlfaBeta(h, α, β)' },
  { id: 'min-best', indent: 3, text: 'mejor ← mín(mejor, x)' },
  { id: 'min-upd', indent: 3, text: 'β ← mín(β, mejor)' },
  { id: 'min-test', indent: 3, text: '**si** α ≥ β **entonces**' },
  { id: 'min-cut', indent: 4, text: '**devolver** mejor  ▹ poda' },
  { id: 'min-ret', indent: 2, text: '**devolver** mejor' },
  { id: 'call', indent: 0, text: 'valor ← AlfaBeta(raíz, −∞, +∞)' },
];
