/**
 * Minimax sin poda, para la comparación lado a lado (REQ-6.1): cada nodo mira todos sus hijos,
 * así que evalúa siempre las b^d hojas, sea cual sea el orden. Es la solución «ingenua» de la que
 * parte α-β: mismo valor, pero sin descartar nada.
 */
import type { Step } from '@/core/steps';
import { generateSteps, type MinimaxInput, type MinimaxState } from './algorithm';

/** Genera los pasos de minimax sin poda, con el mismo estado que α-β (sin ventanas). */
export function generateNaiveSteps(input: MinimaxInput): readonly Step<MinimaxState>[] {
  return generateSteps(input, { pruning: false });
}
