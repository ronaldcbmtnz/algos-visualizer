/**
 * Esquema de la ficha de un algoritmo: el frontmatter de su `index.mdx` (plan.md, «Modelo de
 * datos»). Si falta un dato obligatorio o un valor no existe en la taxonomía, la construcción
 * falla con un mensaje en español que nombra el campo (REQ-9.2); Astro añade el algoritmo.
 *
 * Vive fuera de `content.config.ts` para poder probarlo sin Astro.
 */
import { z } from 'astro/zod';
import { AREA_SLUGS, PARADIGM_SLUGS, TECHNIQUE_SLUGS } from './taxonomy';

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Mensaje para un dato que no se reconoce, casi siempre una errata. */
function unknownKeys(issue: { code: string; keys?: readonly string[] }) {
  return issue.code === 'unrecognized_keys'
    ? `Dato desconocido en la ficha: ${(issue.keys ?? []).join(', ')}. ¿Está bien escrito?`
    : undefined;
}

/** Texto obligatorio y no vacío; `what` dice qué falta, con el nombre del campo. */
function requiredText(what: string) {
  return z
    .string({ error: `Falta ${what}.` })
    .trim()
    .min(1, { error: `Falta ${what}.` });
}

/** Uno de los valores de la taxonomía, con un mensaje que lista los posibles. */
function oneOf<T extends string>(values: readonly [T, ...T[]], missing: string, kind: string) {
  return z.enum(values, {
    error: (issue) =>
      issue.input === undefined
        ? `Falta ${missing}.`
        : `«${String(issue.input)}» no es ${kind} de la taxonomía. Valores posibles: ${values.join(', ')}.`,
  });
}

/** Lista no vacía de valores de la taxonomía. */
function someOf<T extends string>(values: readonly [T, ...T[]], field: string, kind: string) {
  return z
    .array(oneOf(values, `${kind} en ${field}`, kind), {
      error: `Faltan ${field}: indica al menos uno.`,
    })
    .min(1, { error: `Faltan ${field}: indica al menos uno.` });
}

const cost = z.strictObject(
  {
    time: requiredText('el costo temporal (cost.time)'),
    timeNote: z.string().optional(),
    space: requiredText('el costo espacial (cost.space)'),
  },
  { error: (issue) => unknownKeys(issue) ?? 'Falta el costo (cost), con time y space.' },
);

const lowerBound = z.strictObject(
  {
    bound: requiredText('la cota inferior (lowerBound.bound)'),
    model: requiredText('el modelo de cómputo de la cota (lowerBound.model)'),
    optimal: z.boolean({
      error: 'Indica si el algoritmo es óptimo (lowerBound.optimal: true o false).',
    }),
  },
  {
    error: (issue) =>
      unknownKeys(issue) ?? 'Falta la cota inferior (lowerBound), con bound, model y optimal.',
  },
);

const video = z.strictObject(
  {
    src: requiredText('el archivo del video (video.src)'),
    poster: requiredText('la portada del video (video.poster)'),
    // REQ-5.1: entre 30 y 90 segundos.
    seconds: z
      .number({ error: 'Falta la duración del video en segundos (video.seconds).' })
      .int({ error: 'La duración del video (video.seconds) va en segundos enteros.' })
      .min(30, { error: 'El video dura menos de 30 segundos (REQ-5.1).' })
      .max(90, { error: 'El video dura más de 90 segundos (REQ-5.1).' }),
  },
  { error: (issue) => unknownKeys(issue) ?? 'El video (video) necesita src, poster y seconds.' },
);

/** Esquema de la ficha. */
export const algorithmSchema = z
  .strictObject(
    {
      title: requiredText('el nombre (title)'),
      summary: requiredText('el resumen de una línea (summary)'),
      area: oneOf(AREA_SLUGS, 'el área (area)', 'un área'),
      paradigms: someOf(PARADIGM_SLUGS, 'los paradigmas (paradigms)', 'un paradigma'),
      techniques: someOf(TECHNIQUE_SLUGS, 'las técnicas de análisis (techniques)', 'una técnica'),
      cost,
      lowerBound,
      video: video.optional(),
      difficulty: z
        .enum(['introductorio', 'intermedio', 'avanzado'], {
          error: 'La dificultad (difficulty) es introductorio, intermedio o avanzado.',
        })
        .optional(),
      order: z.number().int({ error: 'El orden (order) es un número entero.' }).optional(),
      related: z
        .array(
          z.string().regex(SLUG, {
            error: 'Cada relacionado (related) es el nombre de la carpeta de un algoritmo.',
          }),
        )
        .optional(),
      draft: z.boolean().default(false),
    },
    { error: (issue) => unknownKeys(issue) },
  )
  // El plan pide video en la v1, pero REQ-9.2 no: se exige al publicar y no en los borradores
  // (decidido con el usuario el 2026-12-08), porque el video llega al final de cada algoritmo.
  .refine((data) => data.draft || data.video !== undefined, {
    error:
      'Falta el video (video): es obligatorio para publicar. Mientras no esté, usa draft: true.',
    path: ['video'],
  });

/** Ficha de un algoritmo, ya validada. */
export type AlgorithmData = z.infer<typeof algorithmSchema>;
