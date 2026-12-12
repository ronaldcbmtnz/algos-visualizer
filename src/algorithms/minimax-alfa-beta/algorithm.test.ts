import { describe, expect, it } from 'vitest';
import { DEFAULT_MAX_STEPS, type Step } from '@/core/steps';
import { createRandom, randomInt, type Random } from '@/lib/random';
import {
  alphaBeta,
  childrenOf,
  criticalLeaves,
  generateSteps,
  isLeaf,
  isMaxNode,
  levelOf,
  minimaxValue,
  orderOf,
  parentOf,
  reorder,
  shapeOf,
  type MinimaxInput,
  type MinimaxState,
  type TreeShape,
} from './algorithm';
import { MAX_BRANCHING, MAX_LEAVES, MIN_BRANCHING, allowedLeafCounts, minimaxInput } from './input';
import { generateNaiveSteps } from './naive';
import { pseudocode } from './pseudocode';

/** Formas [b, d] que admite la entrada con al menos un nivel: b^d hojas, como mucho 16. */
const SHAPES: readonly (readonly [number, number])[] = Array.from(
  { length: MAX_BRANCHING - MIN_BRANCHING + 1 },
  (_, k) => MIN_BRANCHING + k,
).flatMap((branching) =>
  allowedLeafCounts(branching)
    .filter((n) => n > 1)
    .map((n) => [branching, Math.round(Math.log(n) / Math.log(branching))] as const),
);

/** El ejemplo de la página: b = 2, d = 3, ya en el mejor orden. */
const EXAMPLE: MinimaxInput = { branching: 2, leaves: [5, 2, 8, 1, 4, 3, 9, 6] };

/** Hojas con valores al azar entre −20 y 20 (puede haber empates). */
function randomTree(random: Random): MinimaxInput {
  const [branching, depth] = SHAPES[randomInt(random, 0, SHAPES.length - 1)]!;
  const leaves = Array.from({ length: branching ** depth }, () => randomInt(random, -20, 20));
  return { branching, leaves };
}

/** Hojas con valores distintos (una permutación de 1…b^d, barajada). */
function distinctTree(random: Random, branching: number, depth: number): MinimaxInput {
  const leaves = Array.from({ length: branching ** depth }, (_, i) => i + 1);
  for (let i = leaves.length - 1; i > 0; i--) {
    const j = randomInt(random, 0, i);
    [leaves[i], leaves[j]] = [leaves[j]!, leaves[i]!];
  }
  return { branching, leaves };
}

/** 100 árboles aleatorios con semilla fija (constitución), más los casos borde. */
const random = createRandom(2026);
const RANDOM_INPUTS = Array.from({ length: 100 }, () => randomTree(random));
const EDGE_CASES: MinimaxInput[] = [
  EXAMPLE,
  { branching: 2, leaves: [7, 7] }, // un solo nivel, empate
  { branching: 4, leaves: [3, -1, 8, 0] }, // un solo nivel, b = 4
  { branching: 2, leaves: Array.from({ length: 16 }, () => 4) }, // todas iguales
  { branching: 3, leaves: [-5, -9, -1, -7, -2, -8, -3, -6, -4] }, // negativos
  { branching: 2, leaves: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] }, // creciente
  { branching: 4, leaves: Array.from({ length: 16 }, (_, i) => (i * 7) % 16) },
];
const ALL_INPUTS = [...EDGE_CASES, ...RANDOM_INPUTS];

/** Antepasados propios de un nodo, de su padre a la raíz. */
function ancestors(shape: TreeShape, v: number): number[] {
  const result: number[] = [];
  for (let u = parentOf(shape, v); u !== null; u = parentOf(shape, u)) result.push(u);
  return result;
}

const lines = new Set(pseudocode.map((line) => line.id));

