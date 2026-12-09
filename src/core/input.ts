/**
 * Entrada editable de un algoritmo (REQ-3.1 a REQ-3.5; plan.md, «Contratos de interfaz»).
 *
 * Cada algoritmo declara sus campos con nombre (decidido con el usuario: KMP tiene «Texto» y
 * «Patrón») y sabe pasar de lo escrito a una entrada válida (`parse`) y al revés (`format`). El
 * formulario del reproductor (`InputPanel`) es genérico y no conoce ningún algoritmo.
 */

/** Un campo del formulario de entrada. */
export interface InputField {
  /** Identificador: la clave del campo en `parse` y `format`. */
  id: string;
  /** Etiqueta visible, en español. */
  label: string;
  /** Si admite varias líneas; por defecto, una. */
  multiline?: boolean;
  /** Ayuda breve sobre el formato, que se muestra bajo el campo. */
  hint?: string;
}

/** Lo escrito en cada campo, por su `id`. */
export type RawInput = Readonly<Record<string, string>>;

/** Resultado de `parse`: la entrada válida o el motivo del rechazo (REQ-3.3, REQ-3.4). */
export type ParseResult<I> =
  | { ok: true; value: I }
  | {
      ok: false;
      /** Motivo, en español; si la entrada supera un límite, lo indica (REQ-3.3). */
      error: string;
      /** Campo que lo causa: el mensaje se muestra junto a él. Sin campo, bajo el formulario. */
      field?: string;
    };

/** Lo que cada algoritmo declara sobre su entrada. */
export interface InputSpec<I> {
  /** Campos del formulario, en orden. */
  fields: readonly InputField[];
  /** Ejemplo inicial: el pequeño de la intuición (REQ-2.1) y el que restaura «Restaurar». */
  initial: I;
  /** Pasa de lo escrito a una entrada válida, o explica por qué no lo es. */
  parse(raw: RawInput): ParseResult<I>;
  /** Pasa de una entrada al texto de cada campo: lo contrario de `parse`. */
  format(value: I): Record<string, string>;
  /** Límites de tamaño, en una frase que se muestra junto al formulario (REQ-3.3). */
  limits: string;
  /** Ejemplo aleatorio dentro de los límites; con la misma semilla, el mismo (REQ-3.2). */
  random(seed?: number): I;
  /** Peor caso conocido, si lo hay, del tamaño que el algoritmo considere ilustrativo (REQ-3.2). */
  worstCase?(): I;
}
