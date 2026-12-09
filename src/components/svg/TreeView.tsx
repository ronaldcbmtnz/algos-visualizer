import Edge from './Edge';
import { layoutTree, type PlacedNode, type TreeNode } from './geometry';
import StateMark from './StateMark';

/** Props de `TreeView`. */
export interface TreeViewProps {
  /** Raíz del árbol. */
  root: TreeNode;
  /** Esquina superior izquierda del árbol. */
  x?: number;
  y?: number;
  /** Diámetro de cada nodo. */
  nodeSize?: number;
  /** Distancia horizontal entre hojas consecutivas. */
  siblingGap?: number;
  /** Distancia vertical entre niveles. */
  levelGap?: number;
}

/**
 * Árbol con estados en nodos y aristas (Huffman, Minimax): las ramas podadas van como
 * «descartado» y el valor final propagado como «aceptado» (guía visual §3). Los nodos se
 * identifican por `id`, así que se animan cuando el árbol se reorganiza entre pasos.
 */
export default function TreeView({
  root,
  x = 0,
  y = 0,
  nodeSize = 40,
  siblingGap = 56,
  levelGap = 72,
}: TreeViewProps) {
  const { nodes } = layoutTree(root, { siblingGap, levelGap });
  const at = (placed: PlacedNode) => ({
    x: x + nodeSize / 2 + placed.x,
    y: y + nodeSize / 2 + placed.y,
  });

  return (
    <g>
      {nodes.map((placed) =>
        placed.parent === null ? null : (
          <Edge
            key={`arista-${placed.node.id}`}
            from={at(placed.parent)}
            to={at(placed)}
            state={placed.node.edgeState}
            label={placed.node.edgeLabel}
          />
        ),
      )}
      {nodes.map((placed) => {
        const center = at(placed);
        return (
          <StateMark
            key={placed.node.id}
            shape="circle"
            x={center.x}
            y={center.y}
            width={nodeSize}
            state={placed.node.state}
            label={placed.node.label}
          />
        );
      })}
    </g>
  );
}
