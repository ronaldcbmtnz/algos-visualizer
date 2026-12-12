import Figure from '@/components/svg/Figure';
import StateMark from '@/components/svg/StateMark';
import type { Step } from '@/core/steps';
import type { StateName } from '@/lib/palette';
import type { MillerRabinState, WitnessRow } from './algorithm';

const CELL = 22;
const LEFT = 140;
const TOP = 40;
const ROW_GAP = 24;

function cellState(kind: WitnessRow['cells'][number]['kind']): StateName | null {
  if (kind === 'witness') return 'conflict';
  if (kind === 'liar' || kind === 'prime-pass') return 'accepted';
  return null;
}

function describe(state: MillerRabinState): string {
  const rows = state.map.length;
  const witnesses = state.map.reduce(
    (total, row) => total + row.cells.filter((cell) => cell.kind === 'witness').length,
    0,
  );
  const liars = state.map.reduce(
    (total, row) => total + row.cells.filter((cell) => cell.kind === 'liar').length,
    0,
  );
  return (
    `Mapa de testigos fuertes: ${rows} filas de números y bases de 2 a 43. ` +
    `${witnesses} celdas son testigos; ${liars} son mentirosos fuertes. ` +
    (state.base === null
      ? 'No hay una base activa.'
      : `La prueba actual es n=${state.n}, a=${state.base}.`)
  );
}

export default function Visualizer({ step }: { step: Step<MillerRabinState> }) {
  const state = step.state;
  const width = LEFT + 42 * CELL + 12;
  const height = TOP + state.map.length * ROW_GAP + 12;

  return (
    <div
      className="overflow-x-auto"
      tabIndex={0}
      role="region"
      aria-label="Mapa de testigos; desplázate horizontalmente para recorrer las bases"
    >
      <div className="min-w-[1076px]">
        <Figure width={width} height={height} label={describe(state)}>
          <text x={LEFT} y={18} fill="var(--ink-muted)" fontSize={14} fontWeight={700}>
            Base a
          </text>
          <text x={8} y={TOP - 7} fill="var(--ink-muted)" fontSize={14} fontWeight={700}>
            n y tipo
          </text>
          {state.map[0]?.cells.map(({ base }, column) => (
            <text
              key={`base-${base}`}
              x={LEFT + column * CELL + CELL / 2}
              y={TOP - 7}
              textAnchor="middle"
              fill="var(--ink-muted)"
              fontSize={14}
              className="font-mono"
            >
              {base}
            </text>
          ))}
          {state.map.map((row, rowIndex) => {
            const y = TOP + rowIndex * ROW_GAP + CELL / 2;
            return (
              <g key={row.n}>
                <text
                  x={LEFT - 8}
                  y={y}
                  textAnchor="end"
                  dominantBaseline="central"
                  fill="var(--ink)"
                  fontSize={14}
                  fontWeight={700}
                  className="font-mono"
                >
                  {row.n} · {row.composite ? 'compuesto' : 'primo'}
                </text>
                {row.cells.map(({ base, kind }, column) => {
                  const selected = state.active?.n === row.n && state.active.base === base;
                  return (
                    <StateMark
                      key={`${row.n}-${base}`}
                      shape="rect"
                      x={LEFT + column * CELL + CELL / 2}
                      y={y}
                      width={CELL - 3}
                      height={CELL - 3}
                      state={selected ? 'current' : cellState(kind)}
                    />
                  );
                })}
              </g>
            );
          })}
        </Figure>
      </div>
    </div>
  );
}
