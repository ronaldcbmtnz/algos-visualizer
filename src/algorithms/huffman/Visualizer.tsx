import type { ArrayCell } from '@/components/svg/ArrayRow';
import Figure from '@/components/svg/Figure';
import TableView from '@/components/svg/TableView';
import TreeView from '@/components/svg/TreeView';
import { COLUMN_HEADER_HEIGHT, layoutForest, type TreeNode } from '@/components/svg/geometry';
import type { Step } from '@/core/steps';
import type { StateName } from '@/lib/palette';
import { showSymbol, type CodeTreeState } from './algorithm';

const NODE = 40;
const GAP = 52;
const LEVEL = 66;
const LEFT = 12;
const TOP = 10;
/** Banda bajo las hojas para escribir su símbolo. */
const SYMBOL_BAND = 24;
/** Separación entre el bosque y la tabla de códigos, y medidas de la tabla. */
const TABLE_GAP = 34;
const CELL_WIDTH = 72;
const CELL_HEIGHT = 30;

/**
 * Estado de cada nodo (guía visual §3):
 * - en la cola de prioridad (o grupo por partir): «frontera»;
 * - los que se sacan para fusionarse (o el grupo que se parte) y el nodo recién creado: «actual»;
 * - en la lectura de códigos, el camino de la raíz a la hoja: «aceptado».
 * El resto, neutro: el color se reserva para lo que hace el algoritmo en este paso.
 */
function nodeState(s: CodeTreeState, v: number): StateName | null {
  if (s.path.includes(v)) return 'accepted';
  if (s.picked.includes(v) || s.fresh.includes(v)) return 'current';
  if (s.pending.includes(v)) return 'frontier';
  return null;
}

/** La arista que llega a v: «aceptado» en el camino que se lee, «actual» si se acaba de crear. */
function edgeState(s: CodeTreeState, v: number, parent: number): StateName | null {
  if (s.path.includes(v) && s.path.includes(parent)) return 'accepted';
  if (s.fresh.includes(parent)) return 'current';
  return null;
}

/** El árbol que cuelga de v, con su frecuencia dentro y el bit en cada arista. */
function treeOf(s: CodeTreeState, v: number): TreeNode {
  const node = s.nodes[v]!;
  // Cada hijo lleva en su arista el bit (0 a la izquierda, 1 a la derecha) y el estado de esta.
  const child = (c: number, bit: 0 | 1): TreeNode => ({
    ...treeOf(s, c),
    edgeLabel: bit,
    edgeState: edgeState(s, c, v),
  });
  const children =
    node.left === null || node.right === null
      ? undefined
      : [child(node.left, 0), child(node.right, 1)];
  return { id: `n${v}`, label: node.weight, state: nodeState(s, v), children };
}

/** Descripción del paso para lectores de pantalla. */
function describe(s: CodeTreeState): string {
  const name = (v: number) => {
    const node = s.nodes[v]!;
    return node.symbol !== null ? showSymbol(node.symbol) : node.members.map(showSymbol).join('');
  };
  if (s.stage === 'build') {
    const trees = s.roots.map((v) => `${name(v)} (${s.nodes[v]!.weight})`).join(', ');
    return `${s.roots.length === 1 ? 'Un árbol' : `${s.roots.length} árboles`}: ${trees}.`;
  }
  const codes = s.table
    .filter((row) => row.code !== null)
    .map((row) => `${showSymbol(row.symbol)} ${row.code}`)
    .join(', ');
  return codes === '' ? 'Árbol terminado; aún no se ha leído ningún código.' : `Códigos: ${codes}.`;
}

/**
 * Dibuja el bosque de Huffman (o el árbol de Shannon-Fano): los árboles en el orden de la cola de
 * prioridad, así los dos primeros son siempre los siguientes en fusionarse; la frecuencia dentro
 * de cada nodo, el símbolo bajo cada hoja y el bit (0 o 1) en cada arista. A la derecha, la tabla
 * de códigos, que se llena al leerlos.
 */
export default function Visualizer({ step }: { step: Step<CodeTreeState> }) {
  const s = step.state;
  const forest = s.roots.map((v) => treeOf(s, v));
  const spacing = { siblingGap: GAP, levelGap: LEVEL };
  const { nodes: placed, width: forestWidth, height: forestHeight } = layoutForest(forest, spacing);
  const radius = NODE / 2;

  const tableX = LEFT + forestWidth + NODE + TABLE_GAP;
  const reading = s.path.at(-1);
  const readingSymbol = reading === undefined ? null : s.nodes[reading]!.symbol;
  const rows: ArrayCell[][] = s.table.map((row) => {
    const state: StateName | null = row.symbol === readingSymbol ? 'current' : null;
    return [
      { value: showSymbol(row.symbol), state },
      { value: row.count, state },
      { value: row.code ?? '', state },
    ];
  });

  const forestBottom = TOP + forestHeight + NODE + SYMBOL_BAND;
  const tableBottom = TOP + COLUMN_HEADER_HEIGHT + s.table.length * CELL_HEIGHT;
  const width = tableX + 3 * CELL_WIDTH + 8;
  const height = Math.max(forestBottom, tableBottom) + 8;

  return (
    <Figure width={width} height={height} label={describe(s)}>
      <TreeView
        forest={forest}
        x={LEFT}
        y={TOP}
        nodeSize={NODE}
        siblingGap={GAP}
        levelGap={LEVEL}
      />

      {/* El símbolo de cada hoja, debajo. */}
      {placed.map(({ node, x, y }) => {
        const v = Number(node.id.slice(1));
        const symbol = s.nodes[v]!.symbol;
        return symbol === null ? null : (
          <text
            key={`simbolo-${v}`}
            x={LEFT + radius + x}
            y={TOP + radius + y + radius + SYMBOL_BAND / 2 + 2}
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--ink)"
            fontSize={16}
            fontWeight={700}
            data-symbol={showSymbol(symbol)}
          >
            {showSymbol(symbol)}
          </text>
        );
      })}

      <TableView
        rows={rows}
        columnHeaders={['símbolo', 'veces', 'código']}
        x={tableX}
        y={TOP}
        cellWidth={CELL_WIDTH}
        cellHeight={CELL_HEIGHT}
      />
    </Figure>
  );
}
