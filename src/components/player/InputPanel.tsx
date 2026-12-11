import { useId, useState, type ComponentType, type SubmitEvent } from 'react';
import type { InputField, InputSpec } from '@/core/input';
import { freshSeed } from '@/lib/random';

/**
 * Props de un editor visual de la entrada (por ejemplo, poner puntos con clic). Es opcional y
 * genérico: cada algoritmo trae el suyo, y el formulario de texto sigue siendo la vía accesible
 * con teclado (REQ-8.5).
 */
export interface InputEditorProps<I> {
  /** La entrada en uso: la última que se aplicó con éxito. */
  value: I;
  /** Usa una entrada nueva: la escribe en los campos y regenera la ejecución. */
  onChange: (value: I) => void;
}

/** Props de `InputPanel`. */
export interface InputPanelProps<I> {
  /** Lo que el algoritmo declara sobre su entrada. */
  spec: InputSpec<I>;
  /**
   * Usa una entrada nueva y regenera la ejecución. Devuelve un mensaje si no se pudo (por ejemplo,
   * porque genera demasiados pasos); en ese caso se conserva la ejecución anterior.
   */
  onSubmit: (value: I) => string | null;
  /** Editor visual opcional, que se muestra bajo los botones (REQ-3.1). */
  editor?: ComponentType<InputEditorProps<I>> | undefined;
}

/** Error visible: junto a un campo o, sin campo, bajo el formulario. */
interface FormError {
  message: string;
  field: string | null;
}

const BUTTON =
  'rounded-lg border px-3 py-1.5 text-sm transition-colors hover:border-line-strong hover:bg-sunken';
const FIELD =
  'mt-1 block w-full rounded-md border border-line-strong bg-paper px-2.5 py-1.5 font-mono text-[15px] text-ink aria-invalid:border-ink aria-invalid:border-2';

/** Mensaje de error: ✕ y barra lateral además del color, y texto en tinta para que contraste. */
function ErrorMessage({ id, message }: { id?: string; message: string }) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-1 flex gap-1.5 border-l-4 border-state-conflict pl-2 text-sm text-ink"
    >
      <span aria-hidden="true" className="font-bold">
        ✕
      </span>
      {message}
    </p>
  );
}

/**
 * Formulario de la entrada (REQ-3.1 a REQ-3.5): un campo por cada `InputField`, los límites, y los
 * botones «Aplicar», «Ejemplo aleatorio», «Peor caso» (si el algoritmo lo tiene) y «Restaurar».
 * Una entrada inválida se explica junto al campo que la causa y no regenera la ejecución.
 */
export default function InputPanel<I>({ spec, onSubmit, editor: Editor }: InputPanelProps<I>) {
  const id = useId();
  const [raw, setRaw] = useState<Record<string, string>>(() => spec.format(spec.initial));
  const [error, setError] = useState<FormError | null>(null);
  const [current, setCurrent] = useState<I>(spec.initial);

  /** Intenta usar `value`; si el reproductor la rechaza, muestra el motivo bajo el formulario. */
  function apply(value: I) {
    const message = onSubmit(value);
    setError(message === null ? null : { message, field: null });
    if (message === null) setCurrent(value);
  }

  /** Pone `value` en los campos y la usa: ejemplo aleatorio, peor caso o restaurar. */
  function load(value: I) {
    setRaw(spec.format(value));
    apply(value);
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const result = spec.parse(raw);
    if (result.ok) {
      apply(result.value);
      return;
    }
    // Un campo que no existe en el formulario no puede mostrar el error: va abajo.
    const field = spec.fields.some((f) => f.id === result.field) ? (result.field ?? null) : null;
    setError({ message: result.error, field });
  }

  function handleChange(field: InputField, value: string) {
    setRaw((previous) => ({ ...previous, [field.id]: value }));
    if (error?.field === field.id) setError(null);
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Entrada del algoritmo">
      <div className="flex flex-wrap items-start gap-3">
        {spec.fields.map((field) => {
          const fieldId = `${id}-${field.id}`;
          const hintId = field.hint === undefined ? null : `${fieldId}-ayuda`;
          const errorId = error?.field === field.id ? `${fieldId}-error` : null;
          const describedBy = [hintId, errorId].filter((x) => x !== null).join(' ') || undefined;
          const common = {
            id: fieldId,
            name: field.id,
            value: raw[field.id] ?? '',
            'aria-invalid': errorId !== null,
            'aria-describedby': describedBy,
            autoComplete: 'off',
            spellCheck: false,
            className: FIELD,
          };
          return (
            <div key={field.id} className="min-w-40 flex-1">
              <label htmlFor={fieldId} className="block text-sm font-bold text-ink">
                {field.label}
              </label>
              {field.multiline === true ? (
                <textarea
                  {...common}
                  rows={3}
                  onChange={(event) => handleChange(field, event.target.value)}
                />
              ) : (
                <input
                  {...common}
                  type="text"
                  onChange={(event) => handleChange(field, event.target.value)}
                />
              )}
              {hintId !== null && (
                <p id={hintId} className="mt-1 text-sm text-ink-muted">
                  {field.hint}
                </p>
              )}
              {errorId !== null && error !== null && (
                <ErrorMessage id={errorId} message={error.message} />
              )}
            </div>
          );
        })}
        <button
          type="submit"
          className="mt-6 rounded-lg border border-primary bg-primary px-4 py-1.5 text-sm font-bold text-on-primary hover:opacity-90"
        >
          Aplicar
        </button>
      </div>

      {error !== null && error.field === null && <ErrorMessage message={error.message} />}

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={`${BUTTON} border-line text-ink`}
          onClick={() => load(spec.random(freshSeed()))}
        >
          Ejemplo aleatorio
        </button>
        {spec.worstCase !== undefined && (
          <button
            type="button"
            className={`${BUTTON} border-line text-ink`}
            onClick={() => {
              const value = spec.worstCase?.();
              if (value !== undefined) load(value);
            }}
          >
            Peor caso
          </button>
        )}
        <button
          type="button"
          className={`${BUTTON} border-line text-ink`}
          onClick={() => load(spec.initial)}
        >
          Restaurar
        </button>
        <p className="text-sm text-ink-muted">{spec.limits}</p>
      </div>

      {Editor !== undefined && (
        <div className="mt-3">
          <Editor value={current} onChange={load} />
        </div>
      )}
    </form>
  );
}
