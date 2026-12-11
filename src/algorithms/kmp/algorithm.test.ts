import { describe, expect, it } from 'vitest';
import { DEFAULT_MAX_STEPS } from '@/core/steps';
import { createRandom, randomInt, type Random } from '@/lib/random';
import { generateSteps, kmpSearch, prefixFunction, type KmpInput } from './algorithm';
import { MAX_PATTERN, MAX_TEXT, kmpInput } from './input';
import { generateNaiveSteps, naiveSearch } from './naive';
import { pseudocode } from './pseudocode';

/** Palabra al azar sobre un alfabeto pequeño, para que haya coincidencias parciales. */
function word(random: Random, length: number, alphabet = 'ab'): string {
  return Array.from({ length }, () => alphabet[randomInt(random, 0, alphabet.length - 1)]).join('');
}

/** 100 entradas aleatorias con semilla fija, dentro de los límites (constitución). */
const random = createRandom(2026);
const RANDOM_INPUTS: KmpInput[] = Array.from({ length: 100 }, (_, index) => ({
  text: word(random, randomInt(random, 1, MAX_TEXT), index % 3 === 0 ? 'abc' : 'ab'),
  pattern: word(random, randomInt(random, 1, MAX_PATTERN), index % 3 === 0 ? 'abc' : 'ab'),
}));
const EDGE_CASES: KmpInput[] = [
  { text: 'a', pattern: 'a' },
  { text: 'a', pattern: 'b' },
  { text: 'ab', pattern: 'abc' }, // patrón más largo que el texto
  { text: 'aaaaaa', pattern: 'aa' }, // apariciones solapadas en cada posición
  { text: 'a'.repeat(MAX_TEXT), pattern: 'aaaab' }, // peor caso
  { text: 'abababacababa', pattern: 'ababa' }, // ejemplo inicial
  { text: 'xyz', pattern: 'xyz' }, // el texto entero
  { text: 'añoñoño', pattern: 'ño' }, // letras fuera de ASCII
];
const ALL_INPUTS = [...EDGE_CASES, ...RANDOM_INPUTS];

/** Oráculo de π por fuerza bruta: prueba todos los bordes propios de cada prefijo. */
function bruteForcePi(pattern: string): number[] {
  return [...pattern].map((_, i) => {
    const prefix = pattern.slice(0, i + 1);
    for (let length = i; length > 0; length--) {
      if (prefix.endsWith(prefix.slice(0, length))) return length;
    }
    return 0;
  });
}

/** Oráculo de las apariciones: todas las posiciones donde el texto contiene el patrón. */
function bruteForceMatches(text: string, pattern: string): number[] {
  const matches: number[] = [];
  for (let s = 0; s + pattern.length <= text.length; s++) {
    if (text.slice(s, s + pattern.length) === pattern) matches.push(s);
  }
  return matches;
}

describe('prefixFunction', () => {
  it('coincide con el oráculo de fuerza bruta', () => {
    for (const { pattern } of ALL_INPUTS)
      expect(prefixFunction(pattern).pi).toEqual(bruteForcePi(pattern));
  });

  it('casos conocidos', () => {
    expect(prefixFunction('ababa').pi).toEqual([0, 0, 1, 2, 3]);
    expect(prefixFunction('aabaaab').pi).toEqual([0, 1, 0, 1, 2, 2, 3]);
    expect(prefixFunction('ababaca').pi).toEqual([0, 0, 1, 2, 3, 0, 1]); // CLRS, fig. 32.10
  });

  it('hace como mucho 2m − 2 comparaciones', () => {
    for (const { pattern } of ALL_INPUTS) {
      expect(prefixFunction(pattern).comparisons).toBeLessThanOrEqual(
        Math.max(0, 2 * pattern.length - 2),
      );
    }
  });
});

