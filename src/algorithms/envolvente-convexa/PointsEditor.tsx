import { useId, useState, type MouseEvent } from 'react';
import type { InputEditorProps } from '@/components/player/InputPanel';
import { makeScale } from '@/components/svg/geometry';
import type { Point } from './algorithm';
import { MAX_COORD, validatePoints } from './input';

const SIZE = 300;
const PADDING = 16;
const scale = makeScale(
  { minX: 0, maxX: MAX_COORD, minY: 0, maxY: MAX_COORD },
  SIZE,
  SIZE,
  PADDING,
);
/** Distancia entre dos nudos de la rejilla, en unidades del dibujo. */
const STEP = (SIZE - 2 * PADDING) / MAX_COORD;

/** Pasa de un clic (en px de pantalla) al nudo de la rejilla más cercano. */
export function gridPointAt(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): Point {
  const x = ((clientX - rect.left) / rect.width) * SIZE;
  const y = ((clientY - rect.top) / rect.height) * SIZE;
  const clamp = (v: number) => Math.min(MAX_COORD, Math.max(0, Math.round(v)));
  return { x: clamp((x - PADDING) / STEP), y: clamp(MAX_COORD - (y - PADDING) / STEP) };
}

/**
 * Editor con clic de la entrada (REQ-3.1): un clic en un nudo libre de la rejilla añade un punto y
 * un clic sobre un punto lo quita. Cada cambio válido regenera la ejecución. Con teclado se usa el
 * campo de texto de arriba, que recibe los mismos puntos.
 */
export default function PointsEditor({ value, onChange }: InputEditorProps<readonly Point[]>) {
  const hintId = useId();
  const [message, setMessage] = useState<string | null>(null);

  function tryChange(points: readonly Point[]) {
    const error = validatePoints(points);
    if (error !== null) {
      setMessage(error);
      return;
    }
    setMessage(null);
    onChange(points);
  }

  function handleClick(event: MouseEvent<SVGSVGElement>) {
    const target = (event.target as Element).closest('[data-editor-point]');
    if (target !== null) {
      const index = Number(target.getAttribute('data-editor-point'));
      tryChange(value.filter((_, i) => i !== index));
      return;
    }
    const p = gridPointAt(
      event.clientX,
      event.clientY,
      event.currentTarget.getBoundingClientRect(),
    );
    if (value.some((q) => q.x === p.x && q.y === p.y)) return;
    tryChange([...value, p]);
  }

  return (
    <div className="flex flex-wrap items-start gap-4">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        width={SIZE}
        height={SIZE}
        role="img"
        aria-label={`Rejilla con ${value.length} puntos. Clic para añadir o quitar un punto.`}
        aria-describedby={hintId}
        className="max-w-full cursor-crosshair rounded-lg border border-line bg-paper"
        onClick={handleClick}
        data-editor="true"
      >
        {Array.from({ length: MAX_COORD + 1 }, (_, v) => {
          const a = scale({ x: v, y: 0 });
          const b = scale({ x: v, y: MAX_COORD });
          const c = scale({ x: 0, y: v });
          const d = scale({ x: MAX_COORD, y: v });
          const stroke = v % 5 === 0 ? 'var(--line-strong)' : 'var(--line)';
          return (
            <g key={v} aria-hidden="true">
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={stroke} />
              <line x1={c.x} y1={c.y} x2={d.x} y2={d.y} stroke={stroke} />
            </g>
          );
        })}
        {value.map((p, index) => {
          const center = scale(p);
          return (
            <circle
              key={`${p.x},${p.y}`}
              cx={center.x}
              cy={center.y}
              r={7}
              fill="var(--primary)"
              stroke="var(--surface)"
              strokeWidth={2}
              className="cursor-pointer"
              data-editor-point={index}
            >
              {/* Un solo texto: con varios trozos, React deja el <title> vacío en el build. */}
              <title>{`(${p.x}, ${p.y}): clic para quitarlo`}</title>
            </circle>
          );
        })}
      </svg>
      <div className="max-w-xs text-sm text-ink-muted">
        <p id={hintId}>
          <strong className="text-ink">Pon tus puntos con clic:</strong> en un cruce libre se añade
          un punto y sobre un punto se quita. La ejecución vuelve a empezar con cada cambio. Con
          teclado, escribe los puntos en el campo de arriba.
        </p>
        {message !== null && (
          <p role="alert" className="mt-2 border-l-4 border-state-conflict pl-2 text-ink">
            ✕ {message}
          </p>
        )}
      </div>
    </div>
  );
}
