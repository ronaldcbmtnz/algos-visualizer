import type { StateName } from '@/lib/palette';
import Edge from './Edge';
import { boundsOf, makeScale, type Domain } from './geometry';
import StateMark, { MOVE } from './StateMark';

/** Un punto del plano, en coordenadas de datos. */
export interface Point2D {
  /** Identificador estable entre pasos. */
  id: string;
  x: number;
  y: number;
  /** Nombre que se escribe junto al punto. */
  label?: string | undefined;
  /** Estado del punto. */
  state?: StateName | null | undefined;
}

/** Segmento entre dos puntos, por su `id`. */
export interface Segment2D {
  from: string;
  to: string;
  /** Estado del segmento (las aristas de la envolvente confirmadas van en «aceptado»). */
  state?: StateName | null | undefined;
}

/** Props de `Points2D`. */
export interface Points2DProps {
  points: readonly Point2D[];
  segments?: readonly Segment2D[];
  /** Tamaño del área de dibujo. */
  width: number;
  height: number;
  /** Rectángulo de datos visible; por defecto, el que contiene todos los puntos. */
  domain?: Domain | undefined;
  /** Margen interior. */
  padding?: number;
  /** Diámetro de cada punto; el «actual» se dibuja más grande. */
  pointSize?: number;
}

/**
 * Puntos en el plano (envolvente convexa) con la misma escala en los dos ejes y el eje y hacia
 * arriba, como en la pizarra. El punto «actual» es más grande (guía visual §3).
 *
 * @throws Si un segmento nombra un punto que no existe: es un error del visualizador.
 */
export default function Points2D({
  points,
  segments = [],
  width,
  height,
  domain,
  padding = 24,
  pointSize = 16,
}: Points2DProps) {
  const scale = makeScale(domain ?? boundsOf(points), width, height, padding);
  const byId = new Map(points.map((point) => [point.id, scale(point)]));

  return (
    <g>
      {segments.map((segment) => {
        const from = byId.get(segment.from);
        const to = byId.get(segment.to);
        if (from === undefined || to === undefined) {
          throw new Error(
            `El segmento ${segment.from}–${segment.to} nombra un punto que no existe.`,
          );
        }
        return (
          <Edge key={`${segment.from}-${segment.to}`} from={from} to={to} state={segment.state} />
        );
      })}
      {points.map((point) => {
        const center = byId.get(point.id)!;
        const size = point.state === 'current' ? pointSize * 1.5 : pointSize;
        return (
          <g key={point.id} data-point={point.id}>
            <StateMark shape="circle" x={center.x} y={center.y} width={size} state={point.state} />
            {point.label !== undefined && (
              <g className={MOVE} style={{ transform: `translate(${center.x}px, ${center.y}px)` }}>
                <text
                  x={size / 2 + 4}
                  y={-size / 2 - 2}
                  fill="var(--ink)"
                  stroke="var(--surface)"
                  strokeWidth={4}
                  paintOrder="stroke"
                  fontSize={14}
                  fontWeight={700}
                >
                  {point.label}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}
