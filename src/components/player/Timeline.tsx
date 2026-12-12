import type { PhaseMark } from '@/core/usePlayback';

/** Props de `Timeline`. */
export interface TimelineProps {
  /** Paso actual, desde 0. */
  index: number;
  /** Número total de pasos. */
  total: number;
  /** Inicio de cada fase. */
  phases: readonly PhaseMark[];
  /** Va a un paso. Se llama sin parar mientras se arrastra la barra (REQ-2.3). */
  onSeek: (index: number) => void;
  /** Va al inicio de la fase que ocupa la posición `phase` en `phases` (REQ-2.7). */
  onPhase: (phase: number) => void;
}

/**
 * Barra de progreso: un deslizador nativo, que ya funciona con teclado y lector de pantalla, con
 * una marca donde empieza cada fase y botones para saltar a ellas (REQ-2.7).
 */
export default function Timeline({ index, total, phases, onSeek, onPhase }: TimelineProps) {
  const last = Math.max(total - 1, 0);
  // Fase en curso: la última que empieza en el paso actual o antes.
  const currentPhase = phases.findLastIndex((mark) => mark.index <= index);

  return (
    <div className="min-w-48 flex-1">
      <div className="relative">
        <input
          type="range"
          min={0}
          max={last}
          step={1}
          value={index}
          disabled={total < 2}
          onChange={(event) => onSeek(Number(event.target.value))}
          aria-label="Progreso de la ejecución"
          aria-valuetext={`Paso ${index + 1} de ${total}`}
          className="block w-full cursor-pointer accent-primary disabled:cursor-not-allowed"
        />
        {last > 0 &&
          phases.map((mark) => (
            // La marca se alinea con el recorrido del pulgar, que deja ~8 px a cada lado.
            <span
              key={mark.index}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 h-3.5 w-0.5 -translate-y-1/2 rounded-full bg-ink"
              style={{ left: `calc(8px + (100% - 16px) * ${mark.index / last})` }}
            />
          ))}
      </div>
      {phases.length > 0 && (
        <div className="mt-1 flex flex-wrap items-center gap-x-1 gap-y-1 text-sm">
          <span className="text-ink-muted">Fases:</span>
          {phases.map((mark, phase) => (
            <button
              key={mark.index}
              type="button"
              onClick={() => onPhase(phase)}
              aria-current={phase === currentPhase ? 'step' : undefined}
              className="rounded-full border border-transparent px-2 py-0.5 text-ink underline decoration-line-strong underline-offset-2 hover:border-line-strong aria-[current=step]:border-ink aria-[current=step]:font-bold aria-[current=step]:no-underline"
            >
              {mark.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