describe('la forma del árbol', () => {
  it('deduce la profundidad y numera los nodos por niveles, como un montículo', () => {
    const shape = shapeOf(EXAMPLE);

    expect(shape).toEqual({ branching: 2, depth: 3, size: 15, firstLeaf: 7 });
    expect(childrenOf(shape, 0)).toEqual([1, 2]);
    expect(childrenOf(shape, 2)).toEqual([5, 6]);
    expect(parentOf(shape, 14)).toBe(6);
    expect(parentOf(shape, 0)).toBeNull();
    expect(levelOf(shape, 14)).toBe(3);
    expect([0, 1, 3].map((v) => isMaxNode(shape, v))).toEqual([true, false, true]);
    expect(isLeaf(shape, 6)).toBe(false);
    expect(isLeaf(shape, 7)).toBe(true);
  });

  it('rechaza b < 2 y un número de hojas que no es potencia de b', () => {
    expect(() => shapeOf({ branching: 1, leaves: [1, 2] })).toThrow(RangeError);
    expect(() => shapeOf({ branching: 2, leaves: [1, 2, 3] })).toThrow('potencia de 2');
    expect(() => shapeOf({ branching: 3, leaves: [] })).toThrow(RangeError);
  });
});

describe('alphaBeta', () => {
  it('da el mismo valor que minimax por fuerza bruta en 100 árboles aleatorios y los casos borde', () => {
    for (const input of ALL_INPUTS) {
      expect(alphaBeta(input).value).toBe(minimaxValue(input));
    }
  });

  it('propiedad fail-soft (Lema 1 de la página) con ventanas al azar: cota fuera, exacto dentro', () => {
    const r = createRandom(11);
    for (const input of ALL_INPUTS) {
      const exact = minimaxValue(input);
      for (let trial = 0; trial < 10; trial++) {
        const a = randomInt(r, -25, 24);
        const alpha = trial === 0 ? -Infinity : a;
        const beta = trial === 1 ? Infinity : randomInt(r, a + 1, 25);
        const x = alphaBeta(input, alpha, beta).value;
        if (x <= alpha) expect(exact).toBeLessThanOrEqual(x);
        else if (x >= beta) expect(exact).toBeGreaterThanOrEqual(x);
        else expect(exact).toBe(x);
      }
    }
  });

  it('los datos del cuestionario: con la hoja 4 en 7, el juego vale 7 y se miran 6 hojas', () => {
    expect(alphaBeta({ branching: 2, leaves: [5, 2, 8, 1, 7, 3, 9, 6] })).toEqual({
      value: 7,
      evaluated: [0, 1, 2, 4, 5, 6],
      cutoffs: 2,
    });
    expect(criticalLeaves(3, 4)).toBe(17);
  });

  it('nunca evalúa más hojas que minimax, ni la misma hoja dos veces', () => {
    for (const input of ALL_INPUTS) {
      const { evaluated } = alphaBeta(input);
      expect(evaluated.length).toBeLessThanOrEqual(input.leaves.length);
      expect(new Set(evaluated).size).toBe(evaluated.length);
    }
  });

  it('con el mejor orden evalúa b^⌈d/2⌉ + b^⌊d/2⌋ − 1 hojas, el mínimo de Knuth y Moore', () => {
    const r = createRandom(7);
    for (const [branching, depth] of SHAPES) {
      for (let trial = 0; trial < 10; trial++) {
        const best = reorder(distinctTree(r, branching, depth), 'best');
        expect(alphaBeta(best).evaluated.length).toBe(criticalLeaves(branching, depth));
      }
    }
  });

  it('ninguna ejecución baja de la cota de Knuth y Moore, ni siquiera con empates', () => {
    for (const input of ALL_INPUTS) {
      const { depth } = shapeOf(input);
      expect(alphaBeta(input).evaluated.length).toBeGreaterThanOrEqual(
        criticalLeaves(input.branching, depth),
      );
    }
  });

  it('con el peor orden y hojas distintas, hasta 3 niveles no poda nada: evalúa las b^d hojas', () => {
    const r = createRandom(8);
    for (const [branching, depth] of SHAPES.filter(([, d]) => d <= 3)) {
      for (let trial = 0; trial < 20; trial++) {
        const worst = reorder(distinctTree(r, branching, depth), 'worst');
        const result = alphaBeta(worst);
        expect(result.evaluated.length).toBe(branching ** depth);
        expect(result.cutoffs).toBe(0);
      }
    }
  });

  it('con 4 niveles, el peor orden aún puede dejar una poda profunda (α heredado de la raíz)', () => {
    // El peor orden de 1…16 no poda nada; este otro árbol, también en el peor orden, sí.
    const full = reorder(
      { branching: 2, leaves: Array.from({ length: 16 }, (_, i) => i + 1) },
      'worst',
    );
    expect(full.leaves).toEqual([6, 5, 8, 7, 2, 1, 4, 3, 14, 13, 16, 15, 10, 9, 12, 11]);
    expect(alphaBeta(full).evaluated).toHaveLength(16);

    const deep: MinimaxInput = {
      branching: 2,
      leaves: [14, 2, 9, 8, 10, 4, 13, 5, 16, 6, 12, 11, 3, 1, 15, 7],
    };
    expect(orderOf(deep)).toBe('worst');
    expect(alphaBeta(deep)).toMatchObject({ value: 7, cutoffs: 1 });
    expect(alphaBeta(deep).evaluated).toHaveLength(15);
  });

  it('el ejemplo de la página: valor 5, con 5 de 8 hojas y 2 podas (una en MAX y otra en MIN)', () => {
    expect(alphaBeta(EXAMPLE)).toEqual({ value: 5, evaluated: [0, 1, 2, 4, 5], cutoffs: 2 });
  });

  it('criticalLeaves: casos conocidos', () => {
    expect(criticalLeaves(2, 3)).toBe(5);
    expect(criticalLeaves(2, 4)).toBe(7);
    expect(criticalLeaves(3, 2)).toBe(5);
    expect(criticalLeaves(4, 1)).toBe(4); // con un solo nivel hay que mirar todas
    expect(criticalLeaves(10, 6)).toBe(1999);
  });
});

