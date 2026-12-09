import { palette, type StateName } from '@/lib/palette';
import Figure from './Figure';
import StateMark from './StateMark';

/** Props de `Legend`. */
export interface LegendProps {
  /** Estados que usa el algoritmo, en el orden en que se muestran (guía visual §8). */
  states: readonly StateName[];
}

/** Símbolo dentro de la muestra, para los estados cuya señal es un símbolo (guía visual §3). */
const SWATCH_GLYPH: Partial<Record<StateName, string>> = { frontier: '○', comparing: '=?' };

/**
 * Leyenda de estados: una muestra con el color y la señal de cada estado y su nombre en español.
 * El significado completo queda para los lectores de pantalla y como texto emergente.
 */
export default function Legend({ states }: LegendProps) {
  if (states.length === 0) return null;

  return (
    <ul
      aria-label="Leyenda"
      className="flex list-none flex-wrap gap-x-4 gap-y-2 p-0 text-sm text-ink"
    >
      {states.map((state) => {
        const { label, meaning } = palette.states[state];
        return (
          <li key={state} className="flex items-center gap-1.5" title={meaning}>
            <span aria-hidden="true" className="w-7 shrink-0">
              <Figure width={28} height={28} label="">
                <StateMark
                  shape="rect"
                  x={14}
                  y={14}
                  width={22}
                  state={state}
                  label={SWATCH_GLYPH[state]}
                  fontSize={12}
                />
              </Figure>
            </span>
            <span className="font-bold">{label}</span>
            <span className="sr-only">: {meaning}</span>
          </li>
        );
      })}
    </ul>
  );
}
