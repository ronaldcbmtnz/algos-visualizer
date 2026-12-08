/**
 * Atajos de teclado del reproductor (REQ-2.6): ← y → (paso anterior y siguiente), Espacio
 * (reproducir o pausar), Inicio y Fin (primer y último paso).
 *
 * Funcionan solo con el foco dentro del reproductor (decidido con el usuario): el hook devuelve el
 * manejador para el `onKeyDown` de su contenedor, que recibe las teclas de todo lo que hay dentro.
 * Así Espacio, Inicio y Fin siguen desplazando la página fuera de él, y con dos demos en la misma
 * página solo se mueve la que tiene el foco.
 */
import { useCallback, type KeyboardEvent } from 'react';
import type { Playback } from './usePlayback';

/** Controles del reproductor que usan los atajos. */
export type KeyboardControls = Pick<Playback, 'next' | 'prev' | 'first' | 'last' | 'toggle'>;

/** Control que dispara cada tecla, por el valor de `KeyboardEvent.key`. */
const KEY_ACTIONS: Readonly<Record<string, keyof KeyboardControls>> = {
  ArrowLeft: 'prev',
  ArrowRight: 'next',
  ' ': 'toggle',
  Home: 'first',
  End: 'last',
};

/** Roles de controles que ya usan las flechas, Inicio y Fin por sí mismos (patrones de ARIA). */
const WIDGET_ROLES = new Set([
  'tab',
  'radio',
  'slider',
  'spinbutton',
  'textbox',
  'searchbox',
  'combobox',
  'listbox',
  'option',
  'menu',
  'menuitem',
  'menuitemradio',
  'menuitemcheckbox',
  'grid',
  'gridcell',
  'tree',
  'treeitem',
]);

/** Campos de formulario y texto editable: ahí las teclas son para escribir (REQ-2.6). */
const EDITABLE = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/**
 * Indica si la tecla le corresponde al elemento con el foco y no al reproductor: los campos de
 * formulario, los controles con navegación propia y, para Espacio, los botones y enlaces, que ya
 * se activan con ella.
 */
function belongsToTarget(target: EventTarget, key: string): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest(EDITABLE) !== null) return true;
  const role = target.getAttribute('role');
  if (role !== null && WIDGET_ROLES.has(role)) return true;
  return key === ' ' && target.closest('button, a[href], summary') !== null;
}

/** Devuelve el manejador de teclado del reproductor, para el `onKeyDown` de su contenedor. */
export function useKeyboard(controls: KeyboardControls): (event: KeyboardEvent) => void {
  const { next, prev, first, last, toggle } = controls;

  return useCallback(
    (event: KeyboardEvent) => {
      // Con modificadores son atajos del navegador o del sistema (Alt+← es «atrás»).
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.defaultPrevented) return;

      const action = KEY_ACTIONS[event.key];
      if (action === undefined || belongsToTarget(event.target, event.key)) return;

      // Sin esto, Espacio, Inicio y Fin además desplazarían la página.
      event.preventDefault();
      const actions: KeyboardControls = { next, prev, first, last, toggle };
      actions[action]();
    },
    [next, prev, first, last, toggle],
  );
}
