import { describe, expect, it } from 'vitest';
import { DEFAULT_MAX_STEPS } from '@/core/steps';
import { createRandom } from '@/lib/random';
import {
  compareXY,
  convexHull,
  countOperations,
  cross,
  generateJarvisSteps,
  generateSteps,
  jarvis,
  type Point,
} from './algorithm';
import { MAX_COORD, MAX_POINTS, hullInput, validatePoints } from './input';
import { pseudocode } from './pseudocode';

/** 100 nubes de puntos aleatorias y válidas, con semilla fija (constitución). */
const RANDOM_INPUTS = Array.from({ length: 100 }, (_, seed) => hullInput.random(seed + 1));
const EDGE_CASES: (readonly Point[])[] = [
  [
    { x: 0, y: 0 },
    { x: 4, y: 0 },
    { x: 2, y: 3 },
  ], // triángulo
  [
    { x: 0, y: 0 },
    { x: 4, y: 0 },
    { x: 4, y: 4 },
    { x: 0, y: 4 },
    { x: 2, y: 2 },
  ], // cuadrado con un punto dentro
  [
    { x: 0, y: 0 },
    { x: 2, y: 0 },
    { x: 4, y: 0 },
    { x: 4, y: 4 },
    { x: 0, y: 4 },
    { x: 0, y: 2 },
  ], // puntos alineados sobre los lados: no son vértices
  [
    { x: 1, y: 1 },
    { x: 1, y: 5 },
    { x: 1, y: 3 },
    { x: 3, y: 2 },
  ], // varios con la misma x
  [...hullInput.initial],
  hullInput.worstCase!(),
];
const ALL_INPUTS = [...EDGE_CASES, ...RANDOM_INPUTS];

const key = (p: Point) => `${p.x},${p.y}`;

/** ¿Está p en el segmento cerrado ab? */
function onSegment(a: Point, b: Point, p: Point): boolean {
  return (
    cross(a, b, p) === 0 &&
    Math.min(a.x, b.x) <= p.x &&
    p.x <= Math.max(a.x, b.x) &&
    Math.min(a.y, b.y) <= p.y &&
    p.y <= Math.max(a.y, b.y)
  );
}

/** Oráculo de fuerza bruta: p es vértice si no está en ningún segmento ni triángulo de los demás. */
function bruteForceVertices(points: readonly Point[]): Set<string> {
  const vertices = new Set<string>();
  for (const p of points) {
    const others = points.filter((q) => q !== p);
    let inside = false;
    for (let i = 0; i < others.length && !inside; i++) {
      for (let j = i + 1; j < others.length && !inside; j++) {
        const [a, b] = [others[i]!, others[j]!];
        if (onSegment(a, b, p)) inside = true;
        for (let k = j + 1; k < others.length && !inside; k++) {
          const c = others[k]!;
          const signs = [cross(a, b, p), cross(b, c, p), cross(c, a, p)];
          const degenerate = cross(a, b, c) === 0;
          if (!degenerate && (signs.every((s) => s >= 0) || signs.every((s) => s <= 0))) {
            inside = true;
          }
        }
      }
    }
    if (!inside) vertices.add(key(p));
  }
  return vertices;
}

/** ¿Es un polígono estrictamente convexo recorrido en sentido antihorario? */
function isStrictlyConvexCCW(hull: readonly Point[]): boolean {
  return hull.every(
    (p, i) => cross(p, hull[(i + 1) % hull.length]!, hull[(i + 2) % hull.length]!) > 0,
  );
}

describe('convexHull (Andrew)', () => {
  it('coincide con el oráculo de fuerza bruta en 100 nubes aleatorias y en los casos borde', () => {
    for (const points of ALL_INPUTS) {
      const { hull } = convexHull(points);
      expect(new Set(hull.map(key))).toEqual(bruteForceVertices(points));
      expect(hull).toHaveLength(bruteForceVertices(points).size);
    }
  });

  it('devuelve los vértices en sentido antihorario desde el de más a la izquierda', () => {
    for (const points of ALL_INPUTS) {
      const { hull } = convexHull(points);
      expect(isStrictlyConvexCCW(hull)).toBe(true);
      expect(hull[0]).toEqual([...points].sort(compareXY)[0]);
    }
  });

  it('hace como mucho 4n pruebas de giro: cada punto entra y sale una vez de cada cadena', () => {
    for (const points of ALL_INPUTS) {
      expect(convexHull(points).turns).toBeLessThanOrEqual(4 * points.length);
    }
  });

  it('las operaciones del experimento suman ordenar y girar', () => {
    const points = hullInput.initial;
    expect(countOperations(points)).toBeGreaterThan(convexHull(points).turns);
  });
});

describe('jarvis', () => {
  it('encuentra la misma envolvente, en el mismo orden', () => {
    for (const points of ALL_INPUTS) {
      expect(jarvis(points).hull).toEqual(convexHull(points).hull);
    }
  });

  it('hace unas n − 1 pruebas por vértice: con todos en la envolvente, Θ(n²)', () => {
    const worst = hullInput.worstCase!();
    const n = worst.length;
    expect(jarvis(worst).turns).toBe(n * (n - 2));
    expect(convexHull(worst).turns).toBeLessThan(jarvis(worst).turns / 4);
  });
});

