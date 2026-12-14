import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Reference } from '@/lib/references';
import Callout from './Callout.astro';
import Cite from './Cite.astro';
import Complexity from './Complexity.astro';
import LowerBound from './LowerBound.astro';
import Proof from './Proof.astro';
import Question from './Question.astro';
import Quiz from './Quiz.astro';
import References from './References.astro';

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

/** Texto visible de un HTML, sin etiquetas y con los espacios normalizados. */
function textOf(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const CLRS: Reference = {
  id: 'clrs',
  authors: ['Cormen, T. H.', 'Leiserson, C. E.', 'Rivest, R. L.', 'Stein, C.'],
  year: 2022,
  title: 'Introduction to Algorithms',
  edition: '4.ª ed.',
  publisher: 'MIT Press',
};
const KNUTH: Reference = { id: 'knuth', authors: ['Knuth, D. E.'], year: 1997, title: 'TAOCP' };

describe('Proof', () => {
  it('es un <details> cerrado por defecto, que se abre sin JavaScript (REQ-4.2)', async () => {
    const html = await container.renderToString(Proof, {
      props: { title: 'Lema 1 (invariante)' },
      slots: { default: '<p>Por inducción sobre i.</p>' },
    });

    expect(html).toMatch(/<details(?![^>]*\bopen\b)[^>]*>/);
    expect(textOf(html)).toContain('Lema 1 (invariante)');
    expect(html).toContain('Por inducción sobre i.');
  });

  it('sin título se llama «Demostración formal»', async () => {
    const html = await container.renderToString(Proof, { slots: { default: 'x' } });
    expect(textOf(html)).toContain('Demostración formal');
  });
});

describe('Complexity y LowerBound', () => {
  it('muestran tiempo con su caso, otros casos y espacio, con KaTeX en build (REQ-4.3)', async () => {
    const html = await container.renderToString(Complexity, {
      props: {
        time: '\\Theta(n + m)',
        timeNote: 'peor caso',
        space: '\\Theta(m)',
        cases: [{ label: 'mejor caso', tex: '\\Theta(n)' }],
      },
    });

    expect(html.match(/class="katex"/g)).toHaveLength(3);
    expect(textOf(html)).toContain('(peor caso)');
    expect(textOf(html)).toContain('mejor caso');
    expect(textOf(html)).toContain('adicional');
  });

  it('la cota dice su modelo y si el algoritmo es óptimo, con señal además del texto (REQ-4.4)', async () => {
    const optimal = await container.renderToString(LowerBound, {
      props: { bound: '\\Omega(n + m)', model: 'leer toda la entrada', optimal: true },
    });
    const notOptimal = await container.renderToString(LowerBound, {
      props: { bound: '\\Omega(n)', model: 'comparaciones', optimal: false },
    });

    expect(textOf(optimal)).toContain('leer toda la entrada');
    expect(textOf(optimal)).toContain('Sí: el algoritmo alcanza esta cota.');
    expect(optimal).toContain('data-badge="accepted"');
    expect(textOf(notOptimal)).toContain('No: el algoritmo no alcanza esta cota.');
    expect(notOptimal).toContain('data-badge="conflict"');
  });

  it('la nota del tiempo y el modelo admiten fórmulas entre $', async () => {
    const cost = await container.renderToString(Complexity, {
      props: { time: 'n', timeNote: 'con el mejor orden, $b^{d/2}$ hojas', space: 'n' },
    });
    const bound = await container.renderToString(LowerBound, {
      props: { bound: 'n', model: 'comparaciones, con $m \\leq n$', optimal: true },
    });

    expect(cost.match(/class="katex"/g)).toHaveLength(3);
    expect(bound.match(/class="katex"/g)).toHaveLength(2);
    expect(textOf(cost)).not.toContain('$');
  });

  it('un TeX inválido hace fallar el render, y con él el build', async () => {
    await expect(
      container.renderToString(LowerBound, {
        props: { bound: '\\Omegaa(n)', model: 'x', optimal: true },
      }),
    ).rejects.toThrow('Fórmula inválida');
  });
});

describe('Callout', () => {
  it.each([
    ['note', 'Nota', 'ℹ'],
    ['warning', 'Atención', '⚠'],
    ['idea', 'Idea clave', '★'],
  ] as const)(
    'el tipo %s se distingue por su etiqueta «%s» y su símbolo',
    async (kind, label, symbol) => {
      const html = await container.renderToString(Callout, {
        props: { kind },
        slots: { default: '<p>Texto.</p>' },
      });

      expect(html).toContain(`aria-label="${label}"`);
      expect(textOf(html)).toContain(`${symbol} ${label}`);
    },
  );

  it('admite un título propio', async () => {
    const html = await container.renderToString(Callout, {
      props: { kind: 'warning', title: 'CLRS indexa desde 1' },
      slots: { default: 'x' },
    });
    expect(html).toContain('aria-label="CLRS indexa desde 1"');
  });
});

describe('Cite y References (REQ-4.5)', () => {
  it('la cita es autor-año con el lugar y enlaza a su entrada', async () => {
    const html = await container.renderToString(Cite, { props: { source: CLRS, at: 'cap. 32' } });

    // Sin normalizar espacios: un espacio junto a un paréntesis sería un fallo visible.
    expect(textOf(html.replace(/<[^>]+>/g, ''))).toBe('(Cormen et al., 2022, cap. 32)');
    expect(html).toContain('href="#ref-clrs"');
  });

  it('la lista ordena por autor y cada entrada tiene su ancla y el título en cursiva', async () => {
    const html = await container.renderToString(References, { props: { items: [KNUTH, CLRS] } });

    expect(html.indexOf('id="ref-clrs"')).toBeLessThan(html.indexOf('id="ref-knuth"'));
    expect(html).toContain('<cite class="italic">Introduction to Algorithms</cite>');
    expect(textOf(html)).toContain(
      'Cormen, T. H., Leiserson, C. E., Rivest, R. L. y Stein, C. (2022). Introduction to Algorithms (4.ª ed.). MIT Press.',
    );
  });

  it('no deja espacio entre el título y el punto que lo sigue', async () => {
    const html = await container.renderToString(References, {
      props: { items: [{ id: 'p', authors: ['Preparata, F. P.'], year: 1985, title: 'CG' }] },
    });

    expect(html).toContain('<cite class="italic">CG</cite>.');
  });
});

describe('Question y Quiz (REQ-7.1)', () => {
  const question = (id: string, answer = 1) =>
    container.renderToString(Question, {
      props: { id, options: ['0', '1', '2'], answer },
      slots: { default: '<p>¿Cuánto vale π[5]?</p>', explanation: '<p>Porque…</p>' },
    });

  it('cada opción es un radio del mismo grupo y «Comprobar» empieza oculto (mejora progresiva)', async () => {
    const html = await question('pi5');

    expect(html.match(/type="radio" name="respuesta-pi5"/g)).toHaveLength(3);
    expect(html).toMatch(/<button[^>]*data-quiz-check[^>]*hidden/);
    expect(html).toContain('data-answer="1"');
    expect(html).toContain('<details data-quiz-explanation');
  });

  it('una respuesta correcta que no está entre las opciones rompe el build', async () => {
    await expect(question('mal', 3)).rejects.toThrow('sus opciones van de 0 a 2');
  });

  it('el cuestionario exige entre 3 y 5 preguntas', async () => {
    const questions = async (n: number) =>
      (await Promise.all(Array.from({ length: n }, (_, i) => question(`p${i}`)))).join('');

    await expect(
      container.renderToString(Quiz, { slots: { default: await questions(2) } }),
    ).rejects.toThrow('tiene 2 preguntas; REQ-7.1 pide entre 3 y 5');
    await expect(
      container.renderToString(Quiz, { slots: { default: await questions(6) } }),
    ).rejects.toThrow('tiene 6 preguntas');

    const ok = await container.renderToString(Quiz, { slots: { default: await questions(3) } });
    expect(ok).toContain('aria-label="Autoevaluación"');
  });
});
