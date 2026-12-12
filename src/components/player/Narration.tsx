/** Props de `Narration`. */
export interface NarrationProps {
  /** Qué ocurre en el paso y por qué. */
  text: string;
  /** Paso actual, desde 0. */
  index: number;
  /** Número total de pasos. */
  total: number;
}

/**
 * Narración del paso actual (REQ-2.5), justo bajo los controles (guía visual §5). Es una región
 * `aria-live` (REQ-2.10): al cambiar de paso, el lector de pantalla lee «Paso k de N» y la
 * narración; el número asegura el anuncio aunque dos pasos tengan el mismo texto.
 */
export default function Narration({ text, index, total }: NarrationProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="rounded-xl border border-l-4 border-line border-l-primary bg-paper px-4 py-3 text-base leading-relaxed text-ink"
    >
      <span className="sr-only">
        Paso {index + 1} de {total}.{' '}
      </span>
      {text}
    </div>
  );
}