describe('reorder y orderOf (el interruptor del orden de los hijos)', () => {
  it('reordenar es una permutación de las hojas y conserva el valor del juego', () => {
    for (const input of ALL_INPUTS) {
      for (const order of ['best', 'worst'] as const) {
        const reordered = reorder(input, order);
        expect([...reordered.leaves].sort((a, b) => a - b)).toEqual(
          [...input.leaves].sort((a, b) => a - b),
        );
        expect(minimaxValue(reordered)).toBe(minimaxValue(input));
      }
    }
  });

  it('reconoce en qué orden está el árbol', () => {
    expect(orderOf(EXAMPLE)).toBe('best');
    expect(orderOf(reorder(EXAMPLE, 'worst'))).toBe('worst');
    expect(orderOf({ branching: 2, leaves: [5, 2, 1, 8, 4, 3, 9, 6] })).toBe('custom');
    // Reordenar dos veces no cambia nada.
    const worst = reorder(EXAMPLE, 'worst');
    expect(reorder(worst, 'worst')).toEqual(worst);
  });
});

describe('generateSteps', () => {
  it('el último paso coincide con la implementación: valor, hojas evaluadas y podas', () => {
    for (const input of ALL_INPUTS) {
      const steps = generateSteps(input);
      const last = steps.at(-1)!;
      const result = alphaBeta(input);
      expect(last.state.nodes[0]!.value).toBe(result.value);
      expect(last.counters).toEqual({ hojas: result.evaluated.length, podas: result.cutoffs });
      // Las hojas evaluadas son exactamente las de la implementación, en el mismo orden.
      const shape = shapeOf(input);
      const order = steps
        .filter((step) => step.line === 'leaf')
        .map((step) => step.state.current - shape.firstLeaf);
      expect(order).toEqual(result.evaluated);
    }
  });

  it('invariantes en cada paso: pila de llamadas, ventanas α < β y lo podado sigue podado', () => {
    for (const input of ALL_INPUTS) {
      const shape = shapeOf(input);
      const steps = generateSteps(input);
      const pruned = new Set<number>();
      // Ventana de cada nodo abierto, para comprobar que solo se estrecha en su lado.
      const windows = new Map<number, { alpha: number; beta: number }>();

      steps.forEach((step: Step<MinimaxState>, index) => {
        const { nodes, current } = step.state;
        const final = index === steps.length - 1;

        // Lo podado nunca vuelve: ni se abre, ni se evalúa.
        for (const v of pruned) expect(nodes[v]!.status).toBe('pruned');
        for (const [v, node] of nodes.entries()) if (node.status === 'pruned') pruned.add(v);

        // Las hojas evaluadas (las que ya tienen valor) lo conservan, y el contador las cuenta.
        const evaluated = nodes.filter((node, v) => isLeaf(shape, v) && node.value !== null);
        expect(step.counters!['hojas']).toBe(evaluated.length);
        for (const [v, node] of nodes.entries()) {
          if (isLeaf(shape, v) && node.value !== null) {
            expect(node.value).toBe(input.leaves[v - shape.firstLeaf]);
            expect(node.status === 'done' || v === current).toBe(true);
          }
        }

        if (final) {
          expect(nodes.some((node) => node.status === 'current' || node.status === 'open')).toBe(
            false,
          );
          return;
        }

        // Un solo nodo actual, y los abiertos son exactamente sus antepasados.
        const currents = nodes.flatMap((node, v) => (node.status === 'current' ? [v] : []));
        expect(currents).toEqual([current]);
        const open = nodes.flatMap((node, v) => (node.status === 'open' ? [v] : []));
        expect(open.sort((a, b) => a - b)).toEqual(ancestors(shape, current).sort((a, b) => a - b));

        // Al entrar en un nodo, la ventana no está vacía y es la del padre en ese momento.
        const node = nodes[current]!;
        if (step.line === 'leaf' || step.line === 'max-init' || step.line === 'min-init') {
          expect(node.alpha!).toBeLessThan(node.beta!);
          const parent = parentOf(shape, current);
          if (parent !== null) {
            expect([node.alpha, node.beta]).toEqual([nodes[parent]!.alpha, nodes[parent]!.beta]);
          }
          windows.set(current, { alpha: node.alpha!, beta: node.beta! });
        }

        // MAX solo sube α y MIN solo baja β; el otro extremo no se mueve.
        for (const v of [current, ...ancestors(shape, current)]) {
          if (isLeaf(shape, v)) continue;
          const before = windows.get(v)!;
          const { alpha, beta } = nodes[v]!;
          if (isMaxNode(shape, v)) {
            expect(alpha!).toBeGreaterThanOrEqual(before.alpha);
            expect(beta).toBe(before.beta);
          } else {
            expect(beta!).toBeLessThanOrEqual(before.beta);
            expect(alpha).toBe(before.alpha);
          }
          windows.set(v, { alpha: alpha!, beta: beta! });
        }

        // Una poda corta exactamente cuando α ≥ β, y se salta subárboles enteros.
        if (step.state.cut !== null) {
          expect(node.alpha!).toBeGreaterThanOrEqual(node.beta!);
          for (const s of step.state.cut.skipped) expect(nodes[s]!.status).toBe('pruned');
        }
      });
    }
  });

  it('cada paso cita una línea del pseudocódigo, y las fases son las ramas de la raíz, en orden', () => {
    for (const input of ALL_INPUTS) {
      const steps = generateSteps(input);
      for (const step of steps) expect(lines.has(step.line!)).toBe(true);
      const phases = [...new Set(steps.map((step) => step.phase))];
      expect(phases).toEqual(Array.from({ length: phases.length }, (_, i) => `rama ${i + 1}`));
    }
  });

  it('al final, el camino principal baja de la raíz a una hoja con el valor del juego', () => {
    for (const input of ALL_INPUTS) {
      const shape = shapeOf(input);
      const { principal } = generateSteps(input).at(-1)!.state;
      expect(principal[0]).toBe(0);
      for (let k = 1; k < principal.length; k++) {
        expect(parentOf(shape, principal[k]!)).toBe(principal[k - 1]);
      }
      const leaf = principal.at(-1)!;
      expect(isLeaf(shape, leaf)).toBe(true);
      expect(input.leaves[leaf - shape.firstLeaf]).toBe(minimaxValue(input));
    }
  });

  it('el peor caso y la entrada máxima no superan el tope de pasos (RNF-2)', () => {
    const r = createRandom(9);
    for (const [branching, depth] of SHAPES) {
      // Minimax sin poda da el máximo de pasos de cada forma: no hay podas que los ahorren.
      const steps = generateNaiveSteps(distinctTree(r, branching, depth));
      // Un paso al entrar en cada nodo interno, uno por hijo devuelto, uno por hoja y el final.
      const internal = (branching ** depth - 1) / (branching - 1);
      expect(steps.length).toBe(internal + internal * branching + branching ** depth + 1);
      expect(steps.length).toBeLessThan(DEFAULT_MAX_STEPS);
      expect(generateSteps(distinctTree(r, branching, depth)).length).toBeLessThanOrEqual(
        steps.length + internal,
      );
    }
  });

  it('el ejemplo de la página: una poda en el MAX E y otra en el MIN C', () => {
    const steps = generateSteps(EXAMPLE);
    const cuts = steps.filter((step) => step.state.cut !== null);

    expect(cuts.map((step) => [step.line, step.state.cut!.at])).toEqual([
      ['max-cut', 4],
      ['min-cut', 2],
    ]);
    expect(cuts[0]!.narration).toContain('Saltamos 1 hoja sin mirarla.');
    expect(cuts[1]!.narration).toContain('Saltamos 2 hojas sin mirarlas.');
    expect(steps.at(-1)!.narration).toContain('el valor del juego es 5');
    // Lo que devuelve un nodo podado es una cota (fail-soft), y la narración lo dice.
    const narrations = steps.map((step) => step.narration);
    expect(narrations).toContain(
      'E devuelve 8 (una cota: vale al menos 8, porque no miró todos sus hijos). ' +
        'En B (MIN): mejor = mín(5, 8) = 5; β sigue en 5.',
    );
    expect(narrations).toContain(
      'La hoja 4 devuelve 4. En F (MAX): mejor = máx(−∞, 4) = 4; α sigue en 5.',
    );
    // Cada rama de la raíz es una fase, y su primer paso lo avisa (guía de contenido §4).
    expect(steps[1]!.narration).toMatch(/^Empieza la rama 1 de la raíz\. Entramos en B \(MIN\)/);
    expect(steps[14]!.narration).toMatch(/^Empieza la rama 2 de la raíz\. Entramos en C \(MIN\)/);
    expect(steps[14]!.phase).toBe('rama 2');
  });
});

