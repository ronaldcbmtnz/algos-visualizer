import { describe, expect, it } from 'vitest';
import { DEFAULT_MAX_STEPS } from '@/core/steps';
import { createRandom, randomInt, type Random } from '@/lib/random';
import {
  buildHuffman,
  codesOf,
  countComparisons,
  countSymbols,
  decode,
  encode,
  entropyBits,
  fixedBits,
  generateSteps,
  huffman,
  type CodeNode,
  type SymbolCount,
} from './algorithm';
import { MAX_LENGTH, MAX_SYMBOLS, huffmanInput } from './input';
import { fanoSplit, generateNaiveSteps, shannonFano } from './naive';
import { pseudocode } from './pseudocode';

/** El ejemplo de la página. */
const EXAMPLE = 'ferrocarril';

/** Texto al azar sobre un alfabeto de `k` letras (con espacio a veces), de 1 a 40 caracteres. */
function randomText(random: Random): string {
  const alphabet = 'abcdefghi '.slice(0, randomInt(random, 1, 10));
  const length = randomInt(random, 1, 40);
  return Array.from({ length }, () => alphabet[randomInt(random, 0, alphabet.length - 1)]).join('');
}

/** 100 textos al azar con semilla fija (constitución), más los casos borde. */
const random = createRandom(2026);
const RANDOM_TEXTS = Array.from({ length: 100 }, () => randomText(random));
const EDGE_CASES = [
  EXAMPLE,
  'a', // un solo símbolo, una vez
  'aaaa', // un solo símbolo, varias veces
  'ab', // dos símbolos
  'abracadabra',
  'año añejo', // letras fuera de ASCII y espacio
  'abcdefghij', // todos con frecuencia 1
  'abbcccddddd', // frecuencias distintas
  'abccdddeeeeeffffffff', // frecuencias de Fibonacci: el árbol más profundo
];
const ALL_TEXTS = [...EDGE_CASES, ...RANDOM_TEXTS];

/**
 * Oráculo: el mínimo de Σ f·ℓ entre todos los códigos de prefijo, por búsqueda exhaustiva de las
 * longitudes ℓ que cumplen la desigualdad de Kraft (Σ 2^−ℓ ≤ 1), que caracteriza exactamente a
 * los códigos de prefijo. Con las frecuencias de mayor a menor, basta probar longitudes que no
 * decrecen.
 */
function optimalBits(counts: readonly number[]): number {
  const f = [...counts].sort((a, b) => b - a);
  const n = f.length;
  if (n === 1) return f[0]!; // un solo símbolo: 1 bit por letra
  let best = Infinity;
  const search = (i: number, minLength: number, kraft: number, cost: number) => {
    if (cost >= best) return;
    if (i === n) {
      best = cost;
      return;
    }
    for (let length = minLength; length <= n - 1; length++) {
      const next = kraft + 2 ** -length;
      // Los que faltan necesitan al menos 2^−(n−1) cada uno.
      if (next + (n - i - 1) * 2 ** -(n - 1) > 1 + 1e-12) continue;
      search(i + 1, length, next, cost + f[i]! * length);
    }
  };
  search(0, 1, 0, 0);
  return best;
}

/** Si ningún código es prefijo de otro. */
function isPrefixFree(codes: readonly string[]): boolean {
  return codes.every((a, i) => codes.every((b, j) => i === j || !b.startsWith(a)));
}

const lines = new Set(pseudocode.map((line) => line.id));
const counts = (symbols: readonly SymbolCount[]) => symbols.map(({ count }) => count);

describe('countSymbols', () => {
  it('cuenta en orden de primera aparición, por puntos de código', () => {
    expect(countSymbols(EXAMPLE)).toEqual([
      { symbol: 'f', count: 1 },
      { symbol: 'e', count: 1 },
      { symbol: 'r', count: 4 },
      { symbol: 'o', count: 1 },
      { symbol: 'c', count: 1 },
      { symbol: 'a', count: 1 },
      { symbol: 'i', count: 1 },
      { symbol: 'l', count: 1 },
    ]);
    expect(countSymbols('año ñ').map(({ symbol }) => symbol)).toEqual(['a', 'ñ', 'o', ' ']);
  });

  it('rechaza el texto vacío', () => {
    expect(() => countSymbols('')).toThrow(RangeError);
  });
});

