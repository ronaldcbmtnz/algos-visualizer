import type { PseudocodeLine } from '@/core/pseudocode';

/** Pseudocódigo de A* con heurística consistente; los pasos citan sus líneas por `id`. */
export const pseudocode: readonly PseudocodeLine[] = [
  { id: 'fn', indent: 0, text: '**función** AEstrella(S, G, h)' },
  { id: 'init', indent: 1, text: 'g[S] ← 0;  frontera ← {S}' },
  { id: 'loop', indent: 1, text: '**mientras** frontera ≠ ∅ **hacer**' },
  { id: 'expand', indent: 2, text: 'u ← sacar la de menor g + h' },
  { id: 'goal', indent: 2, text: '**si** u = G **devolver** camino(u)' },
  { id: 'close', indent: 2, text: 'cerrar u' },
  { id: 'neighbors', indent: 2, text: '**para cada** vecina v de u' },
  { id: 'skip', indent: 3, text: 'saltar v si es muro o cerrada' },
  { id: 'relax', indent: 3, text: '**si** g[u] + 1 < g[v] **entonces**' },
  { id: 'update', indent: 4, text: 'g[v] ← g[u] + 1' },
  { id: 'parent', indent: 4, text: 'padre[v] ← u' },
  { id: 'push', indent: 4, text: 'poner v en la frontera' },
  { id: 'fail', indent: 1, text: '**devolver** «no hay camino»' },
];
