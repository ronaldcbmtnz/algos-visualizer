import type { PseudocodeLine } from '@/core/pseudocode';

/**
 * Pseudocódigo de KMP, con una comparación por vuelta de cada bucle (ver `algorithm.ts`). Los
 * pasos citan sus líneas por `id`; al reescribir una línea se conserva su `id`.
 */
export const pseudocode: readonly PseudocodeLine[] = [
  { id: 'pi-fn', indent: 0, text: '**función** Prefijo(P)' },
  { id: 'pi-init', indent: 1, text: 'π[0] ← 0;  i ← 1;  k ← 0' },
  { id: 'pi-loop', indent: 1, text: '**mientras** i < m **hacer**' },
  { id: 'pi-cmp', indent: 2, text: '**si** P[i] = P[k] **entonces**' },
  { id: 'pi-ext', indent: 3, text: 'k ← k + 1;  π[i] ← k' },
  { id: 'pi-next', indent: 3, text: 'i ← i + 1' },
  { id: 'pi-back', indent: 2, text: '**si no, si** k > 0 **entonces**' },
  { id: 'pi-fall', indent: 3, text: 'k ← π[k − 1]  ▹ borde más corto' },
  { id: 'pi-else', indent: 2, text: '**si no**' },
  { id: 'pi-zero', indent: 3, text: 'π[i] ← 0;  i ← i + 1' },
  { id: 'pi-ret', indent: 1, text: '**devolver** π' },
  { id: 'k-fn', indent: 0, text: '**función** KMP(T, P)' },
  { id: 'k-init', indent: 1, text: 'π ← Prefijo(P);  i ← 0;  q ← 0' },
  { id: 'k-loop', indent: 1, text: '**mientras** i < n **hacer**' },
  { id: 'k-cmp', indent: 2, text: '**si** T[i] = P[q] **entonces**' },
  { id: 'k-ext', indent: 3, text: 'i ← i + 1;  q ← q + 1' },
  { id: 'k-full', indent: 3, text: '**si** q = m **entonces**' },
  { id: 'k-rep', indent: 4, text: 'reportar aparición en i − m' },
  { id: 'k-reset', indent: 4, text: 'q ← π[m − 1]  ▹ solapes' },
  { id: 'k-back', indent: 2, text: '**si no, si** q > 0 **entonces**' },
  { id: 'k-fall', indent: 3, text: 'q ← π[q − 1]  ▹ i no retrocede' },
  { id: 'k-else', indent: 2, text: '**si no**' },
  { id: 'k-adv', indent: 3, text: 'i ← i + 1' },
];
