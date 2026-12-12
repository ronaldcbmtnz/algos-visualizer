import { useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { freshSeed } from '@/lib/random';
import { formatNumber, niceTicks, runExperiment, type PlotFamily } from './experiment';

/** Props de `ComplexityPlot`. */
export interface ComplexityPlotProps<I> {
  /** Qué muestra la gráfica, para su descripción: «Actualizaciones de m frente a n». */
  title: string;
  /** Operación que se cuenta, la misma del contador del reproductor: «actualizaciones de m». */
  operation: string;
  /** Cuenta las operaciones del algoritmo con una entrada (sin grabar pasos, así es rápido). */
  measure: (input: I) => number;
  /** Tamaños de entrada, de menor a mayor. */
  sizes: readonly number[];
  /** Familias de entradas que puede elegir el estudiante. */
  families: readonly PlotFamily<I>[];
  /** Nombre del tamaño si no es n, por ejemplo `{ symbol: 'b', label: 'b (bits de n)' }`. */
  variable?: { symbol: string; label: string };
  /** Semilla inicial; con la misma, el build y el navegador dibujan lo mismo. */
  initialSeed?: number;
}

// Geometría del dibujo, en unidades del viewBox. A la derecha queda sitio para las etiquetas.
const WIDTH = 640;
const HEIGHT = 320;
const MARGIN = { top: 28, right: 124, bottom: 48, left: 60 };
const PLOT_WIDTH = WIDTH - MARGIN.left - MARGIN.right;
const PLOT_HEIGHT = HEIGHT - MARGIN.top - MARGIN.bottom;
/** Separación mínima entre las etiquetas finales; si no la hay, quedan la leyenda y el recuadro. */
const LABEL_GAP = 18;

const DEFAULT_VARIABLE = { symbol: 'n', label: 'n (tamaño de la entrada)' };

/** Clave de línea para la leyenda y el recuadro: continua para lo medido, discontinua la teoría. */
function LineKey({ dashed }: { dashed: boolean }) {
  return (
    <svg width="24" height="10" viewBox="0 0 24 10" aria-hidden="true" className="shrink-0">
      <line
        x1="1"
        y1="5"
        x2="23"
        y2="5"
        strokeWidth="2"
        strokeLinecap="round"
        stroke={dashed ? 'var(--ink-muted)' : 'var(--primary)'}
        strokeDasharray={dashed ? '5 4' : undefined}
      />
      {!dashed && <circle cx="12" cy="5" r="3.5" fill="var(--primary)" />}
    </svg>
  );
}

/**
 * Experimento empírico (REQ-6.2): operaciones medidas frente a n junto a la curva teórica, en el
 * navegador y con la familia de entradas que elija el estudiante (decidido con el usuario). La
 * medida es la única serie de datos; la teoría es una línea de referencia neutra y discontinua.
 *
 * Como recibe funciones, no se usa directamente en el MDX: cada algoritmo la envuelve en su propia
 * isla (por ejemplo, `Experiment.tsx`), igual que `Demo.tsx` envuelve al reproductor.
 */
export default function ComplexityPlot<I>({
  title,
  operation,
  measure,
  sizes,
  families,
  variable = DEFAULT_VARIABLE,
  initialSeed = 1,
}: ComplexityPlotProps<I>) {
  const id = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const [familyIndex, setFamilyIndex] = useState(0);
  const [seed, setSeed] = useState(initialSeed);
  const [active, setActive] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const family = families[familyIndex] ?? families[0];
  if (family === undefined) throw new Error('ComplexityPlot necesita al menos una familia.');

  const points = useMemo(
    () => runExperiment(measure, family, sizes, seed),
    [measure, family, sizes, seed],
  );

  const xTicks = niceTicks(Math.max(...sizes));
  const yTicks = niceTicks(Math.max(...points.flatMap((p) => [p.measured, p.theory])));
  const xMax = xTicks.at(-1) ?? 1;
  const yMax = yTicks.at(-1) ?? 1;
  const x = (n: number) => MARGIN.left + (n / xMax) * PLOT_WIDTH;
  const y = (value: number) => MARGIN.top + PLOT_HEIGHT - (value / yMax) * PLOT_HEIGHT;
  const path = (key: 'measured' | 'theory') =>
    points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(p.n)} ${y(p[key])}`).join(' ');

  const last = points.at(-1);
  const showEndLabels =
    last !== undefined && Math.abs(y(last.measured) - y(last.theory)) >= LABEL_GAP;
  const focused = active === null ? undefined : points[active];
  const theoryName = `teoría (${family.theory.label})`;

  /** Texto que se lee al mover la guía con el teclado. */
  const describe = (index: number) => {
    const p = points[index];
    return p === undefined
      ? ''
      : `${variable.symbol} = ${formatNumber(p.n)}: medido ${formatNumber(p.measured)}, ${theoryName} ${formatNumber(p.theory)}.`;
  };

  function moveTo(index: number) {
    const clamped = Math.min(Math.max(index, 0), points.length - 1);
    setActive(clamped);
    setAnnouncement(describe(clamped));
  }

  function handleKeyDown(event: KeyboardEvent) {
    const current = active ?? points.length - 1;
    const keys: Record<string, number> = {
      ArrowRight: current + 1,
      ArrowLeft: current - 1,
      Home: 0,
      End: points.length - 1,
    };
    if (event.key === 'Escape') {
      setActive(null);
      return;
    }
    const target = keys[event.key];
    if (target === undefined) return;
    event.preventDefault();
    moveTo(target);
  }

  // La guía salta al tamaño más cercano al puntero: se apunta a una n, no a una línea de 2 px.
  function handlePointerMove(event: PointerEvent<SVGSVGElement>) {
    const box = svgRef.current?.getBoundingClientRect();
    if (box === undefined || box.width === 0) return;
    const pointerX = ((event.clientX - box.left) / box.width) * WIDTH;
    let nearest = 0;
    points.forEach((p, i) => {
      if (Math.abs(x(p.n) - pointerX) < Math.abs(x(points[nearest]!.n) - pointerX)) nearest = i;
    });
    setActive(nearest);
  }

  return (
    <figure className="my-6 rounded-2xl border border-line bg-surface p-3 text-ink sm:p-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <fieldset className="flex flex-wrap items-center gap-1">
          <legend className="sr-only">Entradas</legend>
          <span aria-hidden="true" className="mr-1 text-sm text-ink-muted">
            Entradas
          </span>
          {families.map((f, index) => (
            <label
              key={f.label}
              className="cursor-pointer rounded-full border border-line-strong px-2.5 py-0.5 text-sm hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:font-bold has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
            >
              <input
                type="radio"
                name={`${id}-familia`}
                checked={index === familyIndex}
                onChange={() => {
                  setFamilyIndex(index);
                  setActive(null);
                }}
                className="sr-only"
              />
              {f.label}
            </label>
          ))}
        </fieldset>
        {(family.trials ?? 1) > 1 && (
          <button
            type="button"
            onClick={() => setSeed(freshSeed())}
            className="rounded-full border border-line-strong px-3 py-1 text-sm hover:border-ink hover:bg-surface"
          >
            Otras entradas aleatorias
          </button>
        )}
      </div>

      <ul
        aria-label="Leyenda"
        className="mt-3 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-sm"
      >
        <li className="flex items-center gap-2">
          <LineKey dashed={false} />
          medido{(family.trials ?? 1) > 1 ? ` (promedio de ${family.trials} entradas)` : ''}
        </li>
        <li className="flex items-center gap-2">
          <LineKey dashed />
          {theoryName}
        </li>
      </ul>

      <div className="relative mt-2">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`${title}. Con el foco aquí, las flechas recorren los tamaños.`}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onFocus={() => active === null && moveTo(points.length - 1)}
          onBlur={() => setActive(null)}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setActive(null)}
          className="block h-auto w-full touch-pan-y font-sans"
        >
          <text x={MARGIN.left} y={14} fill="var(--ink-muted)" fontSize={14}>
            {operation}
          </text>
          {yTicks.map((tick) => (
            <g key={`y${tick}`}>
              <line
                x1={MARGIN.left}
                x2={MARGIN.left + PLOT_WIDTH}
                y1={y(tick)}
                y2={y(tick)}
                stroke="var(--line)"
                strokeWidth={1}
              />
              <text
                x={MARGIN.left - 8}
                y={y(tick)}
                textAnchor="end"
                dominantBaseline="central"
                fill="var(--ink-muted)"
                fontSize={14}
              >
                {formatNumber(tick)}
              </text>
            </g>
          ))}
          {xTicks.map((tick) => (
            <text
              key={`x${tick}`}
              x={x(tick)}
              y={MARGIN.top + PLOT_HEIGHT + 20}
              textAnchor="middle"
              fill="var(--ink-muted)"
              fontSize={14}
            >
              {formatNumber(tick)}
            </text>
          ))}
          <text
            x={MARGIN.left + PLOT_WIDTH}
            y={HEIGHT - 6}
            textAnchor="end"
            fill="var(--ink-muted)"
            fontSize={14}
          >
            {variable.label}
          </text>

          {focused !== undefined && (
            <line
              x1={x(focused.n)}
              x2={x(focused.n)}
              y1={MARGIN.top}
              y2={MARGIN.top + PLOT_HEIGHT}
              stroke="var(--line-strong)"
              strokeWidth={1}
              data-crosshair="true"
            />
          )}

          <path
            d={path('theory')}
            fill="none"
            stroke="var(--ink-muted)"
            strokeWidth={2}
            strokeDasharray="6 5"
            strokeLinecap="round"
            data-series="theory"
          />
          <path
            d={path('measured')}
            fill="none"
            stroke="var(--primary)"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            data-series="measured"
          />
          {points.map((p, i) => (
            <circle
              key={p.n}
              cx={x(p.n)}
              cy={y(p.measured)}
              r={i === active ? 6 : 4}
              fill="var(--primary)"
              stroke="var(--surface)"
              strokeWidth={2}
            />
          ))}

          {showEndLabels && last !== undefined && (
            <g fontSize={14} fill="var(--ink)">
              <text x={x(last.n) + 10} y={y(last.measured)} dominantBaseline="central">
                medido
              </text>
              <text
                x={x(last.n) + 10}
                y={y(last.theory)}
                dominantBaseline="central"
                fill="var(--ink-muted)"
              >
                {family.theory.label}
              </text>
            </g>
          )}
        </svg>

        {focused !== undefined && (
          <div
            aria-hidden="true"
            data-tooltip="true"
            className="pointer-events-none absolute top-2 rounded-md border border-line bg-surface px-3 py-2 text-sm shadow-sm"
            style={{
              left: `${(x(focused.n) / WIDTH) * 100}%`,
              transform:
                focused.n > xMax / 2 ? 'translateX(calc(-100% - 12px))' : 'translateX(12px)',
            }}
          >
            <p className="text-ink-muted">
              {variable.symbol} = {formatNumber(focused.n)}
            </p>
            <p className="flex items-center gap-2">
              <LineKey dashed={false} />
              <strong className="tabular-nums">{formatNumber(focused.measured)}</strong>
              <span className="text-ink-muted">medido</span>
            </p>
            <p className="flex items-center gap-2">
              <LineKey dashed />
              <strong className="tabular-nums">{formatNumber(focused.theory)}</strong>
              <span className="text-ink-muted">{family.theory.label}</span>
            </p>
          </div>
        )}
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>

      <figcaption className="mt-2 text-sm text-ink-muted">{title}</figcaption>

      <details className="mt-2 text-sm">
        <summary className="cursor-pointer font-bold text-ink">Ver los datos</summary>
        <table className="mt-2 w-full max-w-md border-collapse tabular-nums">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr className="border-b border-line-strong text-left">
              <th scope="col" className="py-1 pr-4">
                {variable.symbol}
              </th>
              <th scope="col" className="py-1 pr-4">
                medido
              </th>
              <th scope="col" className="py-1">
                {theoryName}
              </th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.n} className="border-b border-line">
                <th scope="row" className="py-1 pr-4 text-left font-normal">
                  {formatNumber(p.n)}
                </th>
                <td className="py-1 pr-4">{formatNumber(p.measured)}</td>
                <td className="py-1">{formatNumber(p.theory)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
