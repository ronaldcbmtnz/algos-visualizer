import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { builtinEnvironments } from 'vitest/runtime';
import Question from './Question.astro';
import { checkQuestion, setupQuestion, setupQuizzes } from './quiz';

// El .astro se renderiza en Node (con jsdom como entorno del archivo, Vite lo compilaría para el
// navegador); después se activa jsdom para probar el script sobre ese HTML real.
let questionHtml = '';
let teardown: () => unknown;

beforeAll(async () => {
  const container = await AstroContainer.create();
  questionHtml = await container.renderToString(Question, {
    props: { id: 'pi5', options: ['0', '1', '2'], answer: 2 },
    slots: { default: '<p>¿Cuánto vale π[5]?</p>', explanation: '<p>Porque el borde es ab.</p>' },
  });
  const environment = await builtinEnvironments.jsdom.setup(globalThis, {});
  teardown = () => environment.teardown(globalThis);
});

afterAll(async () => {
  await teardown();
});

/** Pone en la página la pregunta, cuya respuesta correcta es la opción 2. */
function mountQuestion(): HTMLElement {
  document.body.innerHTML = questionHtml;
  return document.querySelector<HTMLElement>('[data-quiz-question]')!;
}

const feedback = (root: HTMLElement) => root.querySelector('[data-quiz-feedback]')!.textContent;
const explanation = (root: HTMLElement) =>
  root.querySelector<HTMLDetailsElement>('[data-quiz-explanation]')!;
const choose = (root: HTMLElement, index: number) => {
  root.querySelectorAll<HTMLInputElement>('input[type="radio"]')[index]!.checked = true;
};
const check = (root: HTMLElement) =>
  root.querySelector<HTMLButtonElement>('[data-quiz-check]')!.click();

describe('cuestionario con JavaScript', () => {
  let root: HTMLElement;

  beforeEach(() => {
    root = mountQuestion();
    setupQuestion(root);
  });

  it('muestra «Comprobar» y guarda la explicación hasta que se responda', () => {
    expect(root.querySelector<HTMLButtonElement>('[data-quiz-check]')!.hidden).toBe(false);
    expect(explanation(root).hidden).toBe(true);
  });

  it('sin respuesta la pide y no revela la solución (REQ-7.2)', () => {
    check(root);

    expect(feedback(root)).toBe('Elige una respuesta antes de comprobar.');
    expect(explanation(root).hidden).toBe(true);
    expect(root.textContent).not.toContain('✓');
  });

  it('con una respuesta incorrecta lo dice, la marca con ✕ y muestra la explicación (REQ-7.2)', () => {
    choose(root, 0);
    check(root);

    expect(feedback(root)).toContain('✕ No es correcta');
    expect(root.querySelectorAll('[data-quiz-mark]')[0]!.textContent).toBe('✕ incorrecta');
    expect(explanation(root).hidden).toBe(false);
    expect(explanation(root).open).toBe(true);
  });

  it('al corregir la respuesta y volver a comprobar, marca la nueva y borra la anterior', () => {
    choose(root, 0);
    check(root);
    choose(root, 2);
    check(root);

    expect(feedback(root)).toBe('✓ Correcto.');
    const marks = [...root.querySelectorAll('[data-quiz-mark]')].map((m) => m.textContent);
    expect(marks).toEqual(['', '', '✓ correcta']);
  });

  it('prepararla dos veces no duplica el corrector', () => {
    setupQuizzes(document);
    choose(root, 2);
    expect(checkQuestion(root)).toBe('correct');
    expect(feedback(root)).toBe('✓ Correcto.');
  });
});

describe('cuestionario sin JavaScript', () => {
  it('«Comprobar» está oculto y la explicación queda en un desplegable cerrado', () => {
    const root = mountQuestion();

    expect(root.querySelector<HTMLButtonElement>('[data-quiz-check]')!.hidden).toBe(true);
    expect(explanation(root).hidden).toBe(false);
    expect(explanation(root).open).toBe(false);
  });
});
