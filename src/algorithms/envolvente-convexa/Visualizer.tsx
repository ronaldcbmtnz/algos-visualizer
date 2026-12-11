import Figure from '@/components/svg/Figure';
import Points2D, { type Point2D, type Segment2D } from '@/components/svg/Points2D';
import { MOVE } from '@/components/svg/StateMark';
import { makeScale, type Domain } from '@/components/svg/geometry';
import type { Step } from '@/core/steps';
import type { StateName } from '@/lib/palette';
import { pointName, type HullState } from './algorithm';
import { MAX_COORD } from './input';

const WIDTH = 460;
const HEIGHT = 400;
const PADDING = 30;
/** Siempre la rejilla entera: así los puntos están donde se pusieron con clic. */
export const DOMAIN: Domain = { minX: 0, maxX: MAX_COORD, minY: 0, maxY: MAX_COORD };
const scale = makeScale(DOMAIN, WIDTH, HEIGHT, PADDING);

/** Estado de cada punto según la fase (guía visual §3). */
function pointState(index: number, s: HullState): StateName | null {
  if (s.stage === 'done') return s.hull?.includes(index) ? 'accepted' : 'visited';
  if (index === s.rejected) return 'conflict';
  if (s.stage === 'jarvis') {
    if (s.test !== null && index === s.test[0]) return 'accepted';
    if (index === s.current) return 'current';
    if (index === s.candidate) return 'frontier';
    return s.chain.includes(index) ? 'accepted' : null;
  }
  if (index === s.current) return 'current';
  if (s.test !== null && (index === s.test[0] || index === s.test[1])) return 'comparing';
  if (s.chain.includes(index)) return 'frontier';
  if (s.fixed.includes(index)) return 'accepted';
  if (s.stage === 'sort') return null;
  const position = s.stage === 'lower' ? index : s.points.length - 1 - index;
  return position < s.swept ? 'visited' : null;
}

/** Segmentos de una poligonal, con un estado. */
function path(ids: readonly number[], state: StateName): Segment2D[] {
  return ids.slice(1).map((id, k) => ({ from: `p${ids[k]}`, to: `p${id}`, state }));
}

/** Segmentos del paso, sin repetir el mismo par: gana el último (el más específico). */
function segmentsOf(s: HullState): Segment2D[] {
  const all: Segment2D[] = [];
  if (s.stage === 'done' && s.hull !== null) {
    all.push(...path([...s.hull, s.hull[0]!], 'accepted'));
  } else if (s.stage === 'jarvis') {
    all.push(...path(s.chain, 'accepted'));
    if (s.test !== null) {
      const [p, , r] = s.test;
      if (s.candidate !== null)
        all.push({ from: `p${p}`, to: `p${s.candidate}`, state: 'frontier' });
      if (r !== s.candidate) all.push({ from: `p${p}`, to: `p${r}`, state: 'comparing' });
    }
  } else {
    all.push(...path(s.fixed, 'accepted'), ...path(s.chain, 'frontier'));
    if (s.test !== null) all.push(...path(s.test, 'comparing'));
    if (s.rejected !== null && s.chain.length > 0) {
      all.push({ from: `p${s.chain.at(-1)}`, to: `p${s.rejected}`, state: 'discarded' });
    }
  }
  const byPair = new Map<string, Segment2D>();
  for (const segment of all) {
    const pair = [segment.from, segment.to].sort().join('|');
    byPair.set(pair, segment);
  }
  return [...byPair.values()];
}

/** Rejilla tenue cada 5 unidades, para leer las coordenadas. */
function Grid() {
  const lines = [];
  for (let v = 0; v <= MAX_COORD; v += 5) {
    const a = scale({ x: v, y: 0 });
    const b = scale({ x: v, y: MAX_COORD });
    const c = scale({ x: 0, y: v });
    const d = scale({ x: MAX_COORD, y: v });
    lines.push(
      <line key={`v${v}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--line)" />,
      <line key={`h${v}`} x1={c.x} y1={c.y} x2={d.x} y2={d.y} stroke="var(--line)" />,
      <text
        key={`tx${v}`}
        x={a.x}
        y={a.y + 16}
        textAnchor="middle"
        fill="var(--ink-muted)"
        fontSize={12}
      >
        {v}
      </text>,
      <text
        key={`ty${v}`}
        x={c.x - 8}
        y={c.y + 4}
        textAnchor="end"
        fill="var(--ink-muted)"
        fontSize={12}
      >
        {v}
      </text>,
    );
  }
  return <g aria-hidden="true">{lines}</g>;
}

/**
 * Dibuja la envolvente: los puntos con su letra (orden de izquierda a derecha), la cadena en
 * construcción como candidata, la ya terminada como aceptada, la terna cuyo giro se prueba y, en
 * Andrew, la recta de barrido.
 */
export default function Visualizer({ step }: { step: Step<HullState> }) {
  const s = step.state;
  const points: Point2D[] = s.points.map((p, index) => ({
    id: `p${index}`,
    x: p.x,
    y: p.y,
    label: pointName(index),
    state: pointState(index, s),
  }));
  const sweep = s.sweepX === null ? null : scale({ x: s.sweepX, y: MAX_COORD });
  const bottom = scale({ x: 0, y: 0 }).y;
  const label =
    s.stage === 'done'
      ? `Envolvente convexa de ${s.points.length} puntos: ${s.hull?.length ?? 0} vértices, ${s.hull?.map(pointName).join(' ')}.`
      : `${s.points.length} puntos. Cadena en construcción: ${s.chain.map(pointName).join(' ') || 'vacía'}.`;

  return (
    <Figure width={WIDTH} height={HEIGHT} label={label}>
      <Grid />
      {sweep !== null && (
        <g className={MOVE} style={{ transform: `translateX(${sweep.x}px)` }} data-sweep="true">
          <line
            x1={0}
            y1={sweep.y - 6}
            x2={0}
            y2={bottom + 6}
            stroke="var(--ink-muted)"
            strokeWidth={1.5}
            strokeDasharray="5 5"
          />
        </g>
      )}
      <Points2D
        points={points}
        segments={segmentsOf(s)}
        width={WIDTH}
        height={HEIGHT}
        domain={DOMAIN}
        padding={PADDING}
      />
    </Figure>
  );
}
