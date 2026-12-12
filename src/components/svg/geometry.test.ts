import { describe, expect, it } from 'vitest';
import {
  CELL_GAP,
  CELL_SIZE,
  boundsOf,
  cellCenter,
  layoutForest,
  layoutTree,
  makeScale,
  rowHeight,
  rowWidth,
  trimSegment,
  type TreeNode,
} from './geometry';

describe('celdas de una fila', () => {
  it('el centro de cada celda avanza un lado más la separación', () => {
    expect(cellCenter(0)).toEqual({ x: CELL_SIZE / 2, y: CELL_SIZE / 2 });
    expect(cellCenter(2, { x: 10, y: 5 })).toEqual({
      x: 10 + 2 * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2,
      y: 5 + CELL_SIZE / 2,
    });
  });

  it('el ancho no cuenta separación tras la última celda', () => {
    expect(rowWidth(0)).toBe(0);
    expect(rowWidth(3, { cellSize: 10, gap: 2 })).toBe(34);
  });

  it('el alto suma los índices y los marcadores solo si se muestran', () => {
    expect(rowHeight({ cellSize: 40, showIndices: false })).toBe(40);
    expect(rowHeight({ cellSize: 40, withPointers: true })).toBeGreaterThan(
      rowHeight({ cellSize: 40 }),
    );
  });
});

describe('layoutTree', () => {
  const tree: TreeNode = {
    id: 'r',
    label: 'r',
    children: [
      {
        id: 'a',
        label: 'a',
        children: [
          { id: 'a1', label: 1 },
          { id: 'a2', label: 2 },
        ],
      },
      { id: 'b', label: 'b' },
    ],
  };

  it('pone las hojas en columnas consecutivas y cada padre centrado sobre sus hijos', () => {
    const { nodes } = layoutTree(tree, { siblingGap: 10, levelGap: 20 });
    const at = (id: string) => nodes.find((p) => p.node.id === id)!;

    expect([at('a1').x, at('a2').x, at('b').x]).toEqual([0, 10, 20]);
    expect(at('a').x).toBe(5);
    expect(at('r').x).toBe(12.5);
    expect([at('r').y, at('a').y, at('a1').y]).toEqual([0, 20, 40]);
  });

  it('da los nodos en preorden, cada uno con su padre, y el tamaño total', () => {
    const { nodes, width, height } = layoutTree(tree, { siblingGap: 10, levelGap: 20 });

    expect(nodes.map((p) => p.node.id)).toEqual(['r', 'a', 'a1', 'a2', 'b']);
    expect(nodes.find((p) => p.node.id === 'a2')?.parent?.node.id).toBe('a');
    expect(nodes[0]?.parent).toBeNull();
    expect([width, height]).toEqual([20, 40]);
  });

  it('un árbol de un solo nodo ocupa un punto', () => {
    const { nodes, width, height } = layoutTree({ id: 'x', label: 'x' });
    expect(nodes).toHaveLength(1);
    expect([width, height]).toEqual([0, 0]);
  });
});

describe('layoutForest', () => {
  const a: TreeNode = {
    id: 'a',
    label: 2,
    children: [
      { id: 'a1', label: 1 },
      { id: 'a2', label: 1 },
    ],
  };
  const b: TreeNode = { id: 'b', label: 4 };

  it('pone los árboles uno al lado del otro, con todas las raíces arriba', () => {
    const { nodes, width, height } = layoutForest([a, b], { siblingGap: 10, levelGap: 20 });
    const at = (id: string) => nodes.find((p) => p.node.id === id)!;

    // Las hojas de todos los árboles van en columnas consecutivas, como en un solo árbol.
    expect([at('a1').x, at('a2').x, at('b').x]).toEqual([0, 10, 20]);
    expect(at('a').x).toBe(5);
    expect([at('a').y, at('b').y, at('a1').y]).toEqual([0, 0, 20]);
    // Las raíces no tienen padre: no hay arista entre árboles.
    expect([at('a').parent, at('b').parent]).toEqual([null, null]);
    expect([width, height]).toEqual([20, 20]);
  });

  it('con un solo árbol coincide con layoutTree, y un bosque vacío no ocupa nada', () => {
    expect(layoutForest([a])).toEqual(layoutTree(a));
    expect(layoutForest([])).toEqual({ nodes: [], width: 0, height: 0 });
  });
});

describe('makeScale', () => {
  const domain = { minX: 0, maxX: 10, minY: 0, maxY: 5 };

  it('usa la misma escala en los dos ejes y pone el eje y hacia arriba', () => {
    const scale = makeScale(domain, 220, 220, 10);
    const origin = scale({ x: 0, y: 0 });
    const right = scale({ x: 10, y: 0 });
    const up = scale({ x: 0, y: 5 });

    expect(right.x - origin.x).toBeCloseTo(200);
    expect(origin.y - up.y).toBeCloseTo(100);
  });

  it('centra el dibujo en el eje que sobra', () => {
    const scale = makeScale(domain, 220, 220, 10);
    const top = scale({ x: 0, y: 5 }).y;
    const bottom = scale({ x: 0, y: 0 }).y;

    expect(top).toBeCloseTo(220 - bottom);
  });

  it('con todos los puntos alineados no divide entre cero', () => {
    const scale = makeScale({ minX: 3, maxX: 3, minY: 1, maxY: 1 }, 100, 100, 10);
    expect(Number.isFinite(scale({ x: 3, y: 1 }).x)).toBe(true);
  });

  it('boundsOf da el menor rectángulo que contiene los puntos', () => {
    expect(
      boundsOf([
        { x: 1, y: -2 },
        { x: 4, y: 3 },
      ]),
    ).toEqual({ minX: 1, maxX: 4, minY: -2, maxY: 3 });
    expect(boundsOf([])).toEqual({ minX: 0, maxX: 1, minY: 0, maxY: 1 });
  });
});

describe('trimSegment', () => {
  it('acorta cada extremo a lo largo del segmento', () => {
    const [start, end] = trimSegment({ x: 0, y: 0 }, { x: 10, y: 0 }, 2, 3);
    expect(start).toEqual({ x: 2, y: 0 });
    expect(end).toEqual({ x: 7, y: 0 });
  });

  it('deja igual un segmento más corto que los recortes', () => {
    expect(trimSegment({ x: 0, y: 0 }, { x: 3, y: 0 }, 2, 2)).toEqual([
      { x: 0, y: 0 },
      { x: 3, y: 0 },
    ]);
  });
});
