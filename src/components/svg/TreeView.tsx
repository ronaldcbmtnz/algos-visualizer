import Edge from './Edge';
import { layoutForest, layoutTree, type PlacedNode, type TreeNode } from './geometry';
import StateMark from './StateMark';

/** Medidas y posición de `TreeView`. */
interface TreeViewLayout {
  /** Esquina superior izquierda del árbol (o del bosque). */
  x?: number;
  y?: number;
  /** Diámetro de cada nodo. */
  nodeSize?: number;
  /** Distancia horizontal entre hojas consecutivas. */
  siblingGap?: number;
  /** Distancia vertical entre niveles. */
  levelGap?: number;
}

/** Un solo árbol. */
interface SingleTree {
  /** Raíz del árbol. */
  root: TreeNode;
  forest?: never;
}

/** Un bosque: los árboles uno al lado del otro, en el orden dado, con las raíces arriba. */
interface Forest {
  /** Raíces de los árboles, de izquierda a derecha. */
  forest: readonly TreeNode[];
  root?: never;
}

/** Props de `TreeView`: un árbol (`root`) o un bosque (`forest`), nunca los dos. */
export type TreeViewProps = TreeViewLayout & (SingleTree | Forest);

/**
 * Árbol (o bosque) con estados en nodos y aristas (Huffman, Minimax): las ramas podadas van como
 * «descartado» y el valor final propagado como «aceptado» (guía visual §3). Los nodos se
 * identifican por `id`, así que se animan cuando el árbol se reorganiza entre pasos: en Huffman,
 * dos árboles del bosque se fusionan y el nuevo se coloca en su sitio de la cola.
 */
export default function TreeView(props: TreeViewProps) {
  const { x = 0, y = 0, nodeSize = 40, siblingGap = 56, levelGap = 72 } = props;
  const spacing = { siblingGap, levelGap };
  const { nodes } =
    props.forest !== undefined
      ? layoutForest(props.forest, spacing)
      : layoutTree(props.root, spacing);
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
