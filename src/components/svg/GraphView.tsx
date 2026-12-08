import type { StateName } from '@/lib/palette';
import Edge from './Edge';
import { trimSegment } from './geometry';
import StateMark from './StateMark';

/** Nodo de un grafo, con su posición en el dibujo. */
export interface GraphNode {
  /** Identificador estable entre pasos. */
  id: string;
  /** Centro del nodo. */
  x: number;
  y: number;
  /** Texto dentro del nodo. */
  label?: string | number | undefined;
  /** Estado del nodo. */
  state?: StateName | null | undefined;
}

/** Arista entre dos nodos, por su `id`. */
export interface GraphEdge {
  from: string;
  to: string;
  /** Etiqueta en el punto medio (por ejemplo, el peso). */
  label?: string | number | undefined;
  /** Estado de la arista. */
  state?: StateName | null | undefined;
  /** Si lleva punta de flecha en `to`. */
  directed?: boolean | undefined;
}

/** Props de `GraphView`. */
export interface GraphViewProps {
  nodes: readonly GraphNode[];
  edges: readonly GraphEdge[];
  /** Diámetro de cada nodo. */
  nodeSize?: number;
}

/**
 * Grafo con las posiciones que da el visualizador (plan.md: «las posiciones son fijas o se calculan
 * a mano»). Las aristas dirigidas se acortan para que la punta de flecha no quede bajo el nodo.
 *
 * @throws Si una arista nombra un nodo que no existe: es un error del visualizador.
 */
export default function GraphView({ nodes, edges, nodeSize = 40 }: GraphViewProps) {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const radius = nodeSize / 2;

  return (
    <g>
      {edges.map((edge) => {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        if (from === undefined || to === undefined) {
          throw new Error(`La arista ${edge.from} → ${edge.to} nombra un nodo que no existe.`);
        }
        const [start, end] =
          edge.directed === true ? trimSegment(from, to, radius, radius + 2) : [from, to];
        return (
          <Edge
            key={`${edge.from}-${edge.to}`}
            from={start}
            to={end}
            state={edge.state}
            label={edge.label}
            directed={edge.directed}
          />
        );
      })}
      {nodes.map((node) => (
        <StateMark
          key={node.id}
          shape="circle"
          x={node.x}
          y={node.y}
          width={nodeSize}
          state={node.state}
          label={node.label}
        />
      ))}
    </g>
  );
}
