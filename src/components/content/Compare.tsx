import { useCallback, useId, useState, type ComponentType } from 'react';
import Controls from '@/components/player/Controls';
import Counters from '@/components/player/Counters';
import InputPanel, { type InputEditorProps } from '@/components/player/InputPanel';
import Narration from '@/components/player/Narration';
import { generationError } from '@/components/player/generation';
import { formatValue } from '@/components/player/format';
import type { InputSpec } from '@/core/input';
import type { GenerateSteps, Step } from '@/core/steps';
import { useKeyboard } from '@/core/useKeyboard';
import { usePlayback } from '@/core/usePlayback';

/** Uno de los dos algoritmos que se comparan. */
export interface CompareSide<I, S> {
  /** Nombre que encabeza su columna: «KMP», «Búsqueda ingenua». */
  label: string;
  /** Su generador de pasos, con la misma entrada que el otro. */
  generate: GenerateSteps<I, S>;
  /** Dibuja el estado de uno de sus pasos. */
  Visualizer: ComponentType<{ step: Step<S> }>;
}

/** Props de `Compare`. */
export interface CompareProps<I, A, B> {
  /** Nombre de la comparación, para lectores de pantalla. */
  label: string;
  /** Entrada compartida por los dos algoritmos. */
  input: InputSpec<I>;
  left: CompareSide<I, A>;
  right: CompareSide<I, B>;
  /** Editor visual opcional de la entrada, como en `AlgorithmPlayer`. */
  editor?: ComponentType<InputEditorProps<I>> | undefined;
}

/** Los pasos de los dos algoritmos con la misma entrada. */
interface Runs<A, B> {
  left: readonly Step<A>[];
  right: readonly Step<B>[];
}

/** Un reproductor compacto: dibujo, controles, narración y contadores, con sus propios atajos. */
function Pane<S>({
  label,
  Visualizer,
  steps,
}: {
  label: string;
  Visualizer: ComponentType<{ step: Step<S> }>;
  steps: readonly Step<S>[];
}) {
  const playback = usePlayback(steps);
  const onKeyDown = useKeyboard(playback);
  const headingId = useId();
  const step = steps[playback.index];
  if (step === undefined) throw new Error('generateSteps debe devolver al menos un paso.');

  return (
    <section aria-labelledby={headingId} onKeyDown={onKeyDown} className="min-w-0 space-y-3">
      <h3 id={headingId} className="font-bold text-ink">
        {label}
      </h3>
      <div
        role="group"
        tabIndex={0}
        aria-label={`Visualización: ${label}`}
        className="cuaderno overflow-x-auto rounded-xl border border-line p-3"
      >
        <Visualizer step={step} />
      </div>
      <Controls playback={playback} />
      <Narration text={step.narration} index={playback.index} total={playback.total} />
      <Counters counters={step.counters} />
    </section>
  );
}

/**
 * Comparación con la solución ingenua (REQ-6.1): los dos algoritmos con la misma entrada, en dos
 * reproductores que avanzan cada uno a su ritmo (decidido con el usuario: sus pasos no se
 * corresponden uno a uno), y debajo los contadores finales de ambos lado a lado.
 *
 * Como recibe funciones, cada algoritmo la envuelve en su propia isla, como hace `Demo.tsx`.
 */
export default function Compare<I, A, B>({
  label,
  input,
  left,
  right,
  editor,
}: CompareProps<I, A, B>) {
  const [runs, setRuns] = useState<Runs<A, B>>(() => ({
    left: left.generate(input.initial),
    right: right.generate(input.initial),
  }));

  // Si cualquiera de los dos falla, se conservan las dos ejecuciones anteriores.
  const handleSubmit = useCallback(
    (value: I): string | null => {
      try {
        setRuns({ left: left.generate(value), right: right.generate(value) });
        return null;
      } catch (error) {
        return generationError(error);
      }
    },
    [left, right],
  );

  const finalLeft = runs.left.at(-1)?.counters ?? {};
  const finalRight = runs.right.at(-1)?.counters ?? {};
  const counterNames = [...new Set([...Object.keys(finalLeft), ...Object.keys(finalRight)])];

  return (
    <section
      aria-label={label}
      className="mx-auto my-6 w-full max-w-[1100px] rounded-2xl border border-line bg-surface p-3 text-ink sm:p-5"
    >
      <InputPanel spec={input} onSubmit={handleSubmit} editor={editor} />
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <Pane label={left.label} Visualizer={left.Visualizer} steps={runs.left} />
        <Pane label={right.label} Visualizer={right.Visualizer} steps={runs.right} />
      </div>
      {counterNames.length > 0 && (
        // En móvil la tabla se desplaza dentro de su recuadro, sin ensanchar la página (REQ-8.2).
        <div
          role="region"
          aria-label="Contadores al terminar"
          tabIndex={0}
          className="mt-5 overflow-x-auto"
        >
          <table className="w-full max-w-xl border-collapse text-left tabular-nums max-sm:text-[0.875rem]">
            <caption className="mb-1 text-left font-bold">
              Al terminar, con la misma entrada
            </caption>
            <thead>
              <tr className="border-b border-line-strong">
                <th scope="col" className="py-1 font-normal text-ink-muted max-sm:px-1.5 sm:pr-4">
                  Contador
                </th>
                <th scope="col" className="py-1 max-sm:px-1.5 sm:pr-4">
                  {left.label}
                </th>
                <th scope="col" className="py-1 max-sm:px-1.5">
                  {right.label}
                </th>
              </tr>
            </thead>
            <tbody>
              {counterNames.map((name) => (
                <tr key={name} className="border-b border-line">
                  <th scope="row" className="py-1 font-mono font-normal max-sm:px-1.5 sm:pr-4">
                    {name}
                  </th>
                  <td className="py-1 font-bold max-sm:px-1.5 sm:pr-4">
                    {formatValue(finalLeft[name] ?? null)}
                  </td>
                  <td className="py-1 font-bold max-sm:px-1.5">
                    {formatValue(finalRight[name] ?? null)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
