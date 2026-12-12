import type { PseudocodeLine } from '@/core/pseudocode';

/**
 * Pseudocódigo de Huffman, en dos funciones: `Huffman` construye el árbol con una cola de prioridad
 * y `Códigos` lo recorre para leer el código de cada símbolo. Las líneas son cortas (unos 30
 * caracteres) para que quepan en el panel. Los pasos citan sus líneas por `id`; al reescribir una
 * línea se conserva su `id`.
 */
export const pseudocode: readonly PseudocodeLine[] = [
  { id: 'fn', indent: 0, text: '**función** Huffman(T)' },
  { id: 'init', indent: 1, text: 'Q ← una hoja por símbolo' },
  { id: 'loop', indent: 1, text: '**mientras** |Q| > 1 **hacer**' },
  { id: 'pop-x', indent: 2, text: 'x ← SacarMínimo(Q)' },
  { id: 'pop-y', indent: 2, text: 'y ← SacarMínimo(Q)' },
  { id: 'node', indent: 2, text: 'z ← nodo con hijos x e y' },
  { id: 'weight', indent: 2, text: 'f(z) ← f(x) + f(y)' },
  { id: 'push', indent: 2, text: 'Meter(Q, z)' },
  { id: 'ret', indent: 1, text: '**devolver** el árbol de Q' },
  { id: 'codes-fn', indent: 0, text: '**función** Códigos(v, p)' },
  { id: 'codes-leaf', indent: 1, text: '**si** v es hoja **entonces**' },
  { id: 'codes-set', indent: 2, text: 'código(v) ← p' },
  { id: 'codes-root', indent: 2, text: '▹ si v es la raíz: «0»' },
  { id: 'codes-else', indent: 1, text: '**si no**' },
  { id: 'codes-left', indent: 2, text: 'Códigos(izq(v), p0)' },
  { id: 'codes-right', indent: 2, text: 'Códigos(der(v), p1)' },
];
