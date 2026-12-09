import type { StateName } from '@/lib/palette';
import { CELL_GAP, CELL_SIZE, INDEX_BAND, cellCenter } from './geometry';
import StateMark, { MOVE } from './StateMark';

/** Una celda de un arreglo o de una cadena. */
export interface ArrayCell {
  /** Valor que se escribe dentro. */
  value: string | number;
  /** Estado de la celda; sin estado, neutra. */
  state?: StateName | null | undefined;
}

/** Marcador bajo una celda, como los índices i o j del pseudocódigo. */
export interface ArrayPointer {
  /** Celda a la que apunta. */
  index: number;
  /** Nombre del marcador. */
  label: string;
}

/** Props de `ArrayRow`. */
export interface ArrayRowProps {
  /** Celdas, en orden. */
  items: readonly ArrayCell[];
  /** Esquina superior izquierda de la primera celda. */
  x?: number;
  y?: number;
  /** Lado de cada celda. */
  cellSize?: number;
  /** Separación entre celdas. */
  gap?: number;
  /** Nombre del arreglo, a la izquierda (deja sitio con `x`). */
  name?: string | undefined;
  /** Si se escriben los índices bajo las celdas; por defecto, sí. */
  showIndices?: boolean;
  /** Marcadores bajo las celdas. */
  pointers?: readonly ArrayPointer[];
}

/**
 * Fila de celdas con estado (arreglos y cadenas): el valor dentro, el índice debajo y, más abajo,
 * los marcadores (i, j…), que se desplazan con animación de un paso a otro. Varios marcadores en
 * la misma celda se escriben juntos: «i, j».
 */
export default function ArrayRow({
  items,
  x = 0,
  y = 0,
  cellSize = CELL_SIZE,
  gap = CELL_GAP,
  name,
  showIndices = true,
  pointers = [],
}: ArrayRowProps) {
  const geometry = { x, y, cellSize, gap };
  const indexY = y + cellSize + INDEX_BAND / 2 + 2;
  const pointerY = y + cellSize + (showIndices ? INDEX_BAND : 0) + 4;

  const byIndex = new Map<number, string[]>();
  for (const pointer of pointers) {
    byIndex.set(pointer.index, [...(byIndex.get(pointer.index) ?? []), pointer.label]);
  }

  return (
    <g>
      {name !== undefined && (
        <text
          x={x - 12}
          y={y + cellSize / 2}
          textAnchor="end"
          dominantBaseline="central"
          fill="var(--ink)"
          fontSize={18}
          fontWeight={700}
        >
          {name}
        </text>
      )}
      {items.map((item, index) => {
        const center = cellCenter(index, geometry);
        return (
          <g key={index}>
            <StateMark
              shape="rect"
              x={center.x}
              y={center.y}
              width={cellSize}
              state={item.state}
              label={item.value}
            />
            {showIndices && (
              <text
                x={center.x}
                y={indexY}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--ink-muted)"
                fontSize={14}
              >
                {index}
              </text>
            )}
          </g>
        );
      })}
      {[...byIndex].map(([index, labels]) => {
        const center = cellCenter(index, geometry);
        return (
          <g
            key={labels.join(',')}
            className={MOVE}
            style={{ transform: `translate(${center.x}px, ${pointerY}px)` }}
            data-pointer={labels.join(', ')}
          >
            <path d="M0 0l6 9h-12z" fill="var(--ink)" />
            <text y={24} textAnchor="middle" fill="var(--ink)" fontSize={15} fontWeight={700}>
              {labels.join(', ')}
            </text>
          </g>
        );
      })}
    </g>
  );
}
