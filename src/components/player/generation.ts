/**
 * Mensajes cuando no se puede generar una ejecución (plan.md, «Manejo de errores»). Los comparten
 * el reproductor y la comparación lado a lado.
 */
import { StepLimitError } from '@/core/steps';

/**
 * Explica por qué no se pudo generar la ejecución. Lo inesperado se registra en la consola para
 * quien mantiene el algoritmo.
 */
export function generationError(error: unknown): string {
  if (error instanceof StepLimitError) {
    return `Esta entrada genera más de ${error.maxSteps} pasos. Prueba con una entrada más pequeña.`;
  }
  console.error(error);
  return 'No se pudo ejecutar el algoritmo con esta entrada. Prueba con otra.';
}
