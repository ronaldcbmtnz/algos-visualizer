import { useId, type ReactNode } from 'react';
import { SPEEDS, type Playback } from '@/core/usePlayback';
import { formatSpeed } from './format';
import Timeline from './Timeline';

/** Props de `Controls`. */
export interface ControlsProps {
  /** Estado y controles de `usePlayback`. */
  playback: Playback;
}

const BUTTON =
  'inline-flex shrink-0 items-center justify-center rounded-full border transition-colors aria-disabled:cursor-not-allowed aria-disabled:opacity-40';
const NEUTRAL = `${BUTTON} size-10 border-transparent text-ink hover:border-line-strong hover:bg-surface`;
const PRIMARY = `${BUTTON} size-12 border-primary bg-primary text-on-primary hover:bg-[color-mix(in_oklab,var(--primary)_88%,var(--ink))]`;

/** Icono de 20 px con el color del texto; decorativo, porque el botón ya tiene nombre. */
function Icon({ children, filled = false }: { children: ReactNode; filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      aria-hidden="true"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/**
 * Controles del reproductor en el orden de la guía visual (§5): ⏮ ◀ ▶/⏸ ▶ ⏭, barra de progreso,
 * velocidad y «Paso k de N».
 *
 * En un extremo, los botones que no tienen efecto quedan inactivos con `aria-disabled` y no con
 * `disabled` (REQ-2.2): un botón `disabled` pierde el foco, y con él dejarían de funcionar los
 * atajos de teclado, que solo actúan con el foco dentro del reproductor.
 */
export default function Controls({ playback }: ControlsProps) {
  const speedGroup = useId();
  const { index, total, isFirst, isLast, isPlaying } = playback;
  const playLabel = isPlaying ? 'Pausar' : 'Reproducir';

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div
        role="group"
        aria-label="Navegación por los pasos"
        className="flex items-center gap-0.5 rounded-full border border-line bg-sunken p-1"
      >
        <button
          type="button"
          className={NEUTRAL}
          onClick={playback.first}
          aria-disabled={isFirst}
          aria-label="Primer paso"
          title="Primer paso (Inicio)"
        >
          <Icon>
            <path d="M6 5v14M18 6l-6 6 6 6" />
          </Icon>
        </button>
        <button
          type="button"
          className={NEUTRAL}
          onClick={playback.prev}
          aria-disabled={isFirst}
          aria-label="Paso anterior"
          title="Paso anterior (←)"
        >
          <Icon>
            <path d="M15 6l-6 6 6 6" />
          </Icon>
        </button>
        <button
          type="button"
          className={PRIMARY}
          onClick={playback.toggle}
          aria-disabled={total < 2}
          aria-label={playLabel}
          title={`${playLabel} (Espacio)`}
        >
          {isPlaying ? (
            <Icon>
              <path d="M8 5v14M16 5v14" />
            </Icon>
          ) : (
            <Icon filled>
              <path d="M8 5l11 7-11 7z" />
            </Icon>
          )}
        </button>
        <button
          type="button"
          className={NEUTRAL}
          onClick={playback.next}
          aria-disabled={isLast}
          aria-label="Paso siguiente"
          title="Paso siguiente (→)"
        >
          <Icon>
            <path d="M9 6l6 6-6 6" />
          </Icon>
        </button>
        <button
          type="button"
          className={NEUTRAL}
          onClick={playback.last}
          aria-disabled={isLast}
          aria-label="Último paso"
          title="Último paso (Fin)"
        >
          <Icon>
            <path d="M6 6l6 6-6 6M18 5v14" />
          </Icon>
        </button>
      </div>

      <Timeline
        index={index}
        total={total}
        phases={playback.phases}
        onSeek={playback.goTo}
        onPhase={playback.goToPhase}
      />

      <fieldset className="flex items-center gap-1.5">
        <legend className="sr-only">Velocidad</legend>
        <span aria-hidden="true" className="text-sm text-ink-muted">
          Velocidad
        </span>
        <span className="flex items-center gap-0.5 rounded-full border border-line bg-sunken p-0.5">
          {SPEEDS.map((speed) => (
            <label
              key={speed}
              className="cursor-pointer rounded-full border border-transparent px-2.5 py-0.5 font-mono text-sm text-ink hover:border-line-strong has-checked:border-ink has-checked:bg-ink has-checked:font-bold has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
            >
              <input
                type="radio"
                name={speedGroup}
                value={speed}
                checked={speed === playback.speed}
                onChange={() => playback.setSpeed(speed)}
                className="sr-only"
              />
              {formatSpeed(speed)}
            </label>
          ))}
        </span>
      </fieldset>

      <p className="rounded-full bg-primary-wash px-3 py-1 text-sm font-bold text-primary tabular-nums">
        Paso {index + 1} de {total}
      </p>
    </div>
  );
}