describe('generateSteps', () => {
  it('el último paso coincide con la implementación', () => {
    for (const points of ALL_INPUTS) {
      const last = generateSteps(points).at(-1)!;
      const { hull, turns } = convexHull(points);
      expect(last.state.stage).toBe('done');
      expect(last.state.hull!.map((i) => last.state.points[i])).toEqual(hull);
      expect(last.counters?.['giros']).toBe(turns);
    }
  });

  it('invariante: al añadir un punto, la cadena gira siempre a la izquierda y deja lo barrido a un lado', () => {
    for (const points of ALL_INPUTS) {
      for (const step of generateSteps(points)) {
        const s = step.state;
        if (!step.line?.endsWith('push')) continue;
        const chain = s.chain.map((i) => s.points[i]!);
        // Giros estrictos a la izquierda en toda la cadena.
        for (let k = 2; k < chain.length; k++) {
          expect(cross(chain[k - 2]!, chain[k - 1]!, chain[k]!)).toBeGreaterThan(0);
        }
        // Todo punto ya barrido queda a la izquierda (o sobre) cada arista: la cadena es la
        // envolvente inferior (o superior) de lo barrido.
        const order = s.points.map((_, i) => (s.stage === 'lower' ? i : s.points.length - 1 - i));
        const swept = order.slice(0, s.swept).map((i) => s.points[i]!);
        for (let k = 1; k < chain.length; k++) {
          for (const w of swept)
            expect(cross(chain[k - 1]!, chain[k]!, w)).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it('tres fases, en orden, y cada paso cita una línea del pseudocódigo', () => {
    const ids = new Set(pseudocode.map((line) => line.id));
    for (const points of ALL_INPUTS) {
      const steps = generateSteps(points);
      const phases = steps.map((s) => s.phase);
      expect(phases[0]).toBe('ordenar');
      const firstUpper = phases.indexOf('cadena superior');
      expect(phases.slice(1, firstUpper).every((p) => p === 'cadena inferior')).toBe(true);
      expect(phases.slice(firstUpper).every((p) => p === 'cadena superior')).toBe(true);
      for (const step of steps) expect(ids.has(step.line!)).toBe(true);
    }
  });

  it('los pasos de Jarvis terminan con la misma envolvente y cuentan sus giros', () => {
    for (const points of ALL_INPUTS) {
      const last = generateJarvisSteps(points).at(-1)!;
      expect(last.state.hull!.map((i) => last.state.points[i])).toEqual(convexHull(points).hull);
      expect(last.counters?.['giros']).toBe(jarvis(points).turns);
    }
  });

  it('el peor caso y la entrada máxima no superan el tope de pasos (RNF-2)', () => {
    const random = createRandom(99);
    const big = Array.from({ length: 200 }, () => ({
      x: Math.floor(random() * (MAX_COORD + 1)),
      y: Math.floor(random() * (MAX_COORD + 1)),
    }));
    const unique = [...new Map(big.map((p) => [key(p), p])).values()].slice(0, MAX_POINTS);
    for (const points of [hullInput.worstCase!(), unique]) {
      expect(generateSteps(points).length).toBeLessThanOrEqual(DEFAULT_MAX_STEPS);
      expect(generateJarvisSteps(points).length).toBeLessThanOrEqual(DEFAULT_MAX_STEPS);
    }
  });

  it('el ejemplo inicial: 7 vértices, A B E H I G C', () => {
    const last = generateSteps(hullInput.initial).at(-1)!;
    expect(last.narration).toContain('7 vértices (A B E H I G C)');
  });

  it('rechaza menos de 3 puntos', () => {
    expect(() => generateSteps([{ x: 0, y: 0 }])).toThrow(RangeError);
  });
});

describe('hullInput', () => {
  it('acepta pares con o sin paréntesis, separados por espacios, comas o punto y coma', () => {
    expect(hullInput.parse({ points: '(1, 2) (3,4); 5 , 1' })).toEqual({
      ok: true,
      value: [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
        { x: 5, y: 1 },
      ],
    });
  });

  it.each([
    ['(1, 2) (3, 4)', 'al menos 3'],
    ['(1, 2) (3, 4) (x, 5)', 'No entiendo'],
    ['(1, 2) (3, 4) (30, 5)', 'se sale de la rejilla'],
    ['(1, 2) (3, 4) (1, 2)', 'repetido'],
    ['(0, 0) (1, 1) (2, 2)', 'alineados'],
    [
      Array.from({ length: MAX_POINTS + 1 }, (_, i) => `(${i}, ${(i * i) % 7})`).join(' '),
      `Como máximo ${MAX_POINTS}`,
    ],
  ])('rechaza «%s» explicando el motivo junto al campo (REQ-3.3, REQ-3.4)', (raw, message) => {
    const result = hullInput.parse({ points: raw });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.field).toBe('points');
      expect(result.error).toContain(message);
    }
  });

  it('format y parse son inversos', () => {
    for (const points of ALL_INPUTS) {
      expect(hullInput.parse(hullInput.format(points))).toEqual({ ok: true, value: points });
    }
  });

  it('el ejemplo aleatorio es el mismo con la misma semilla y respeta los límites', () => {
    expect(hullInput.random(7)).toEqual(hullInput.random(7));
    for (const points of RANDOM_INPUTS) expect(validatePoints(points)).toBeNull();
  });

  it('el ejemplo inicial y el peor caso son entradas válidas', () => {
    expect(validatePoints(hullInput.initial)).toBeNull();
    expect(validatePoints(hullInput.worstCase!())).toBeNull();
  });
});
