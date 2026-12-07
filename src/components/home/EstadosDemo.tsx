import { useId, useState } from 'react';
import { palette, STATE_NAMES, type StateName } from '@/lib/palette';

const RADIUS = 22;
const GAP = 68;
const TOP = 62;

/** Letra o símbolo dentro del nodo: ✓ y ✕ son la señal redundante de esos estados. */
function glyph(state: StateName, index: number): string {
  if (state === 'accepted') return '✓';
  if (state === 'conflict') return '✕';
  return String.fromCharCode(97 + index);
}

/**
 * Adelanto del lenguaje visual (docs/guia-visual.md §3): un nodo por estado, cada
 * uno con su color y su señal redundante. Al elegir un estado se explica qué significa.
 */
export default function EstadosDemo() {
  const [selected, setSelected] = useState<StateName>('current');
  const hatchId = `rayado-${useId().replace(/:/g, '')}`;
  const info = palette.states[selected];
  const width = GAP * (STATE_NAMES.length - 1) + 2 * (RADIUS + 18);

  return (
    <figure className="rounded-xl border border-line bg-surface p-4 sm:p-5">
      <svg
        viewBox={`0 0 ${width} 112`}
        className="w-full"
        role="img"
        aria-label="Un nodo de ejemplo por cada estado, con su color y su marca"
      >
        <defs>
          <pattern
            id={hatchId}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="6" stroke="var(--state-visited-on)" strokeWidth="2" />
          </pattern>
        </defs>
        {STATE_NAMES.map((state, index) => {
          const cx = RADIUS + 18 + index * GAP;
          const isSelected = state === selected;
          const discarded = state === 'discarded';
          return (
            <g
              key={state}
              onClick={() => setSelected(state)}
              className="cursor-pointer"
              opacity={discarded ? 0.5 : 1}
            >
              {state === 'comparing' && (
                <text
                  x={cx}
                  y={TOP - RADIUS - 8}
                  textAnchor="middle"
                  className="fill-ink font-mono text-[13px] font-bold"
                >
                  =?
                </text>
              )}
              {state === 'hint' ? (
                <rect
                  x={cx - RADIUS}
                  y={TOP - 13}
                  width={RADIUS * 2}
                  height={26}
                  rx={4}
                  fill={`var(--state-${state})`}
                />
              ) : (
                <circle
                  cx={cx}
                  cy={TOP}
                  r={RADIUS}
                  fill={`var(--state-${state})`}
                  stroke={state === 'current' ? 'var(--ink)' : 'var(--outline)'}
                  strokeWidth={state === 'current' ? 3.5 : 1.5}
                  strokeDasharray={discarded ? '5 4' : undefined}
                />
              )}
              {state === 'visited' && (
                <circle cx={cx} cy={TOP} r={RADIUS} fill={`url(#${hatchId})`} opacity="0.35" />
              )}
              <text
                x={cx}
                y={TOP + 5.5}
                textAnchor="middle"
                fill={`var(--state-${state}-on)`}
                className="text-[16px] font-bold"
              >
                {glyph(state, index)}
              </text>
              {isSelected && (
                <rect
                  x={cx - RADIUS}
                  y={TOP + RADIUS + 12}
                  width={RADIUS * 2}
                  height={4}
                  rx={2}
                  fill="var(--ink)"
                />
              )}
            </g>
          );
        })}
      </svg>

      <div role="group" aria-label="Estados" className="mt-3 flex flex-wrap gap-2">
        {STATE_NAMES.map((state) => (
          <button
            key={state}
            type="button"
            aria-pressed={state === selected}
            onClick={() => setSelected(state)}
            className="rounded-full border border-line px-3 py-1 text-base text-ink transition-colors hover:border-line-strong aria-pressed:border-ink aria-pressed:bg-sunken aria-pressed:font-bold"
          >
            {palette.states[state].label}
          </button>
        ))}
      </div>

      <figcaption aria-live="polite" className="mt-3 text-base text-ink-muted">
        <strong className="text-ink">{info.label}:</strong> {info.meaning}. Marca: {info.cue}.
      </figcaption>
    </figure>
  );
}
