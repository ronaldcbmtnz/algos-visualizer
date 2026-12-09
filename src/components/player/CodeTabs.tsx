import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

/** Props de `CodeTabs`. */
export interface CodeTabsProps {
  /** Panel de pseudocódigo. */
  pseudocode: ReactNode;
  /** Implementación en Python, ya resaltada en build (REQ-2.8). Sin ella no hay pestañas. */
  python?: ReactNode;
}

const TABS = ['Pseudocódigo', 'Python'] as const;

/**
 * Pestañas «Pseudocódigo» y «Python» junto al dibujo (REQ-2.8), con el patrón de pestañas de
 * ARIA: solo la pestaña elegida está en el orden de tabulación, y las flechas, Inicio y Fin cambian
 * de pestaña. El panel oculto sigue en el DOM, así el resaltado de Python no se pierde.
 */
export default function CodeTabs({ pseudocode, python }: CodeTabsProps) {
  const id = useId();
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  if (python === undefined || python === null) {
    return (
      <div>
        <p className="mb-2 text-sm font-bold text-ink-muted">Pseudocódigo</p>
        {pseudocode}
      </div>
    );
  }

  /** Elige la pestaña `index` y le pasa el foco. */
  function choose(index: number) {
    setSelected(index);
    tabs.current[index]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent) {
    const count = TABS.length;
    const target =
      event.key === 'ArrowRight'
        ? (selected + 1) % count
        : event.key === 'ArrowLeft'
          ? (selected - 1 + count) % count
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? count - 1
              : null;
    if (target === null) return;
    event.preventDefault();
    choose(target);
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label="Código del algoritmo"
        className="flex gap-1 border-b border-line"
      >
        {TABS.map((label, index) => (
          <button
            key={label}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={index === selected}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={index === selected ? 0 : -1}
            onClick={() => setSelected(index)}
            onKeyDown={handleKeyDown}
            className="-mb-px rounded-t-md border border-transparent px-3 py-1.5 text-sm text-ink-muted hover:text-ink aria-selected:border-line aria-selected:border-b-surface aria-selected:bg-surface aria-selected:font-bold aria-selected:text-ink"
          >
            {label}
          </button>
        ))}
      </div>
      {TABS.map((label, index) => (
        <div
          key={label}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={index !== selected}
          className="pt-3"
        >
          {index === 0 ? pseudocode : python}
        </div>
      ))}
    </div>
  );
}
