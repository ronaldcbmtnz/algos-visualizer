/**
 * Geometría de las primitivas SVG: dónde cae cada celda, nodo o punto. Son funciones puras, así se
 * prueban sin dibujar y los visualizadores pueden colocar arcos o flechas sobre las primitivas.
 */
import type { StateName } from '@/lib/palette';

/** Un punto del dibujo. */
export interface Point {
  x: number;
  y: number;
}

/** Lado por defecto de una celda de `ArrayRow`. */
export const CELL_SIZE = 44;
/** Separación por defecto entre celdas de `ArrayRow`. */
export const CELL_GAP = 4;
/** Alto de la banda de índices bajo una fila de celdas. */
export const INDEX_BAND = 22;
/** Alto de la banda de marcadores (i, j…) bajo los índices. */
export const POINTER_BAND = 36;
/** Ancho de la columna de encabezados de fila de `TableView`. */
export const ROW_HEADER_WIDTH = 44;
/** Alto de la fila de encabezados de columna de `TableView`. */
export const COLUMN_HEADER_HEIGHT = 24;

/** Geometría de una fila de celdas (`ArrayRow`). */
export interface RowGeometry {
  /** Esquina superior izquierda de la primera celda. */
  x?: number;
  y?: number;
  /** Lado de cada celda. */
  cellSize?: number;
  /** Separación entre celdas. */
  gap?: number;
}

/** Centro de la celda `index` de una fila. */
export function cellCenter(
  index: number,
  { x = 0, y = 0, cellSize = CELL_SIZE, gap = CELL_GAP }: RowGeometry = {},
): Point {
  return { x: x + index * (cellSize + gap) + cellSize / 2, y: y + cellSize / 2 };
}

/** Ancho que ocupan `count` celdas de una fila. */
export function rowWidth(
  count: number,
  { cellSize = CELL_SIZE, gap = CELL_GAP }: RowGeometry = {},
): number {
  return count === 0 ? 0 : count * cellSize + (count - 1) * gap;
}

/** Alto que ocupa una fila con sus índices y, si los hay, sus marcadores. */
export function rowHeight({
  cellSize = CELL_SIZE,
  showIndices = true,
  withPointers = false,
}: { cellSize?: number; showIndices?: boolean; withPointers?: boolean } = {}): number {
  return cellSize + (showIndices ? INDEX_BAND : 0) + (withPointers ? POINTER_BAND : 0);
}

/** Nodo de un árbol para `TreeView`. */
export interface TreeNode {
  /** Identificador estable entre pasos: así el nodo se anima al moverse. */
  id: string;
  /** Texto dentro del nodo. */
  label: string | number;
  /** Estado del nodo. */
  state?: StateName | null | undefined;
  /** Estado de la arista que lo une con su padre (por ejemplo, `discarded` si se podó). */
  edgeState?: StateName | null | undefined;
  /** Etiqueta de la arista que lo une con su padre (por ejemplo, 0 o 1 en Huffman). */
  edgeLabel?: string | number | undefined;
  /** Hijos, de izquierda a derecha. */
  children?: readonly TreeNode[] | undefined;
}

/** Un nodo ya colocado por `layoutTree`. */
export interface PlacedNode {
  node: TreeNode;
  x: number;
  y: number;
  parent: PlacedNode | null;
}

/** Separaciones de `layoutTree`. */
export interface TreeSpacing {
  /** Distancia horizontal entre hojas consecutivas. */
  siblingGap?: number;
  /** Distancia vertical entre niveles. */
  levelGap?: number;
}

/** Lo que devuelven `layoutTree` y `layoutForest`. */
export interface TreeLayout {
  /** Nodos en preorden, árbol tras árbol: cada padre aparece antes que sus hijos. */
  nodes: PlacedNode[];
  /** Distancia entre la primera y la última hoja. */
  width: number;
  /** Distancia entre las raíces y el nivel más profundo. */
  height: number;
}

/** Coloca varios árboles seguidos, con las hojas de todos en columnas consecutivas. */
function placeTrees(
  roots: readonly TreeNode[],
  { siblingGap = 56, levelGap = 72 }: TreeSpacing,
): TreeLayout {
  const nodes: PlacedNode[] = [];
  let leaves = 0;
  let depth = 0;

  function place(node: TreeNode, level: number, parent: PlacedNode | null): PlacedNode {
    const placed: PlacedNode = { node, x: 0, y: level * levelGap, parent };
    nodes.push(placed);
    depth = Math.max(depth, level);
    const children = node.children ?? [];
    if (children.length === 0) {
      placed.x = leaves * siblingGap;
      leaves += 1;
    } else {
      const kids = children.map((child) => place(child, level + 1, placed));
      placed.x = (kids[0]!.x + kids[kids.length - 1]!.x) / 2;
    }
    return placed;
  }

  for (const root of roots) place(root, 0, null);
  return { nodes, width: Math.max(0, leaves - 1) * siblingGap, height: depth * levelGap };
}

/**
 * Coloca un árbol: las hojas en columnas consecutivas y cada padre centrado sobre sus hijos. Basta
 * para los árboles pequeños de las visualizaciones (Huffman, Minimax). Los nodos salen en
 * preorden, así cada padre aparece antes que sus hijos.
 */
export function layoutTree(root: TreeNode, spacing: TreeSpacing = {}): TreeLayout {
  return placeTrees([root], spacing);
}

/**
 * Coloca un bosque (Huffman mientras fusiona árboles): los árboles uno al lado del otro, en el
 * orden dado, con todas las raíces arriba y la separación entre árboles igual que entre hojas
 * vecinas. Es lo mismo que colgarlos de una raíz invisible, sin dibujarla.
 */
export function layoutForest(roots: readonly TreeNode[], spacing: TreeSpacing = {}): TreeLayout {
  return placeTrees(roots, spacing);
}

/** Rectángulo de datos que se quiere ver. */
export interface Domain {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/** El menor rectángulo que contiene todos los puntos; sin puntos, el cuadrado unidad. */
export function boundsOf(points: readonly Point[]): Domain {
  if (points.length === 0) return { minX: 0, maxX: 1, minY: 0, maxY: 1 };
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  };
}

/**
 * Convierte coordenadas de datos en coordenadas del dibujo con la misma escala en los dos ejes,
 * para que los ángulos no se deformen (importa en geometría), con el eje y hacia arriba y el
 * dibujo centrado en el eje que sobra.
 */
export function makeScale(
  domain: Domain,
  width: number,
  height: number,
  padding: number,
): (point: Point) => Point {
  const spanX = domain.maxX - domain.minX || 1;
  const spanY = domain.maxY - domain.minY || 1;
  const scale = Math.min((width - 2 * padding) / spanX, (height - 2 * padding) / spanY);
  const offsetX = (width - spanX * scale) / 2;
  const offsetY = (height - spanY * scale) / 2;
  return ({ x, y }) => ({
    x: offsetX + (x - domain.minX) * scale,
    y: height - offsetY - (y - domain.minY) * scale,
  });
}

/**
 * Acorta el segmento `from`→`to` por cada extremo, para que una arista no se meta bajo los nodos
 * ni tape la punta de flecha. Si el segmento es más corto que los recortes, lo deja igual.
 */
export function trimSegment(
  from: Point,
  to: Point,
  trimStart: number,
  trimEnd: number,
): [Point, Point] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  if (length <= trimStart + trimEnd) return [from, to];
  const ux = dx / length;
  const uy = dy / length;
  return [
    { x: from.x + ux * trimStart, y: from.y + uy * trimStart },
    { x: to.x - ux * trimEnd, y: to.y - uy * trimEnd },
  ];
}
