/**
 * Formato en español de los valores que muestra el reproductor.
 */
import type { VarValue } from '@/core/steps';
import type { Speed } from '@/core/usePlayback';

/** Signo menos tipográfico, el mismo que usa el pseudocódigo («n − 1»). */
const MINUS = '−';

/**
 * Muestra un valor como lo leería el estudiante: booleanos en español, infinito con su símbolo,
 * decimales con coma y `null` como raya.
 */
export function formatValue(value: VarValue): string {
  if (value === null) return '—';
  if (typeof value === 'boolean') return value ? 'verdadero' : 'falso';
  if (typeof value === 'string') return value;
  if (Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : `${MINUS}∞`;
  const text = String(Math.abs(value)).replace('.', ',');
  return value < 0 ? `${MINUS}${text}` : text;
}

/** Velocidad con coma decimal y el signo ×, por ejemplo «0,5×». */
export function formatSpeed(speed: Speed): string {
  return `${String(speed).replace('.', ',')}×`;
}
