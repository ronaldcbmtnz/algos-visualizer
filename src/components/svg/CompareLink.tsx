import type { Point } from './geometry';

/** Props de `CompareLink`. */
export interface CompareLinkProps {
  /** Punto de un elemento comparado (por ejemplo, el borde superior de su celda). */
  from: Point;
  /** Punto del otro elemento comparado. */
  to: Point;
  /** Flecha del arco en unidades del dibujo: positiva hacia arriba; 0 traza una línea recta. */
  bend?: number;
}

/**
 * Arco de comparación con «=?», la señal redundante del estado «comparando» (guía visual §3):
 * los dos elementos llevan el color del estado y este arco los une.
 */
export default function CompareLink({ from, to, bend = 24 }: CompareLinkProps) {
  const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  // El punto de control está al doble de la flecha: así la curva pasa por el vértice del arco.
  const control = { x: middle.x, y: middle.y - 2 * bend };
  const apex = { x: middle.x, y: middle.y - bend };

  return (
    <g data-compare="true">
      <path
        d={`M ${from.x} ${from.y} Q ${control.x} ${control.y} ${to.x} ${to.y}`}
        fill="none"
        stroke="var(--ink)"
        strokeWidth={2}
        strokeDasharray="4 3"
      />
      <g transform={`translate(${apex.x} ${apex.y})`}>
        <rect
          x={-15}
          y={-11}
          width={30}
          height={22}
          rx={4}
          fill="var(--surface)"
          stroke="var(--ink)"
          strokeWidth={1.5}
        />
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--ink)"
          fontSize={14}
          fontWeight={700}
        >
          =?
        </text>
      </g>
    </g>
  );
}
