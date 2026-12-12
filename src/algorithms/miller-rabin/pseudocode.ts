import type { PseudocodeLine } from '@/core/pseudocode';

/** Pseudocódigo de Miller-Rabin; los pasos citan sus líneas por `id`. */
export const pseudocode: readonly PseudocodeLine[] = [
  { id: 'fn', indent: 0, text: '**función** MillerRabin(n, bases)' },
  { id: 'small', indent: 1, text: '**si** n ≤ 3 **devolver** primo' },
  { id: 'even', indent: 1, text: '**si** n es par **devolver** compuesto' },
  { id: 'decompose', indent: 1, text: 'n − 1 = d · 2ˢ, con d impar' },
  { id: 'loop', indent: 1, text: '**para cada** a **en** bases' },
  { id: 'power', indent: 2, text: 'x ← aᵈ mod n' },
  { id: 'start', indent: 2, text: '**si** x = 1 o x = n − 1, a pasa' },
  { id: 'repeat', indent: 2, text: '**repetir** s − 1 veces' },
  { id: 'square', indent: 3, text: 'x ← x² mod n' },
  { id: 'minus', indent: 3, text: '**si** x = n − 1, a pasa' },
  { id: 'one', indent: 3, text: '**si** x = 1 **devolver** compuesto' },
  { id: 'witness', indent: 2, text: '**si** no pasa **devolver** compuesto' },
  { id: 'done', indent: 1, text: '**devolver** probablemente primo' },
];
