import type { StateName } from '@/lib/palette';
import StateMark from './StateMark';

/** Una casilla de la rejilla. */
export interface GridCell {
  /** Estado de la casilla. */
  state?: StateName | null | undefined;
  /** Si es un muro. */
  wall?: boolean | undefined;
  /** Texto dentro (por ejemplo, el valor de f en A*). */
  label?: string | number | undefined;
}

/** Props de `GridView`. */
export interface GridViewProps {
  /** Casillas por filas. */
  cells: readonly (readonly GridCell[])[];
  /** Esquina superior izquierda. */
  x?: number;
  y?: number;
  /** Lado de cada casilla. */
  cellSize?: number;
  /** Camino final como lista de casillas [fila, columna]. */
  path?: readonly (readonly [number, number])[] | undefined;
}

/**
 * Rejilla (A*): muros en tinta sólida, casillas con estado y, encima, el camino final como línea
 * gruesa en «aceptado» con borde de tinta, para que se vea sobre cualquier casilla (guía visual §3).
 */
export default function GridView({ cells, x = 0, y = 0, cellSize = 32, path }: GridViewProps) {
  const center = (row: number, column: number) => ({
    x: x + column * cellSize + cellSize / 2,
    y: y + row * cellSize + cellSize / 2,
  });
  const points = (path ?? [])
    .map(([row, column]) => {
      const p = center(row, column);
      return `${p.x},${p.y}`;
    })
    .join(' ');

  return (
    <g>
      {cells.flatMap((row, r) =>
        row.map((cell, c) => {
          const p = center(r, c);
          return cell.wall === true ? (
            <rect
              key={`${r}-${c}`}
              x={p.x - cellSize / 2 + 1}
              y={p.y - cellSize / 2 + 1}
              width={cellSize - 2}
              height={cellSize - 2}
              fill="var(--ink)"
              data-wall="true"
            />
          ) : (
            <StateMark
              key={`${r}-${c}`}
              shape="rect"
              x={p.x}
              y={p.y}
              width={cellSize - 2}
              state={cell.state}
              label={cell.label}
              fontSize={14}
            />
          );
        }),
      )}
      {path !== undefined && path.length > 1 && (
        <g data-path="true">
          <polyline
            points={points}
            fill="none"
            stroke="var(--ink)"
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={points}
            fill="none"
            stroke="var(--state-accepted)"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </g>
  );
}