describe('generateNaiveSteps (minimax sin poda)', () => {
  it('evalúa las b^d hojas, no poda nada y llega al mismo valor', () => {
    for (const input of ALL_INPUTS) {
      const steps = generateNaiveSteps(input);
      const last = steps.at(-1)!;
      expect(last.counters).toEqual({ hojas: input.leaves.length, podas: 0 });
      expect(last.state.nodes[0]!.value).toBe(minimaxValue(input));
      expect(steps.every((step) => step.line === null && step.state.cut === null)).toBe(true);
      expect(steps.every((step) => step.state.nodes.every((n) => n.alpha === null))).toBe(true);
    }
  });
});

describe('el árbol de una sola hoja (caso degenerado de la spec)', () => {
  it('su valor es el del juego, sin nada que podar, y la narración lo explica', () => {
    const steps = generateSteps({ branching: 3, leaves: [7] });

    expect(steps).toHaveLength(2);
    expect(steps[0]!.narration).toBe(
      'El árbol es una sola hoja: nadie mueve, así que su valor, 7, es el valor del juego.',
    );
    expect(steps.at(-1)!.narration).toBe(
      'Terminado: el valor del juego es 7. Con una sola hoja no hay nada que podar.',
    );
    expect(steps.at(-1)!.counters).toEqual({ hojas: 1, podas: 0 });
    expect(steps.at(-1)!.state.principal).toEqual([0]);
  });
});