describe('huffman', () => {
  it('el ejemplo de la página: los códigos exactos y 31 bits', () => {
    const { codes, totalBits } = huffman(EXAMPLE);
    expect(Object.fromEntries(codes)).toEqual({
      o: '000',
      c: '001',
      a: '010',
      i: '011',
      l: '100',
      f: '1010',
      e: '1011',
      r: '11',
    });
    expect(totalBits).toBe(31);
  });

  it('es óptimo: coincide con el oráculo de Kraft en 100 textos al azar y en los casos borde', () => {
    for (const text of ALL_TEXTS) {
      const { symbols, totalBits } = huffman(text);
      expect(totalBits).toBe(optimalBits(counts(symbols)));
    }
  });

  it('da un código de prefijo y, con dos o más símbolos, un árbol lleno (Kraft con igualdad)', () => {
    for (const text of ALL_TEXTS) {
      const { codes } = huffman(text);
      const list = [...codes.values()];
      expect(isPrefixFree(list)).toBe(true);
      if (list.length >= 2) {
        expect(list.reduce((sum, code) => sum + 2 ** -code.length, 0)).toBeCloseTo(1, 12);
      }
    }
  });

  it('codificar y decodificar devuelve el texto', () => {
    for (const text of ALL_TEXTS) {
      const { codes, nodes, root } = huffman(text);
      expect(decode(encode(text, codes), nodes, root)).toBe(text);
    }
  });

  it('queda entre la entropía y la entropía más un bit por letra (Shannon), con dos o más símbolos', () => {
    for (const text of ALL_TEXTS) {
      const { symbols, totalBits } = huffman(text);
      const h = entropyBits(symbols);
      const letters = [...text].length;
      expect(totalBits).toBeGreaterThanOrEqual(h - 1e-9);
      expect(totalBits).toBeLessThanOrEqual(fixedBits(symbols));
      if (symbols.length >= 2) {
        expect(totalBits).toBeLessThan(h + letters);
      } else {
        // Caso degenerado: H = 0, pero hace falta 1 bit por letra (el código «0»): justo H + 1.
        expect(totalBits).toBe(h + letters);
      }
    }
  });

  it('con un solo símbolo, el código es «0» y cuesta un bit por letra', () => {
    expect(huffman('aaaa')).toMatchObject({ totalBits: 4, codes: new Map([['a', '0']]) });
  });
});

describe('la cola de prioridad', () => {
  it('como mucho 2n + 5(n − 1)⌊log₂ n⌋ comparaciones (la cota de la página)', () => {
    const r = createRandom(5);
    for (const n of [2, 3, 5, 10, 50, 300, 2000]) {
      for (let trial = 0; trial < 5; trial++) {
        const weights = Array.from({ length: n }, () => randomInt(r, 1, 100));
        expect(countComparisons(weights)).toBeLessThanOrEqual(
          2 * n + 5 * (n - 1) * Math.floor(Math.log2(n)),
        );
      }
    }
  });

  it('cota inferior: con pesos 2¹…2ⁿ el árbol revela el orden de los pesos (n!/2 salidas)', () => {
    const r = createRandom(6);
    for (const n of [3, 6, 12]) {
      const exponents = Array.from({ length: n }, (_, i) => i + 1);
      for (let i = n - 1; i > 0; i--) {
        const j = randomInt(r, 0, i);
        [exponents[i], exponents[j]] = [exponents[j]!, exponents[i]!];
      }
      const symbols = exponents.map((e, i) => ({ symbol: String(i), count: 2 ** e }));
      const { nodes, root } = buildHuffman(symbols);
      const depth = new Map(
        [...codesOf(nodes, root)].map(([leaf, code]) => [nodes[leaf]!.symbol!, code.length]),
      );
      // El de rango k (k = 1 el menor) está a profundidad n − k + 1; los dos menores, a n − 1.
      const ranked = [...symbols].sort((a, b) => a.count - b.count);
      ranked.forEach(({ symbol }, k) => {
        expect(depth.get(symbol)).toBe(k === 0 ? n - 1 : n - k);
      });
    }
  });
});

describe('Shannon-Fano', () => {
  it('parte por el primer corte más equilibrado', () => {
    const group = [4, 1, 1, 1, 1, 1, 1, 1].map((count, i) => ({ symbol: String(i), count }));
    expect(fanoSplit(group)).toBe(2); // 5 | 6, antes que 6 | 5
  });

  it('da un código de prefijo y nunca usa menos bits que Huffman', () => {
    for (const text of ALL_TEXTS) {
      const fano = shannonFano(text);
      expect(isPrefixFree([...fano.codes.values()])).toBe(true);
      expect(fano.totalBits).toBeGreaterThanOrEqual(huffman(text).totalBits);
    }
  });

  it('no siempre es óptimo: con «ferrocarril» gasta 32 bits y Huffman, 31', () => {
    expect(shannonFano(EXAMPLE).totalBits).toBe(32);
  });
});

