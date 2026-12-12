import type { PseudocodeLine } from '@/core/pseudocode';

export const pseudocode: readonly PseudocodeLine[] = [
  { id: 'trivial', indent: 0, text: '**función** MillerRabin(n, bases)' },
  { id: 'trivial-case', indent: 1, text: '**si** n < 4 **entonces devolver** primo si n ∈ {2, 3}' },
  { id: 'even-check', indent: 1, text: '**si** n es par **entonces devolver** compuesto' },
  { id: 'decompose', indent: 1, text: 'escribir n − 1 = d · 2ˢ, con d impar' },
  { id: 'base', indent: 1, text: '**para** cada base a **hacer**' },
  { id: 'gcd', indent: 2, text: '**si** mcd(a, n) > 1 **entonces devolver** compuesto' },
  { id: 'power', indent: 2, text: 'x ← aᵈ mod n' },
  {
    id: 'accept',
    indent: 2,
    text: '**si** x = 1 o x = n − 1 **entonces** pasar a la base siguiente',
  },
  { id: 'square-loop', indent: 2, text: '**para** r ← 1 **hasta** s − 1 **hacer**' },
  { id: 'square', indent: 3, text: 'x ← x² mod n' },
  {
    id: 'accept-square',
    indent: 3,
    text: '**si** x = n − 1 **entonces** la base pasa; salir del bucle de cuadrados',
  },
  { id: 'witness', indent: 2, text: '**devolver** «compuesto; a es testigo»' },
  { id: 'done', indent: 1, text: '**devolver** «probablemente primo»' },
];
