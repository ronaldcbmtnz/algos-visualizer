import type { PseudocodeLine } from '@/core/pseudocode';

/** Pseudocódigo de la cadena monótona de Andrew; los pasos citan sus líneas por `id`. */
export const pseudocode: readonly PseudocodeLine[] = [
  { id: 'fn', indent: 0, text: '**función** Envolvente(S)' },
  { id: 'sort', indent: 1, text: 'ordenar S por x (y si empatan)' },
  { id: 'lo-init', indent: 1, text: 'L ← [ ]  ▹ cadena inferior' },
  { id: 'lo-loop', indent: 1, text: '**para cada** p **en** S' },
  { id: 'lo-test', indent: 2, text: '**mientras** |L| ≥ 2 **y no** Izq(L, p)' },
  { id: 'lo-pop', indent: 3, text: 'quitar el último de L' },
  { id: 'lo-push', indent: 2, text: 'añadir p a L' },
  { id: 'up-init', indent: 1, text: 'U ← [ ]  ▹ cadena superior' },
  { id: 'up-loop', indent: 1, text: '**para cada** p **en** S, al revés' },
  { id: 'up-test', indent: 2, text: '**mientras** |U| ≥ 2 **y no** Izq(U, p)' },
  { id: 'up-pop', indent: 3, text: 'quitar el último de U' },
  { id: 'up-push', indent: 2, text: 'añadir p a U' },
  { id: 'ret', indent: 1, text: '**devolver** L + U  ▹ sin repetir' },
  { id: 'izq', indent: 0, text: '▹ Izq(L, p): ¿gira a la izquierda' },
  { id: 'izq-2', indent: 0, text: '▹   el camino L[−2] → L[−1] → p?' },
];
