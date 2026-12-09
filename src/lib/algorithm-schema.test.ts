import { describe, expect, it } from 'vitest';
import { algorithmSchema } from './algorithm-schema';

/** La ficha de ejemplo de plan.md («Modelo de datos»). */
function kmp(): Record<string, unknown> {
  return {
    title: 'Knuth-Morris-Pratt (KMP)',
    summary: 'Busca un patrón en un texto sin retroceder nunca en el texto.',
    area: 'cadenas',
    paradigms: ['preprocesamiento'],
    techniques: ['amortizado', 'adversario'],
    cost: { time: '\\Theta(n + m)', timeNote: 'peor caso', space: '\\Theta(m)' },
    lowerBound: {
      bound: '\\Omega(n + m)',
      model: 'cualquier algoritmo que lea la entrada',
      optimal: true,
    },
    video: { src: 'kmp.mp4', poster: 'kmp.webp', seconds: 75 },
    difficulty: 'intermedio',
    order: 1,
    related: ['rabin-karp'],
    draft: false,
  };
}

/** Mensajes de error de una ficha, con el campo delante: «area: …». */
function errorsOf(data: unknown): string[] {
  const result = algorithmSchema.safeParse(data);
  return result.success ? [] : result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
}

/** La ficha de KMP sin el campo `field` (admite rutas como «cost.time»). */
function without(field: string): Record<string, unknown> {
  const data = kmp();
  const [first, second] = field.split('.') as [string, string | undefined];
  if (second === undefined) delete data[first];
  else delete (data[first] as Record<string, unknown>)[second];
  return data;
}

describe('algorithmSchema', () => {
  it('acepta la ficha de ejemplo de plan.md', () => {
    expect(errorsOf(kmp())).toEqual([]);
  });

  it('los datos opcionales pueden faltar y draft vale false por defecto', () => {
    const data = without('difficulty');
    delete data['order'];
    delete data['related'];
    delete data['draft'];
    delete (data['cost'] as Record<string, unknown>)['timeNote'];

    const result = algorithmSchema.safeParse(data);
    expect(result.success).toBe(true);
    expect(result.data?.draft).toBe(false);
  });

  it.each([
    ['title', 'Falta el nombre (title).'],
    ['summary', 'Falta el resumen de una línea (summary).'],
    ['area', 'Falta el área (area).'],
    ['paradigms', 'Faltan los paradigmas (paradigms)'],
    ['techniques', 'Faltan las técnicas de análisis (techniques)'],
    ['cost', 'Falta el costo (cost), con time y space.'],
    ['cost.time', 'Falta el costo temporal (cost.time).'],
    ['cost.space', 'Falta el costo espacial (cost.space).'],
    ['lowerBound', 'Falta la cota inferior (lowerBound)'],
    ['lowerBound.bound', 'Falta la cota inferior (lowerBound.bound).'],
    ['lowerBound.model', 'Falta el modelo de cómputo de la cota (lowerBound.model).'],
    ['lowerBound.optimal', 'Indica si el algoritmo es óptimo'],
  ])('sin %s, falla nombrando el dato que falta (REQ-9.2)', (field, message) => {
    expect(errorsOf(without(field)).join('\n')).toContain(message);
  });

  it('un texto obligatorio vacío cuenta como ausente', () => {
    expect(errorsOf({ ...kmp(), summary: '   ' })).toEqual([
      'summary: Falta el resumen de una línea (summary).',
    ]);
  });

  it('rechaza un área, un paradigma o una técnica que no existen y lista los válidos (REQ-9.2)', () => {
    const errors = errorsOf({
      ...kmp(),
      area: 'texto',
      paradigms: ['dinamica'],
      techniques: ['amortizado', 'magia'],
    }).join('\n');

    expect(errors).toContain(
      'area: «texto» no es un área de la taxonomía. Valores posibles: cadenas',
    );
    expect(errors).toContain('paradigms.0: «dinamica» no es un paradigma de la taxonomía');
    expect(errors).toContain('techniques.1: «magia» no es una técnica de la taxonomía');
  });

  it('exige al menos un paradigma y una técnica', () => {
    const errors = errorsOf({ ...kmp(), paradigms: [], techniques: [] });
    expect(errors).toEqual([
      'paradigms: Faltan los paradigmas (paradigms): indica al menos uno.',
      'techniques: Faltan las técnicas de análisis (techniques): indica al menos uno.',
    ]);
  });

  it('señala los datos desconocidos, que suelen ser erratas', () => {
    expect(errorsOf({ ...kmp(), sumary: 'x' })).toEqual([
      ': Dato desconocido en la ficha: sumary. ¿Está bien escrito?',
    ]);
    const cost = { time: 'n', space: '1', tiempo: 'n' };
    expect(errorsOf({ ...kmp(), cost }).join('\n')).toContain(
      'Dato desconocido en la ficha: tiempo',
    );
  });

  describe('video', () => {
    it('es obligatorio para publicar y no en un borrador', () => {
      expect(errorsOf(without('video'))).toEqual([
        'video: Falta el video (video): es obligatorio para publicar. Mientras no esté, usa draft: true.',
      ]);
      expect(errorsOf({ ...without('video'), draft: true })).toEqual([]);
    });

    it('dura entre 30 y 90 segundos (REQ-5.1)', () => {
      const withSeconds = (seconds: number) => ({
        ...kmp(),
        video: { src: 'kmp.mp4', poster: 'kmp.webp', seconds },
      });

      expect(errorsOf(withSeconds(29))).toEqual([
        'video.seconds: El video dura menos de 30 segundos (REQ-5.1).',
      ]);
      expect(errorsOf(withSeconds(91))).toEqual([
        'video.seconds: El video dura más de 90 segundos (REQ-5.1).',
      ]);
      expect(errorsOf(withSeconds(30))).toEqual([]);
      expect(errorsOf(withSeconds(90))).toEqual([]);
    });

    it('necesita archivo y portada', () => {
      const errors = errorsOf({ ...kmp(), video: { seconds: 60 } }).join('\n');
      expect(errors).toContain('Falta el archivo del video (video.src).');
      expect(errors).toContain('Falta la portada del video (video.poster).');
    });
  });

  it('valida la dificultad, el orden y los relacionados', () => {
    const errors = errorsOf({
      ...kmp(),
      difficulty: 'difícil',
      order: 1.5,
      related: ['Rabin Karp'],
    }).join('\n');

    expect(errors).toContain(
      'difficulty: La dificultad (difficulty) es introductorio, intermedio o avanzado.',
    );
    expect(errors).toContain('order: El orden (order) es un número entero.');
    expect(errors).toContain('related.0: Cada relacionado (related) es el nombre de la carpeta');
  });
});
