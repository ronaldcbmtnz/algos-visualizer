import type { PseudocodeLine } from '@/core/pseudocode';

export const pseudocode: readonly PseudocodeLine[] = [
  { id: 'start', indent: 0, text: '**función** A*(inicio, meta, h)' },
  { id: 'init', indent: 1, text: 'frontera ← {inicio}; g[inicio] ← 0' },
  { id: 'loop', indent: 1, text: '**mientras** frontera ≠ ∅ **hacer**' },
  {
    id: 'expand',
    indent: 2,
    text: 'u ← mínimo g[u] + h(u); quitar u de frontera y añadirlo a cerrado',
  },
  { id: 'goal', indent: 2, text: '**si** u = meta **entonces devolver** camino(u)' },
  { id: 'neighbors', indent: 2, text: '**para** cada vecino v de u **hacer**' },
  { id: 'check', indent: 3, text: '**si** v es muro o no mejora g[v] **entonces** omitir v' },
  { id: 'relax', indent: 3, text: 'tentativo ← g[u] + costo(u, v)' },
  {
    id: 'update',
    indent: 3,
    text: '**si** tentativo < g[v] **entonces** padre[v] ← u; g[v] ← tentativo; frontera ← frontera ∪ {v}',
  },
  { id: 'unreachable', indent: 1, text: '**devolver** «no hay camino»' },
];
