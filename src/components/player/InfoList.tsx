import { Fragment, useId } from 'react';
import type { VarValue } from '@/core/steps';
import { formatValue } from './format';

/** Props de `InfoList`. */
export interface InfoListProps {
  /** Título del panel. */
  title: string;
  /** Nombre y valor de cada fila, en el orden en que se muestran. */
  values: Readonly<Record<string, VarValue>> | undefined;
  /** Texto cuando no hay ninguna fila en este paso. */
  empty: string;
}

/** Panel de pares nombre–valor, base de `VariablesPanel` y `Counters`. */
export default function InfoList({ title, values, empty }: InfoListProps) {
  const headingId = useId();
  const entries = Object.entries(values ?? {});

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-xl border border-line bg-paper px-4 py-3"
    >
      <h3 id={headingId} className="text-sm font-bold text-ink">
        {title}
      </h3>
      {entries.length === 0 ? (
        <p className="mt-1 text-sm text-ink-muted">{empty}</p>
      ) : (
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-[15px] text-ink">
          {entries.map(([name, value]) => (
            <Fragment key={name}>
              <dt className="text-ink-muted">{name}</dt>
              <dd className="font-bold tabular-nums">{formatValue(value)}</dd>
            </Fragment>
          ))}
        </dl>
      )}
    </section>
  );
}
