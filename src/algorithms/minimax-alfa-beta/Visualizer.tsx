import Figure from '@/components/svg/Figure';
import TreeView from '@/components/svg/TreeView';
import { INDEX_BAND, layoutTree, type Point, type TreeNode } from '@/components/svg/geometry';
import type { Step } from '@/core/steps';
import type { StateName } from '@/lib/palette';
import {
  childrenOf,
  isLeaf,
  isMaxNode,
  nodeName,
  shapeOf,
  type MinimaxState,
  type TreeShape,
} from './algorithm';

/** Columna izquierda, para los rótulos de nivel («MAX», «MIN», «hojas»). */
const LEFT = 60;
/** Margen derecho: cabe la ventana α/β de los nodos más a la derecha. */
const RIGHT = 56;
const TOP = 12;
const LEVEL_GAP = 76;
/** Separación de la anotación (nombre a la izquierda, ventana a la derecha) respecto del nodo. */
const NOTE_GAP = 6;

/** Nodos y separación entre hojas: más pequeños con muchas hojas, para que el árbol quepa. */
function sizes(leaves: number): { node: number; gap: number } {
  return leaves <= 9 ? { node: 40, gap: 64 } : { node: 34, gap: 46 };
}

/** Número con el signo menos tipográfico e infinitos con su signo. */
function num(x: number | null): string {
  if (x === null) return '';
  if (x === Infinity) return '+∞';
  if (x === -Infinity) return '−∞';
  return x < 0 ? `−${-x}` : String(x);
}

/** Lo que se escribe dentro del nodo: el valor de la hoja, o el mejor valor del nodo interno. */
function nodeLabel(s: MinimaxState, shape: TreeShape, v: number): string {
  const info = s.nodes[v]!;
  if (isLeaf(shape, v)) return num(s.leaves[v - shape.firstLeaf]!);
  if (info.value !== null) return num(info.value);
  // Recién abierto: el «mejor ← −∞» (MAX) o «mejor ← +∞» (MIN) del pseudocódigo.
  if (info.status === 'current' || info.status === 'open') {
    return isMaxNode(shape, v) ? '−∞' : '+∞';
  }
  return '';
}

/** Estado del nodo (guía visual §3, árboles). */
function nodeState(s: MinimaxState, v: number): StateName | null {
  if (s.principal.includes(v)) return 'accepted';
  if (v === s.returned) return 'comparing';
  switch (s.nodes[v]!.status) {
    case 'current':
      return 'current';
    case 'open':
      return 'frontier';
    case 'done':
      return 'visited';
    case 'pruned':
      return 'discarded';
    default:
      return null;
  }
}

/** Estado de la arista que une el nodo con su padre. */
function edgeState(s: MinimaxState, v: number): StateName | null {
  const { status } = s.nodes[v]!;
  if (s.principal.includes(v)) return 'accepted';
  if (status === 'pruned') return 'discarded';
  if (v === s.returned) return 'comparing';
  // La cadena de llamadas, de la raíz al nodo actual.
  if (status === 'current' || status === 'open') return 'frontier';
  return null;
}

function buildTree(s: MinimaxState, shape: TreeShape, v: number): TreeNode {
  return {
    id: `n${v}`,
    label: nodeLabel(s, shape, v),
    state: nodeState(s, v),
    edgeState: edgeState(s, v),
    children: isLeaf(shape, v)
      ? undefined
      : childrenOf(shape, v).map((child) => buildTree(s, shape, child)),
  };
}

/** Rótulo del nivel k: quién mueve en él, o «hojas» en el último. */
function levelLabel(level: number, depth: number): string {
  if (level === depth) return depth === 0 ? 'hoja' : 'hojas';
  return level % 2 === 0 ? 'MAX' : 'MIN';
}

/** Descripción del paso para lectores de pantalla. */
function describe(s: MinimaxState, shape: TreeShape): string {
  const leaves = s.leaves.length;
  const evaluated = s.nodes.filter((node, v) => isLeaf(shape, v) && node.value !== null).length;
  const pruned = s.nodes.filter((node, v) => isLeaf(shape, v) && node.status === 'pruned').length;
  const levels = shape.depth === 1 ? '1 nivel' : `${shape.depth} niveles`;
  const info = s.nodes[s.current]!;
  const where =
    s.principal.length > 0
      ? `Terminado: el valor del juego es ${num(s.nodes[0]!.value)}.`
      : isLeaf(shape, s.current)
        ? `Nodo actual: la hoja ${s.current - shape.firstLeaf}.`
        : `Nodo actual: ${nodeName(s.current)} (${isMaxNode(shape, s.current) ? 'MAX' : 'MIN'})` +
          (s.pruning && info.alpha !== null
            ? `, con α = ${num(info.alpha)} y β = ${num(info.beta)}.`
            : '.');
  return (
    `Árbol de juego con b = ${s.branching} y ${levels}. ${where} ` +
    `Hojas evaluadas: ${evaluated} de ${leaves}; hojas podadas: ${pruned}.`
  );
}

