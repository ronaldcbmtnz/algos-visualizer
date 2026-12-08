import type { ArrayCell } from './ArrayRow';
import { COLUMN_HEADER_HEIGHT, ROW_HEADER_WIDTH } from './geometry';
import StateMark from './StateMark';

/** Props de `TableView`. */
export interface TableViewProps {
  /** Filas de celdas; una celda con valor `''` es una casilla todavía vacía. */
  rows: readonly (readonly ArrayCell[])[];
  /** Encabezado de cada fila, a la izquierda (por ejemplo, «π»). */
  rowHeaders?: readonly string[] | undefined;
  /** Encabezado de cada columna, arriba (por ejemplo, los índices). */
  columnHeaders?: readonly (string | number)[] | undefined;
  /** Esquina superior izquierda de la tabla, encabezados incluidos. */
  x?: number;
  y?: number;
  /** Medidas de cada celda. */
  cellWidth?: number;
  cellHeight?: number;
}

/**
 * Tabla de celdas con estado: la tabla π de KMP o las tablas de programación dinámica. La celda
 * que se calcula en el paso va en «actual».
 */
export default function TableView({
  rows,
  rowHeaders,
  columnHeaders,
  x = 0,
  y = 0,
  cellWidth = 44,
  cellHeight = 36,
}: TableViewProps) {
  const left = x + (rowHeaders === undefined ? 0 : ROW_HEADER_WIDTH);
  const top = y + (columnHeaders === undefined ? 0 : COLUMN_HEADER_HEIGHT);

  return (
    <g>
      {columnHeaders?.map((header, column) => (
        <text
          key={column}
          x={left + column * cellWidth + cellWidth / 2}
          y={y + COLUMN_HEADER_HEIGHT / 2}
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--ink-muted)"
          fontSize={14}
        >
          {header}
        </text>
      ))}
      {rows.map((row, r) => (
        <g key={r}>
          {rowHeaders?.[r] !== undefined && (
            <text
              x={left - 10}
              y={top + r * cellHeight + cellHeight / 2}
              textAnchor="end"
              dominantBaseline="central"
              fill="var(--ink)"
              fontSize={16}
              fontWeight={700}
            >
              {rowHeaders[r]}
            </text>
          )}
          {row.map((cell, column) => (
            <StateMark
              key={column}
              shape="rect"
              x={left + column * cellWidth + cellWidth / 2}
              y={top + r * cellHeight + cellHeight / 2}
              width={cellWidth - 2}
              height={cellHeight - 2}
              state={cell.state}
              label={cell.value === '' ? undefined : cell.value}
              fontSize={15}
            />
          ))}
        </g>
      ))}
    </g>
  );
}