describe('kmpSearch', () => {
  it('coincide con el oráculo en 100 entradas aleatorias y en los casos borde', () => {
    for (const { text, pattern } of ALL_INPUTS) {
      expect(kmpSearch(text, pattern).matches).toEqual(bruteForceMatches(text, pattern));
    }
  });

  it('la búsqueda hace como mucho 2n comparaciones (análisis amortizado)', () => {
    for (const { text, pattern } of ALL_INPUTS) {
      expect(kmpSearch(text, pattern).searchComparisons).toBeLessThanOrEqual(2 * text.length);
    }
  });

  it('en el peor caso se acerca a la cota: aⁿ con aaaab', () => {
    const n = 1000;
    const { searchComparisons } = kmpSearch('a'.repeat(n), 'aaaab');
    expect(searchComparisons).toBeGreaterThan(1.9 * n);
    expect(searchComparisons).toBeLessThanOrEqual(2 * n);
  });

  it('rechaza el patrón vacío', () => {
    expect(() => kmpSearch('abc', '')).toThrow(RangeError);
  });
});

describe('naiveSearch', () => {
  it('encuentra lo mismo que KMP y, en el peor caso, hace (n − m + 1)·m comparaciones', () => {
    for (const { text, pattern } of ALL_INPUTS) {
      expect(naiveSearch(text, pattern).matches).toEqual(bruteForceMatches(text, pattern));
    }
    const { comparisons } = naiveSearch('a'.repeat(24), 'aaaab');
    expect(comparisons).toBe((24 - 5 + 1) * 5);
  });
});

describe('generateSteps', () => {
  it('el último paso coincide con la implementación', () => {
    for (const { text, pattern } of ALL_INPUTS) {
      const reference = kmpSearch(text, pattern);
      const last = generateSteps({ text, pattern }).at(-1)!;
      expect(last.state.stage).toBe('done');
      expect(last.state.matches).toEqual(reference.matches);
      expect(last.state.pi).toEqual(reference.pi);
      expect(last.counters?.['comparaciones']).toBe(
        reference.piComparisons + reference.searchComparisons,
      );
      expect(last.counters?.['apariciones']).toBe(reference.matches.length);
    }
  });

  it('invariantes en cada paso: bordes en la fase π y prefijo coincidente en la búsqueda', () => {
    for (const { text, pattern } of ALL_INPUTS) {
      const finalPi = prefixFunction(pattern).pi;
      for (const step of generateSteps({ text, pattern })) {
        const { stage, i, q, pi } = step.state;
        // Lo calculado de π siempre es correcto.
        pi?.forEach((value, index) => {
          if (value !== null) expect(value).toBe(finalPi[index]);
        });
        if (stage === 'pi') {
          // P[0..k − 1] es un borde propio de P[0..i − 1].
          expect(q).toBeLessThan(Math.max(i, 1));
          expect(pattern.slice(0, i).endsWith(pattern.slice(0, q))).toBe(true);
        }
        if (stage === 'search') {
          // P[0..q − 1] = T[i − q..i − 1]: las letras alineadas ya coinciden.
          expect(text.slice(0, i).endsWith(pattern.slice(0, q))).toBe(true);
          expect(q).toBeLessThanOrEqual(pattern.length);
          if (step.state.comparing) {
            // Al comparar T[i] con P[q], todo prefijo más largo que también acaba en i − 1 ya
            // quedó descartado: no se puede alargar con T[i]. Así no se pierde ninguna aparición.
            for (let longer = q + 1; longer < pattern.length && longer <= i; longer++) {
              if (text.slice(0, i).endsWith(pattern.slice(0, longer))) {
                expect([...pattern][longer]).not.toBe([...text][i]);
              }
            }
          }
        }
      }
    }
  });

  it('i nunca retrocede en el texto durante la búsqueda', () => {
    for (const input of ALL_INPUTS) {
      const search = generateSteps(input).filter((s) => s.state.stage !== 'pi');
      search.slice(1).forEach((step, index) => {
        expect(step.state.i).toBeGreaterThanOrEqual(search[index]!.state.i);
      });
    }
  });

  it('las apariciones y los contadores solo crecen', () => {
    for (const input of ALL_INPUTS) {
      const steps = generateSteps(input);
      steps.slice(1).forEach((step, index) => {
        const previous = steps[index]!;
        expect(step.counters!['comparaciones']).toBeGreaterThanOrEqual(
          previous.counters!['comparaciones']!,
        );
        expect(step.state.matches.slice(0, previous.state.matches.length)).toEqual(
          previous.state.matches,
        );
      });
    }
  });

  it('dos fases, en orden, y cada paso cita una línea que existe en el pseudocódigo', () => {
    const ids = new Set(pseudocode.map((line) => line.id));
    for (const input of ALL_INPUTS) {
      const steps = generateSteps(input);
      const phases = steps.map((s) => s.phase);
      const firstSearch = phases.indexOf('búsqueda');
      expect(phases.slice(0, firstSearch).every((p) => p === 'tabla π')).toBe(true);
      expect(phases.slice(firstSearch).every((p) => p === 'búsqueda')).toBe(true);
      for (const step of steps) expect(ids.has(step.line!)).toBe(true);
    }
  });

  it('el peor caso y la entrada máxima no superan el tope de pasos (RNF-2)', () => {
    const inputs = [
      kmpInput.worstCase!(),
      ...Array.from({ length: 50 }, (_, seed) => {
        const r = createRandom(seed);
        return { text: word(r, MAX_TEXT), pattern: word(r, MAX_PATTERN) };
      }),
    ];
    for (const input of inputs) {
      expect(generateSteps(input).length).toBeLessThanOrEqual(DEFAULT_MAX_STEPS);
      expect(generateNaiveSteps(input).length).toBeLessThanOrEqual(DEFAULT_MAX_STEPS);
    }
  });

  it('el ejemplo inicial: apariciones en 0, 2 y 8', () => {
    const last = generateSteps(kmpInput.initial).at(-1)!;
    expect(last.state.matches).toEqual([0, 2, 8]);
    expect(last.narration).toContain('3 apariciones (posiciones 0, 2 y 8)');
  });

  it('la búsqueda ingenua termina con las mismas apariciones', () => {
    for (const { text, pattern } of ALL_INPUTS) {
      const last = generateNaiveSteps({ text, pattern }).at(-1)!;
      expect(last.state.matches).toEqual(bruteForceMatches(text, pattern));
      expect(last.counters?.['comparaciones']).toBe(naiveSearch(text, pattern).comparisons);
    }
  });
});

