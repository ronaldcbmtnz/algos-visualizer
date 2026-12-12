import { useId, useMemo, useState, type MouseEvent } from 'react';
import type { InputEditorProps } from '@/components/player/InputPanel';
import { gridRows, HEURISTICS, searchPath, type AStarInput } from './algorithm';

const CELL = 26;
const BUTTON =
  'rounded-lg border border-line px-3 py-1.5 text-sm text-ink transition-colors ' +
  'hover:border-line-strong hover:bg-sunken aria-pressed:border-2 aria-pressed:border-primary ' +
  'aria-pressed:font-bold';

/** Cambia una casilla libre por muro y al revés; S y G no se tocan (devuelve `null`). */
export function toggleWall(grid: string, row: number, column: number): string | null {
  const rows = gridRows(grid).map((line) => [...line]);
  const cell = rows[row]?.[column];
  if (cell !== '.' && cell !== '#') return null;
  rows[row]![column] = cell === '#' ? '.' : '#';
  return rows.map((line) => line.join('')).join('\n');
}

/** Rejilla donde un clic pone o quita un muro (REQ-3.1). Con teclado se usa el campo «Mapa». */
export function WallEditor({ value, onChange }: InputEditorProps<string>) {
  const hintId = useId();
  const [message, setMessage] = useState<string | null>(null);
  const rows = gridRows(value);

  function handleClick(event: MouseEvent<SVGSVGElement>) {
    const target = (event.target as Element).closest('[data-cell]');
    if (target === null) return;
    const [row, column] = target.getAttribute('data-cell')!.split(',').map(Number);
    const next = toggleWall(value, row!, column!);
    setMessage(next === null ? 'S y G no pueden ser muros: muévelas en el campo «Mapa».' : null);
    if (next !== null) onChange(next);
  }

  return (
    <div className="flex flex-wrap items-start gap-4">
      <svg
        viewBox={`0 0 ${rows[0]!.length * CELL} ${rows.length * CELL}`}
        width={rows[0]!.length * CELL}
        height={rows.length * CELL}
        role="img"
        aria-label={`Mapa de ${rows.length} × ${rows[0]!.length} casillas. Clic para poner o quitar un muro.`}
        aria-describedby={hintId}
        className="max-w-full cursor-pointer rounded border border-line-strong"
        onClick={handleClick}
        data-editor="true"
      >
        {rows.flatMap((line, row) =>
          [...line].map((cell, column) => (
            <g key={`${row},${column}`} data-cell={`${row},${column}`}>
              <rect
                x={column * CELL}
                y={row * CELL}
                width={CELL}
                height={CELL}
                fill={cell === '#' ? 'var(--ink)' : 'var(--surface)'}
                stroke="var(--line-strong)"
              />
              {(cell === 'S' || cell === 'G') && (
                <text
                  x={(column + 0.5) * CELL}
                  y={(row + 0.5) * CELL}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="var(--ink)"
                  fontSize={14}
                  fontWeight={700}
                >
                  {cell}
                </text>
              )}
            </g>
          )),
        )}
      </svg>
      <div className="max-w-xs text-sm text-ink-muted">
        <p id={hintId}>
          <strong className="text-ink">Cambia el mapa con clic:</strong> cada clic pone o quita un
          muro y la ejecución vuelve a empezar. Con teclado, edita el campo «Mapa».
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

/** Botones de heurística con lo que logra cada una en el mapa actual. */
function HeuristicTable({ value, onChange }: InputEditorProps<AStarInput>) {
  const { grid } = value;
  const results = useMemo(
    () => HEURISTICS.map((item) => ({ ...item, result: searchPath({ grid, heuristic: item.id }) })),
    [grid],
  );

  return (
    <fieldset className="rounded-lg border border-line bg-paper px-3 pt-1 pb-3">
      <legend className="px-1 text-sm font-bold text-ink">
        Compara las heurísticas en este mapa
      </legend>
      <div className="flex flex-wrap gap-2">
        {results.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={value.heuristic === id}
            className={BUTTON}
            onClick={() => onChange({ ...value, heuristic: id })}
          >
            Usar {label}
          </button>
        ))}
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full max-w-lg border-collapse text-left text-sm tabular-nums">
          <caption className="sr-only">
            Costo del camino y casillas expandidas por heurística
          </caption>
          <thead>
            <tr className="border-b border-line-strong text-ink">
              <th scope="col" className="py-1 pr-3">
                Heurística
              </th>
              <th scope="col" className="py-1 pr-3">
                Costo del camino
              </th>
              <th scope="col" className="py-1">
                Casillas expandidas
              </th>
            </tr>
          </thead>
          <tbody>
            {results.map(({ id, label, result }) => (
              <tr key={id} className="border-b border-line text-ink-muted">
                <th scope="row" className="py-1 pr-3 font-medium">
                  {label}
                </th>
                <td className="py-1 pr-3">{result.cost ?? 'sin camino'}</td>
                <td className="py-1">{result.expansions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </fieldset>
  );
}

/** Editor visual de la demo: muros con clic y elección de heurística. */
export default function MapEditor({ value, onChange }: InputEditorProps<AStarInput>) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <WallEditor value={value.grid} onChange={(grid) => onChange({ ...value, grid })} />
      <HeuristicTable value={value} onChange={onChange} />
    </div>
  );
}