describe('minimaxInput', () => {
  const parse = (branching: string, leaves: string) => minimaxInput.parse({ branching, leaves });
  const errorOf = (branching: string, leaves: string) => {
    const result = parse(branching, leaves);
    if (result.ok) throw new Error('se esperaba un error');
    return result;
  };

  it('acepta comas, espacios y el signo menos tipográfico, y quita los espacios de los extremos', () => {
    expect(parse(' 2 ', ' 5, 2 8;1  −3, -4, 9, 6 ')).toEqual({
      ok: true,
      value: { branching: 2, leaves: [5, 2, 8, 1, -3, -4, 9, 6] },
    });
  });

  it('rechaza una ramificación que no sea un entero de 2 a 4, junto a su campo', () => {
    for (const branching of ['', '1', '5', 'x', '2.5', '-2']) {
      expect(errorOf(branching, '1, 2')).toEqual({
        ok: false,
        field: 'branching',
        error: 'La ramificación b debe ser un entero de 2 a 4.',
      });
    }
  });

  it('rechaza hojas vacías, que no son enteros o que se salen del rango', () => {
    expect(errorOf('2', '  ').error).toBe('Escribe los valores de las hojas.');
    expect(errorOf('2', '5, a').error).toBe('«a» no es un número entero.');
    expect(errorOf('2', '5, 2.5').error).toBe('«2.5» no es un número entero.');
    expect(errorOf('2', '100, 2').error).toBe(
      'Cada valor debe ser un entero de −99 a 99: «100» se sale.',
    );
    expect(errorOf('2', '5, a').field).toBe('leaves');
  });

  it('exige que las hojas sean una potencia de b, y dice cuántas valen', () => {
    expect(errorOf('2', '1, 2, 3, 4, 5, 6').error).toBe(
      'Con b = 2, el árbol es uniforme y hacen falta 1, 2, 4, 8 o 16 hojas (potencias de 2); escribiste 6.',
    );
    expect(errorOf('3', '1, 2, 3, 4').error).toContain('hacen falta 1, 3 o 9 hojas');
    expect(errorOf('4', '1, 2').error).toContain('hacen falta 1, 4 o 16 hojas');
    expect(allowedLeafCounts(2).at(-1)).toBe(MAX_LEAVES);
  });

  it('format y parse son inversos', () => {
    const inputs = [
      minimaxInput.initial,
      minimaxInput.worstCase!(),
      minimaxInput.random(3),
      { branching: 3, leaves: [-5, 0, 99, -99, 7, 1, 2, 3, 4] },
    ];
    for (const input of inputs) {
      const raw = minimaxInput.format(input);
      expect(minimaxInput.parse(raw)).toEqual({ ok: true, value: input });
    }
  });

  it('el ejemplo aleatorio es el mismo con la misma semilla, tiene al menos dos niveles y es válido', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const input = minimaxInput.random(seed);
      expect(minimaxInput.random(seed)).toEqual(input);
      expect(shapeOf(input).depth).toBeGreaterThanOrEqual(2);
      expect(minimaxInput.parse(minimaxInput.format(input)).ok).toBe(true);
    }
  });

  it('el ejemplo inicial es el de la página, y el peor caso hace mirar las 16 hojas', () => {
    expect(minimaxInput.initial).toEqual(EXAMPLE);
    const worst = minimaxInput.worstCase!();
    expect(worst.leaves).toHaveLength(MAX_LEAVES);
    expect(alphaBeta(worst)).toMatchObject({ cutoffs: 0 });
    expect(alphaBeta(worst).evaluated).toHaveLength(MAX_LEAVES);
  });
});
