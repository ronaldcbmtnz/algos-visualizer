import { parsePseudocode, type PseudocodeLine } from '@/core/pseudocode';

/** Props de `PseudocodePanel`. */
export interface PseudocodePanelProps {
  /** Líneas del pseudocódigo. */
  lines: readonly PseudocodeLine[];
  /** `id` de la línea activa, o `null` si no hay ninguna. */
  activeLine: string | null;
}

/** Espacios que no se parten en las asignaciones y tras el ▹, para no separar `q` de `← 0`. */
function keepTogether(text: string): string {
  return text.replace(/ ← /g, '\u00a0←\u00a0').replace(/▹ /g, '▹\u00a0');
}

/**
 * Pseudocódigo con la línea activa resaltada (REQ-2.5). El resaltado usa el estado «pista» como
 * fondo de marcador (guía visual §3) y, para no depender del color, una flecha en el margen; los
 * lectores de pantalla la reconocen por `aria-current`. Las palabras clave van en negrita y los
 * comentarios en cursiva (guía de contenido §5). Una línea que no cabe se parte y continúa con más
 * sangría, para que en un móvil no haya que deslizar el panel ni se confunda con la siguiente.
 */
export default function PseudocodePanel({ lines, activeLine }: PseudocodePanelProps) {
  return (
    <ol className="list-none overflow-x-auto rounded-xl border border-line bg-sunken p-0 py-2.5 font-mono text-[15px] leading-relaxed text-ink">
      {lines.map((line) => {
        const active = line.id === activeLine;
        return (
          <li
            key={line.id}
            aria-current={active ? 'step' : undefined}
            className={`mt-0 flex pr-3 whitespace-pre-wrap ${active ? 'bg-state-hint' : ''}`}
            style={active ? { color: 'var(--state-hint-on)' } : undefined}
          >
            <span aria-hidden="true" className="w-6 shrink-0 text-center">
              {active ? '▶' : ''}
            </span>
            <span className="min-w-0" style={{ paddingLeft: `${line.indent * 2}ch` }}>
              <span className="block pl-[3ch] indent-[-3ch]">
                {parsePseudocode(keepTogether(line.text)).map((segment, i) =>
                  segment.kind === 'keyword' ? (
                    <strong key={i} className="font-bold">
                      {segment.text}
                    </strong>
                  ) : segment.kind === 'comment' ? (
                    // Sobre el marcador amarillo el gris no contrasta: ahí hereda el color de la línea.
                    <em key={i} className={active ? '' : 'text-ink-muted'}>
                      {segment.text}
                    </em>
                  ) : (
                    <span key={i}>{segment.text}</span>
                  ),
                )}
              </span>
            </span>
            {active && <span className="sr-only"> (línea actual)</span>}
          </li>
        );
      })}
    </ol>
  );
}
