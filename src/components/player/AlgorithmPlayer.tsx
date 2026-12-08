import { useCallback, useId, useMemo, useState, type ComponentType, type ReactNode } from 'react';
import Legend from '@/components/svg/Legend';
import type { InputSpec } from '@/core/input';
import type { PseudocodeLine } from '@/core/pseudocode';
import { StepLimitError, type GenerateSteps, type Step } from '@/core/steps';
import { useKeyboard } from '@/core/useKeyboard';
import { usePlayback } from '@/core/usePlayback';
import type { StateName } from '@/lib/palette';
import CodeTabs from './CodeTabs';
import Controls from './Controls';
import Counters from './Counters';
import InputPanel from './InputPanel';
import Narration from './Narration';
import PseudocodePanel from './PseudocodePanel';
import VariablesPanel from './VariablesPanel';

/** Props de `AlgorithmPlayer` (plan.md, «Contratos de interfaz»). */
export interface AlgorithmPlayerProps<I, S> {
  /** Nombre del algoritmo o de la demo, para lectores de pantalla. */
  label: string;
  /** Generador de pasos: una función pura de la entrada. */
  generate: GenerateSteps<I, S>;
  /** Entrada editable. */
  input: InputSpec<I>;
  /** Pseudocódigo; los pasos citan sus líneas por `id`. */
  pseudocode: readonly PseudocodeLine[];
  /** Dibuja el estado de un paso. */
  Visualizer: ComponentType<{ step: Step<S> }>;
  /** Estados que usa el algoritmo, para la leyenda (guía visual §8). */
  legend: readonly StateName[];
  /** Implementación en Python resaltada en build (REQ-2.8). */
  python?: ReactNode;
}

/**
 * Explica por qué no se pudo generar la ejecución (plan.md, «Manejo de errores»). Lo inesperado
 * se registra en la consola para quien mantiene el algoritmo.
 */
function generationError(error: unknown): string {
  if (error instanceof StepLimitError) {
    return `Esta entrada genera más de ${error.maxSteps} pasos. Prueba con una entrada más pequeña.`;
  }
  console.error(error);
  return 'No se pudo ejecutar el algoritmo con esta entrada. Prueba con otra.';
}

/**
 * Reproductor de un algoritmo: entrada, dibujo, controles, narración, pseudocódigo o Python,
 * variables y contadores (REQ-2.x, REQ-3.x), con la composición de la guía visual (§5). Es
 * genérico: no conoce ningún algoritmo concreto (constitución, principio 4).
 *
 * Los pasos se generan al montar, con el ejemplo inicial, y al confirmar una entrada nueva. Si la
 * generación falla, se conserva la ejecución anterior y el formulario explica el motivo.
 */
export default function AlgorithmPlayer<I, S>({
  label,
  generate,
  input,
  pseudocode,
  Visualizer,
  legend,
  python,
}: AlgorithmPlayerProps<I, S>) {
  const hintId = useId();
  const [steps, setSteps] = useState(() => generate(input.initial));
  const playback = usePlayback(steps);
  const onKeyDown = useKeyboard(playback);

  const handleSubmit = useCallback(
    (value: I): string | null => {
      try {
        setSteps(generate(value));
        return null;
      } catch (error) {
        return generationError(error);
      }
    },
    [generate],
  );

  // Los paneles que ningún paso usa no se muestran, para no dejar huecos vacíos.
  const hasVars = useMemo(() => steps.some((s) => Object.keys(s.vars ?? {}).length > 0), [steps]);
  const hasCounters = useMemo(
    () => steps.some((s) => Object.keys(s.counters ?? {}).length > 0),
    [steps],
  );

  const step = steps[playback.index];
  if (step === undefined) throw new Error('generateSteps debe devolver al menos un paso.');

  return (
    <section
      aria-label={label}
      onKeyDown={onKeyDown}
      className="mx-auto w-full max-w-[1100px] rounded-xl border border-line bg-surface p-3 text-ink sm:p-5"
    >
      <InputPanel spec={input} onSubmit={handleSubmit} />

      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          <div
            role="group"
            tabIndex={0}
            aria-label="Visualización"
            aria-describedby={hintId}
            className="overflow-x-auto rounded-lg border border-line bg-paper p-2"
          >
            <Visualizer step={step} />
          </div>
          <Controls playback={playback} />
          <Narration text={step.narration} index={playback.index} total={playback.total} />
          <Legend states={legend} />
          <p id={hintId} className="text-sm text-ink-muted">
            Con el foco en el reproductor: ← y → avanzan o retroceden un paso, Espacio reproduce o
            pausa, e Inicio y Fin van al primer y al último paso.
          </p>
        </div>

        <div className="min-w-0 space-y-4">
          <CodeTabs
            pseudocode={<PseudocodePanel lines={pseudocode} activeLine={step.line} />}
            python={python}
          />
          {hasVars && <VariablesPanel vars={step.vars} />}
          {hasCounters && <Counters counters={step.counters} />}
        </div>
      </div>

      <noscript>
        <p className="mt-4 border-l-4 border-line-strong pl-3 text-sm">
          Este reproductor necesita JavaScript para avanzar paso a paso. Sin él solo se ve el primer
          paso; el pseudocódigo y la explicación de la página se leen igual.
        </p>
      </noscript>
    </section>
  );
}
