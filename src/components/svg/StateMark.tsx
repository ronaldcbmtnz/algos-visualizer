import type { StateName } from '@/lib/palette';
import { useFigureDefs } from './Figure';

/**
 * Animación entre pasos: posición y opacidad en 250 ms (guía visual §6). Con movimiento reducido,
 * la regla global de `global.css` la vuelve instantánea (REQ-8.4).
 */
export const MOVE = 'transition-[transform,opacity] duration-250 ease-out';
const PAINT = 'transition-[fill,stroke] duration-250 ease-out';

/** Props de `StateMark`. */
export interface StateMarkProps {
  /** Círculo (nodos, puntos) o rectángulo (celdas). */
  shape: 'circle' | 'rect';
  /** Centro de la figura. */
  x: number;
  y: number;
  /** Ancho del rectángulo o diámetro del círculo. */
  width: number;
  /** Alto del rectángulo; por defecto, igual al ancho. */
  height?: number | undefined;
  /** Estado del elemento; sin estado se dibuja neutro. */
  state?: StateName | null | undefined;
  /** Valor que se escribe dentro, en negrita. */
  label?: string | number | undefined;
  /** Tamaño de letra del valor; la guía pide al menos 14 (§8). */
  fontSize?: number | undefined;
}

interface ShapeProps {
  shape: 'circle' | 'rect';
  width: number;
  height: number;
  fill: string;
  stroke: string;
  strokeWidth?: number | undefined;
  strokeDasharray?: string | undefined;
  opacity?: number | undefined;
  className?: string | undefined;
}

/** Círculo o rectángulo centrado en el origen. */
function Shape({ shape, width, height, ...paint }: ShapeProps) {
  return shape === 'circle' ? (
    <circle r={Math.min(width, height) / 2} {...paint} />
  ) : (
    <rect x={-width / 2} y={-height / 2} width={width} height={height} rx={4} {...paint} />
  );
}

/** Insignia con un símbolo en una esquina, para la señal ✕ de «conflicto». */
function Badge({ x, y, glyph }: { x: number; y: number; glyph: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={9} fill="var(--surface)" stroke="var(--ink)" strokeWidth={1.5} />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fill="var(--ink)"
        fontSize={12}
        fontWeight={700}
      >
        {glyph}
      </text>
    </g>
  );
}

/**
 * Figura con estado (nodo, celda o punto) con su color y su señal redundante (guía visual §3):
 * - neutra: superficie con contorno `line-strong`;
 * - con estado: el color del estado y contorno de 1,5 px en `outline` (regla de borde);
 * - «actual»: borde de tinta de 3 px;
 * - «visitado»: rayado diagonal;
 * - «aceptado»: trazo doble;
 * - «conflicto»: ✕ en una esquina;
 * - «descartado»: contorno discontinuo y opacidad del 50 %.
 */
export default function StateMark({
  shape,
  x,
  y,
  width,
  height = width,
  state = null,
  label,
  fontSize = 16,
}: StateMarkProps) {
  const { hatchId } = useFigureDefs();
  const fill = state === null ? 'var(--surface)' : `var(--state-${state})`;
  const textColor = state === null ? 'var(--ink)' : `var(--state-${state}-on)`;
  const stroke =
    state === 'current' ? 'var(--ink)' : state === null ? 'var(--line-strong)' : 'var(--outline)';
  const discarded = state === 'discarded';
  const badge =
    shape === 'circle'
      ? { x: (width / 2) * 0.72, y: (-height / 2) * 0.72 }
      : { x: width / 2 - 2, y: -height / 2 + 2 };

  return (
    <g
      className={MOVE}
      style={{ transform: `translate(${x}px, ${y}px)` }}
      opacity={discarded ? 0.5 : 1}
      data-state={state ?? 'none'}
    >
      <Shape
        shape={shape}
        width={width}
        height={height}
        fill={fill}
        stroke={stroke}
        strokeWidth={state === 'current' ? 3 : 1.5}
        strokeDasharray={discarded ? '5 4' : undefined}
        className={PAINT}
      />
      {state === 'visited' && (
        <Shape
          shape={shape}
          width={width}
          height={height}
          fill={`url(#${hatchId})`}
          stroke="none"
          opacity={0.35}
        />
      )}
      {state === 'accepted' && (
        <Shape
          shape={shape}
          width={width - 7}
          height={height - 7}
          fill="none"
          stroke="var(--outline)"
          strokeWidth={1.5}
        />
      )}
      {label !== undefined && (
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fill={textColor}
          fontSize={fontSize}
          fontWeight={700}
          className={PAINT}
        >
          {label}
        </text>
      )}
      {state === 'conflict' && <Badge x={badge.x} y={badge.y} glyph="✕" />}
    </g>
  );
}
