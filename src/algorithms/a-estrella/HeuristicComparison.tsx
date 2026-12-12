import { useId, useMemo } from 'react';
import type { InputEditorProps } from '@/components/player/InputPanel';
import { HEURISTICS, searchPath, type AStarInput } from './algorithm';

const BUTTON =
  'rounded-lg border border-line px-3 py-1.5 text-sm text-ink transition-colors ' +
  'hover:border-line-strong hover:bg-sunken aria-pressed:border-2 aria-pressed:border-primary ' +
  'aria-pressed:font-bold';

export default function HeuristicComparison({ value, onChange }: InputEditorProps<AStarInput>) {
  const summaryId = useId();
  const { grid } = value;
  const results = useMemo(
    () =>
      HEURISTICS.map((heuristic) => ({
        ...heuristic,
        result: searchPath({ grid, heuristic: heuristic.id }),
      })),
    [grid],
  );

  return (
    <fieldset
      aria-describedby={summaryId}
      className="rounded-lg border border-line bg-paper px-3 pt-1 pb-3"
    >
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
        <table className="w-full border-collapse text-left text-sm">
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
      <p id={summaryId} aria-live="polite" className="mt-2 text-sm text-ink-muted">
        Las cuatro heurísticas son admisibles para movimientos ortogonales de costo 1. El costo del
        camino coincide; el número de casillas expandidas puede cambiar.
      </p>
    </fieldset>
  );
}