describe('generateSteps', () => {
  it('el último paso coincide con la implementación: árbol, códigos y bits', () => {
    for (const text of ALL_TEXTS) {
      const steps = generateSteps({ text });
      const last = steps.at(-1)!;
      const result = huffman(text);
      expect(last.counters!['bits']).toBe(result.totalBits);
      expect(last.counters!['comparaciones']).toBe(result.comparisons);
      expect(last.state.nodes).toEqual(result.nodes);
      expect(last.state.table.map(({ code }) => code)).toEqual(
        result.symbols.map(({ symbol }) => result.codes.get(symbol)),
      );
    }
  });

  it('invariantes de la construcción: cola ordenada, pesos que suman el total y fusiones de los dos mínimos', () => {
    for (const text of ALL_TEXTS) {
      const total = [...text].length;
      const steps = generateSteps({ text }).filter((step) => step.state.stage === 'build');
      const weight = (nodes: readonly CodeNode[], v: number) => nodes[v]!.weight;
      let previousRoots = steps[0]!.state.roots.length;
      for (const step of steps) {
        const { nodes, roots, picked } = step.state;
        // Los árboles de la cola suman siempre el total de letras.
        expect(roots.reduce((sum, v) => sum + weight(nodes, v), 0)).toBe(total);
        // La cola se dibuja en orden de salida: (frecuencia, antigüedad).
        for (let k = 1; k < roots.length; k++) {
          const [a, b] = [roots[k - 1]!, roots[k]!];
          expect(
            weight(nodes, a) < weight(nodes, b) || (weight(nodes, a) === weight(nodes, b) && a < b),
          ).toBe(true);
        }
        // Cada nodo interno pesa la suma de sus hijos.
        for (const node of nodes) {
          if (node.left !== null)
            expect(node.weight).toBe(weight(nodes, node.left) + weight(nodes, node.right!));
        }
        // Se sacan los dos primeros de la cola.
        if (picked.length > 0) expect(picked).toEqual(roots.slice(0, 2));
        // Cada fusión deja un árbol menos.
        expect(roots.length).toBeLessThanOrEqual(previousRoots);
        previousRoots = roots.length;
      }
    }
  });

  it('dos fases en orden, y cada paso cita una línea que existe en el pseudocódigo', () => {
    for (const text of ALL_TEXTS) {
      const steps = generateSteps({ text });
      expect([...new Set(steps.map((step) => step.phase))]).toEqual([
        'construcción del árbol',
        'códigos',
      ]);
      for (const step of steps) expect(lines.has(step.line!)).toBe(true);
    }
  });

  it('3n + 2 pasos con n símbolos: la entrada máxima no se acerca al tope (RNF-2)', () => {
    for (const text of ALL_TEXTS) {
      const n = countSymbols(text).length;
      expect(generateSteps({ text })).toHaveLength(3 * n + 2);
    }
    expect(3 * 10 + 2).toBeLessThan(DEFAULT_MAX_STEPS);
  });

  it('el ejemplo de la página: el empate se explica una vez y el final compara con ASCII', () => {
    const steps = generateSteps({ text: EXAMPLE });
    const narrations = steps.map((step) => step.narration);
    expect(narrations.filter((n) => n.includes('sale primero el más antiguo'))).toHaveLength(1);
    expect(steps.at(-1)!.narration).toBe(
      'Terminado: «ferrocarril» ocupa 31 bits con este código. Con 8 bits por letra (ASCII) ' +
        'serían 88, y con un código fijo de 3 bits, 33.',
    );
  });

  it('con un solo símbolo la narración explica el código «0»', () => {
    const steps = generateSteps({ text: 'aaaa' });
    expect(steps.some((s) => s.narration.includes('su código es 0'))).toBe(true);
    expect(steps.at(-1)!.counters!['bits']).toBe(4);
  });
});

describe('generateNaiveSteps (Shannon-Fano)', () => {
  it('termina con los bits de Shannon-Fano y compara con Huffman', () => {
    for (const text of ALL_TEXTS) {
      const last = generateNaiveSteps({ text }).at(-1)!;
      expect(last.counters!['bits']).toBe(shannonFano(text).totalBits);
    }
    expect(generateNaiveSteps({ text: EXAMPLE }).at(-1)!.narration).toContain(
      'Huffman usa 31: partir de arriba abajo no garantiza el óptimo.',
    );
  });

  it('cada reparto parte un grupo pendiente, y al final no queda ninguno', () => {
    for (const text of ALL_TEXTS) {
      const steps = generateNaiveSteps({ text }).filter((s) => s.state.stage === 'build');
      for (const step of steps) {
        for (const v of step.state.picked) {
          expect(step.state.nodes[v]!.symbol).toBeNull();
        }
      }
      expect(steps.at(-1)!.state.pending).toEqual([]);
    }
  });
});

