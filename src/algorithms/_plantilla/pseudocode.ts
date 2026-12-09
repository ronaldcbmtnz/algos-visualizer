import type { PseudocodeLine } from '@/core/pseudocode';

/** Pseudocódigo del máximo; los pasos citan sus líneas por `id`. */
export const pseudocode: readonly PseudocodeLine[] = [
  { id: 'fn', indent: 0, text: '**función** Máximo(A)' },
  { id: 'init', indent: 1, text: 'm ← A[0]' },
  { id: 'loop', indent: 1, text: '**para** i ← 1 **hasta** n − 1 **hacer**' },
  { id: 'cmp', indent: 2, text: '**si** A[i] > m **entonces**' },
  { id: 'update', indent: 3, text: 'm ← A[i]  ▹ nuevo máximo' },
  { id: 'return', indent: 1, text: '**devolver** m' },
];