/**
 * Dibuja el árbol de juego: los niveles MAX y MIN rotulados a la izquierda, el nombre de cada
 * nodo interno a su izquierda y, junto a cada nodo de la pila de llamadas, su ventana α/β. Bajo
 * cada hoja, su posición en la entrada. El nodo actual va en «actual», la cadena de llamadas en
 * «frontera», el hijo que acaba de devolver su valor en «comparando», lo ya evaluado rayado, lo
 * podado discontinuo y, al final, el camino principal con trazo doble.
 */
export default function Visualizer({ step }: { step: Step<MinimaxState> }) {
  const s = step.state;
  const shape = shapeOf({ branching: s.branching, leaves: s.leaves });
  const { node, gap } = sizes(s.leaves.length);
  const root = buildTree(s, shape, 0);
  const radius = node / 2;

  // Las mismas posiciones que calcula TreeView, para colocar las anotaciones.
  const { nodes: placed } = layoutTree(root, { siblingGap: gap, levelGap: LEVEL_GAP });
  const center = new Map<string, Point>(
    placed.map((p) => [p.node.id, { x: LEFT + radius + p.x, y: TOP + radius + p.y }]),
  );
  const at = (v: number) => center.get(`n${v}`)!;

  const width = LEFT + (s.leaves.length - 1) * gap + node + RIGHT;
  const height = TOP + shape.depth * LEVEL_GAP + node + INDEX_BAND + 8;
  const internal = Array.from({ length: shape.firstLeaf }, (_, v) => v);
  const stack = internal.filter((v) => {
    const { status } = s.nodes[v]!;
    return status === 'current' || status === 'open';
  });

  return (
    <Figure width={width} height={height} label={describe(s, shape)}>
      {/* Rótulos de nivel: quién mueve en cada uno. */}
      {Array.from({ length: shape.depth + 1 }, (_, level) => (
        <text
          key={`nivel-${level}`}
          x={8}
          y={TOP + radius + level * LEVEL_GAP}
          dominantBaseline="central"
          fill="var(--ink-muted)"
          fontSize={14}
          fontWeight={700}
        >
          {levelLabel(level, shape.depth)}
        </text>
      ))}

      <TreeView
        root={root}
        x={LEFT}
        y={TOP}
        nodeSize={node}
        siblingGap={gap}
        levelGap={LEVEL_GAP}
      />

      {/* Nombre de cada nodo interno, a su izquierda. */}
      {internal.map((v) => (
        <text
          key={`nombre-${v}`}
          x={at(v).x - radius - NOTE_GAP}
          y={at(v).y}
          textAnchor="end"
          dominantBaseline="central"
          fill="var(--ink-muted)"
          fontSize={14}
          fontWeight={700}
        >
          {nodeName(v)}
        </text>
      ))}

      {/* Posición de cada hoja en la entrada, debajo. */}
      {s.leaves.map((_, leaf) => {
        const p = at(shape.firstLeaf + leaf);
        return (
          <text
            key={`posicion-${leaf}`}
            x={p.x}
            y={p.y + radius + INDEX_BAND / 2 + 2}
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--ink-muted)"
            fontSize={14}
            className="font-mono"
          >
            {leaf}
          </text>
        );
      })}

      {/* Ventana α/β de cada nodo en la pila de llamadas, a su derecha. */}
      {s.pruning &&
        stack.map((v) => {
          const { alpha, beta } = s.nodes[v]!;
          const p = at(v);
          return (
            <text
              key={`ventana-${v}`}
              x={p.x + radius + NOTE_GAP}
              y={p.y}
              fill="var(--ink)"
              fontSize={14}
              className="font-mono"
              data-window={nodeName(v)}
            >
              <tspan x={p.x + radius + NOTE_GAP} dy="-0.35em">
                α {num(alpha)}
              </tspan>
              <tspan x={p.x + radius + NOTE_GAP} dy="1.15em">
                β {num(beta)}
              </tspan>
            </text>
          );
        })}
    </Figure>
  );
}
