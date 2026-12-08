import type { StateName } from '@/lib/palette';
import { useFigureDefs } from './Figure';
import type { Point } from './geometry';

/** Props de `Edge`. */
export interface EdgeProps {
  /** Extremo de salida. */
  from: Point;
  /** Extremo de llegada (con punta de flecha si es dirigida). */
  to: Point;
  /** Estado de la arista; sin estado se dibuja neutra. */
  state?: StateName | null | undefined;
  /** Etiqueta en el punto medio (peso, 0 o 1…). */
  label?: string | number | undefined;
  /** Si lleva punta de flecha en `to`. */
  directed?: boolean | undefined;
}

/**
 * Arista o segmento con estado (guía visual §3): neutra en `line-strong`; «aceptado» con trazo
 * doble; «descartado» discontinua y al 50 %; el resto, con el color del estado y más gruesa. La
 * etiqueta lleva un halo del color de la superficie para leerse sobre cualquier línea.
 */
export default function Edge({ from, to, state = null, label, directed = false }: EdgeProps) {
  const { arrowId } = useFigureDefs();
  const line = { x1: from.x, y1: from.y, x2: to.x, y2: to.y, strokeLinecap: 'round' as const };
  const markerEnd = directed ? `url(#${arrowId})` : undefined;
  const colored = state !== null && state !== 'discarded';
  const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };

  return (
    <g opacity={state === 'discarded' ? 0.5 : 1} data-state={state ?? 'none'}>
      {state === 'accepted' ? (
        <>
          <line {...line} stroke="var(--state-accepted)" strokeWidth={6} markerEnd={markerEnd} />
          <line {...line} stroke="var(--surface)" strokeWidth={2} />
        </>
      ) : (
        <line
          {...line}
          stroke={colored ? `var(--state-${state})` : 'var(--line-strong)'}
          strokeWidth={colored ? 3 : 2}
          strokeDasharray={state === 'discarded' ? '6 4' : undefined}
          markerEnd={markerEnd}
        />
      )}
      {label !== undefined && (
        <text
          x={middle.x}
          y={middle.y}
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--ink)"
          stroke="var(--surface)"
          strokeWidth={4}
          paintOrder="stroke"
          fontSize={14}
          fontWeight={700}
        >
          {label}
        </text>
      )}
    </g>
  );
}