describe('kmpInput', () => {
  it('acepta letras y dígitos, también con tilde o ñ, y quita los espacios de los extremos', () => {
    expect(kmpInput.parse({ text: ' añoño ', pattern: 'ño' })).toEqual({
      ok: true,
      value: { text: 'añoño', pattern: 'ño' },
    });
  });

  it.each([
    [{ text: '', pattern: 'a' }, 'text', 'Escribe el texto'],
    [{ text: 'abc', pattern: '  ' }, 'pattern', 'Escribe el patrón'],
    [{ text: 'ab ab', pattern: 'a' }, 'text', 'sin espacios'],
    [{ text: 'ab-ab', pattern: 'a' }, 'text', '«-»'],
    [{ text: 'a'.repeat(MAX_TEXT + 1), pattern: 'a' }, 'text', `Como máximo ${MAX_TEXT}`],
    [
      { text: 'abc', pattern: 'a'.repeat(MAX_PATTERN + 1) },
      'pattern',
      `Como máximo ${MAX_PATTERN}`,
    ],
  ])('rechaza %o explicando el motivo junto al campo (REQ-3.3, REQ-3.4)', (raw, field, message) => {
    const result = kmpInput.parse(raw);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.field).toBe(field);
      expect(result.error).toContain(message);
    }
  });

  it('format y parse son inversos', () => {
    for (const input of ALL_INPUTS) {
      expect(kmpInput.parse(kmpInput.format(input))).toEqual({ ok: true, value: input });
    }
  });

  it('el ejemplo aleatorio es el mismo con la misma semilla y respeta los límites', () => {
    expect(kmpInput.random(7)).toEqual(kmpInput.random(7));
    for (let seed = 0; seed < 50; seed++) {
      expect(kmpInput.parse(kmpInput.format(kmpInput.random(seed))).ok).toBe(true);
    }
  });

  it('el ejemplo inicial y el peor caso son entradas válidas', () => {
    expect(kmpInput.parse(kmpInput.format(kmpInput.initial)).ok).toBe(true);
    expect(kmpInput.parse(kmpInput.format(kmpInput.worstCase!())).ok).toBe(true);
  });
});
