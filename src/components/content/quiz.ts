/**
 * Corrector de las preguntas de autoevaluación (REQ-7.2). Mejora el HTML de `Question.astro`: sin
 * JavaScript se ven las preguntas y la explicación queda en un desplegable; con él aparece
 * «Comprobar» y la explicación se guarda hasta que el estudiante responde.
 */

/** Resultado de comprobar una pregunta. */
export type QuizResult = 'missing' | 'correct' | 'incorrect';

const MESSAGES: Record<QuizResult, string> = {
  missing: 'Elige una respuesta antes de comprobar.',
  correct: '✓ Correcto.',
  incorrect: '✕ No es correcta. Lee la explicación y vuelve a intentarlo.',
};

/**
 * Comprueba la respuesta elegida. Sin respuesta, la pide sin revelar nada; con ella, marca la
 * opción con ✓ o ✕ y muestra la explicación.
 */
export function checkQuestion(root: HTMLElement): QuizResult {
  const chosen = root.querySelector<HTMLInputElement>('input[type="radio"]:checked');
  for (const mark of root.querySelectorAll('[data-quiz-mark]')) mark.textContent = '';

  let result: QuizResult = 'missing';
  if (chosen !== null) {
    result = chosen.value === root.dataset['answer'] ? 'correct' : 'incorrect';
    const mark = chosen.closest('[data-quiz-option]')?.querySelector('[data-quiz-mark]');
    if (mark) mark.textContent = result === 'correct' ? '✓ correcta' : '✕ incorrecta';

    const explanation = root.querySelector<HTMLDetailsElement>('[data-quiz-explanation]');
    if (explanation) {
      explanation.hidden = false;
      explanation.open = true;
    }
  }

  const feedback = root.querySelector('[data-quiz-feedback]');
  if (feedback) feedback.textContent = MESSAGES[result];
  return result;
}

/** Prepara una pregunta: muestra «Comprobar» y guarda la explicación hasta que se responda. */
export function setupQuestion(root: HTMLElement): void {
  const button = root.querySelector<HTMLButtonElement>('[data-quiz-check]');
  if (button === null || root.dataset['quizReady'] === 'true') return;
  root.dataset['quizReady'] = 'true';

  const explanation = root.querySelector<HTMLDetailsElement>('[data-quiz-explanation]');
  if (explanation) {
    explanation.open = false;
    explanation.hidden = true;
  }
  button.hidden = false;
  button.addEventListener('click', () => checkQuestion(root));
}

/** Prepara todas las preguntas de la página. */
export function setupQuizzes(scope: ParentNode = document): void {
  for (const root of scope.querySelectorAll<HTMLElement>('[data-quiz-question]')) {
    setupQuestion(root);
  }
}
