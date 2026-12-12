import { useId } from 'react';
import type { InputEditorProps } from '@/components/player/InputPanel';
import {
  countLeaves,
  criticalLeaves,
  orderOf,
  reorder,
  shapeOf,
  type ChildOrder,
  type MinimaxInput,
} from './algorithm';

/** Mismo aspecto que los botones del panel de entrada; el pulsado, con borde de acento. */
const BUTTON =
  'rounded-lg border border-line px-3 py-1.5 text-sm text-ink transition-colors ' +
  'hover:border-line-strong hover:bg-sunken aria-pressed:border-2 aria-pressed:border-primary ' +
  'aria-pressed:font-bold';

const BUTTONS: readonly { order: ChildOrder; label: string }[] = [
  { order: 'best', label: 'Mejor jugada primero' },
  { order: 'worst', label: 'Peor jugada primero' },
];

const CURRENT: Record<ChildOrder | 'custom', string> = {
  best: 'cada jugador mira primero su mejor jugada',
  worst: 'cada jugador mira primero su peor jugada',
  custom: 'el orden que escribiste',
};

/**
 * Interruptor del orden de los hijos (T45): reordena los hijos de cada nodo para que cada jugador
 * mire primero su mejor jugada, o la peor, y la ejecución vuelve a empezar. Así se ve cuánto
 * depende la poda del orden: con el mejor, α-β mira el mínimo de hojas que necesita cualquier
 * algoritmo (Knuth y Moore); con el peor, casi todas.
 *
 * Es un editor de la entrada (`InputEditorProps`): el árbol reordenado se escribe también en el
 * campo «Hojas», así que se puede seguir editando a mano.
 */
export default function OrderSwitch({ value, onChange }: InputEditorProps<MinimaxInput>) {
  const statusId = useId();
  const current = orderOf(value);
  const { depth } = shapeOf(value);
  const total = value.leaves.length;
  const evaluated = countLeaves(value);
  const minimum = criticalLeaves(value.branching, depth);

  return (
    <fieldset
      aria-describedby={statusId}
      className="rounded-lg border border-line bg-paper px-3 pt-1 pb-3"
    >
      <legend className="px-1 text-sm font-bold text-ink">Orden de los hijos</legend>
      <div className="flex flex-wrap gap-2">
        {BUTTONS.map(({ order, label }) => (
          <button
            key={order}
            type="button"
            aria-pressed={current === order}
            className={BUTTON}
            onClick={() => onChange(reorder(value, order))}
          >
            {label}
          </button>
        ))}
      </div>
      <p id={statusId} aria-live="polite" className="mt-2 text-sm text-ink-muted">
        Ahora: {CURRENT[current]}. α-β mira {evaluated} de {total} {total === 1 ? 'hoja' : 'hojas'};
        ningún algoritmo puede mirar menos de {minimum}.
      </p>
    </fieldset>
  );
}