describe('huffmanInput', () => {
  const parse = (text: string) => huffmanInput.parse({ text });
  const errorOf = (text: string) => {
    const result = parse(text);
    if (result.ok) throw new Error('se esperaba un error');
    return result;
  };

  it('acepta letras, dígitos, espacios y signos, y quita los espacios de los extremos', () => {
    // ¡, a, ñ, o, espacio, 2, 0, 6 y !: 9 símbolos distintos.
    expect(parse('  ¡año 2026!  ')).toEqual({ ok: true, value: { text: '¡año 2026!' } });
  });

  it('rechaza el texto vacío, varias líneas, más de 40 caracteres o más de 10 símbolos', () => {
    expect(errorOf('   ')).toEqual({ ok: false, field: 'text', error: 'Escribe un texto.' });
    expect(errorOf('a\tb').error).toBe('Usa una sola línea, sin tabuladores.');
    expect(errorOf('a'.repeat(MAX_LENGTH + 1)).error).toBe(
      'Como máximo 40 caracteres; escribiste 41.',
    );
    expect(errorOf('abcdefghijk').error).toBe(
      'Como máximo 10 símbolos distintos; tu texto tiene 11.',
    );
    expect(parse('a'.repeat(MAX_LENGTH)).ok).toBe(true);
    expect(parse('abcdefghij').ok).toBe(true);
  });

  it('format y parse son inversos', () => {
    for (const input of [huffmanInput.initial, huffmanInput.worstCase!(), huffmanInput.random(4)]) {
      expect(huffmanInput.parse(huffmanInput.format(input))).toEqual({ ok: true, value: input });
    }
  });

  it('el ejemplo aleatorio es el mismo con la misma semilla, válido y con varios símbolos', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const input = huffmanInput.random(seed);
      expect(huffmanInput.random(seed)).toEqual(input);
      expect(huffmanInput.parse(huffmanInput.format(input)).ok).toBe(true);
      expect(countSymbols(input.text).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('el ejemplo inicial es el de la página, y el peor caso da el árbol más profundo (n − 1)', () => {
    expect(huffmanInput.initial).toEqual({ text: EXAMPLE });
    const { text } = huffmanInput.worstCase!();
    const { symbols, codes } = huffman(text);
    expect(symbols.map(({ count }) => count)).toEqual([1, 1, 2, 3, 5, 8, 13]);
    expect(Math.max(...[...codes.values()].map((code) => code.length))).toBe(symbols.length - 1);
    expect(huffmanInput.parse({ text }).ok).toBe(true);
    expect(symbols.length).toBeLessThanOrEqual(MAX_SYMBOLS);
  });
});

describe('lo que afirma la página', () => {
  it('cuestionario: con «aaabbc», a = 0, c = 10, b = 11 y 9 bits', () => {
    const { codes, totalBits } = huffman('aaabbc');
    expect(Object.fromEntries(codes)).toEqual({ a: '0', c: '10', b: '11' });
    expect(totalBits).toBe(9);
  });

  it('los nodos nuevos salen en orden creciente de frecuencia (por eso bastan dos colas)', () => {
    const r = createRandom(12);
    for (let trial = 0; trial < 50; trial++) {
      const n = randomInt(r, 2, 60);
      const symbols = Array.from({ length: n }, (_, i) => ({
        symbol: String(i),
        count: randomInt(r, 1, 30),
      }));
      const merged = buildHuffman(symbols)
        .nodes.slice(n)
        .map((node) => node.weight);
      for (let k = 1; k < merged.length; k++) {
        expect(merged[k]).toBeGreaterThanOrEqual(merged[k - 1]!);
      }
    }
  });

  it('con frecuencias iguales y n potencia de 2, da el código fijo', () => {
    for (const text of ['abcd', 'abcdefgh']) {
      const lengths = [...huffman(text).codes.values()].map((code) => code.length);
      expect(new Set(lengths)).toEqual(new Set([Math.log2(text.length)]));
    }
  });

  it('«ferrocarril»: entropía ≈ 30,1 bits, y 44 comparaciones frente a la cota de 121', () => {
    expect(entropyBits(countSymbols(EXAMPLE))).toBeCloseTo(30.05, 1);
    expect(huffman(EXAMPLE).comparisons).toBe(44);
    expect(2 * 8 + 5 * 7 * Math.floor(Math.log2(8))).toBe(121);
  });
});
