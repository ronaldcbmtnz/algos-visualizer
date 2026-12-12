import Figure from '@/components/svg/Figure';
import StateMark from '@/components/svg/StateMark';
import type { Step } from '@/core/steps';
import type { StateName } from '@/lib/palette';
import { sup, type BaseStatus, type MillerRabinState } from './algorithm';

const LEFT = 12;
const CELL_HEIGHT = 34;
const BASE_WIDTH = 58;
const BIT_WIDTH = 30;
const CHAIN_WIDTH = 62;
const CHAIN_GAP = 26;
// Borde superior de los tres bloques: bases, bits de d y cadena de cuadrados.
const BASES_Y = 62;
const BITS_Y = 148;
const CHAIN_Y = 258;
const HEIGHT = 304;

const BASE_STATE: Record<BaseStatus, StateName | null> = {
  pending: null,
  testing: 'current',
  passed: 'accepted',
  witness: 'conflict',
};

function Caption({ y, children }: { y: number; children: string }) {
  return (
    <text x={LEFT} y={y} fill="var(--ink-muted)" fontSize={14}>
      {children}
    </text>
  );
}

/**
 * Estado del residuo r de la cadena: los anteriores, vistos; el último, lo que decide. Si la cadena
 * llegó a 1 sin pasar por −1, el que delata a n es el de antes: su cuadrado es 1 y no es ±1.
 */
function chainState(s: MillerRabinState, r: number): StateName | null {
  const last = s.chain.length - 1;
  if (r > last) return null;
  const culprit = s.decision === 'witness' ? (s.chain[last] === 1 ? last - 1 : last) : null;
  if (r === culprit) return 'conflict';
  if (r < last) return 'visited';
  return s.decision === 'passed' ? 'accepted' : 'current';
}

/** Última base que se empezó a probar, o `undefined` antes de la primera. */
const lastBase = (s: MillerRabinState) =>
  s.bases.filter(({ status }) => status !== 'pending').at(-1)?.a;

function describe(s: MillerRabinState): string {
  const base = lastBase(s);
  return [
    `Miller-Rabin con n = ${s.n}.`,
    s.d === null ? '' : `n − 1 = ${s.d} por 2 elevado a ${s.s}.`,
    base === undefined ? '' : `Última base: ${base}.`,
    s.chain.length === 0 ? '' : `Cadena de residuos: ${s.chain.join(', ')}.`,
    s.verdict === null ? '' : `Resultado: ${s.verdict}.`,
  ]
    .filter((part) => part !== '')
    .join(' ');
}

/**
 * Dibuja la prueba en tres bloques: las bases y cómo va cada una, los bits de d mientras se calcula
 * aᵈ, y la cadena de cuadrados x₀, x₁, …, xₛ₋₁, donde se busca el −1.
 */
export default function Visualizer({ step }: { step: Step<MillerRabinState> }) {
  const s = step.state;
  const { d, s: doublings } = s;
  if (d === null || doublings === null) {
    return (
      <Figure width={420} height={110} label={describe(s)}>
        <StateMark
          shape="rect"
          x={90}
          y={55}
          width={96}
          height={48}
          state={s.verdict === 'compuesto' ? 'conflict' : 'accepted'}
          label={s.n}
          fontSize={20}
        />
        <text x={156} y={61} fill="var(--ink)" fontSize={18} fontWeight={700}>
          {s.verdict}
        </text>
      </Figure>
    );
  }

  const bits = d.toString(2);
  const read = s.power?.read ?? (s.chain.length > 0 ? bits.length + 1 : 0);
  const chainPitch = CHAIN_WIDTH + CHAIN_GAP;
  const width = Math.max(
    430,
    LEFT * 2 + s.bases.length * (BASE_WIDTH + 6),
    LEFT * 2 + bits.length * (BIT_WIDTH + 4) + 110,
    LEFT * 2 + doublings * chainPitch,
  );
  const middle = (top: number) => top + CELL_HEIGHT / 2;

  return (
    <Figure width={width} height={HEIGHT} label={describe(s)}>
      <text x={LEFT} y={20} fill="var(--ink)" fontSize={16} fontWeight={700}>
        {`n = ${s.n},  n − 1 = ${d} · 2${sup(doublings)}`}
      </text>

      <Caption y={BASES_Y - 10}>Bases a</Caption>
      {s.bases.map(({ a, status }, index) => (
        <StateMark
          key={a}
          shape="rect"
          x={LEFT + BASE_WIDTH / 2 + index * (BASE_WIDTH + 6)}
          y={middle(BASES_Y)}
          width={BASE_WIDTH}
          height={CELL_HEIGHT}
          state={BASE_STATE[status]}
          label={a}
          fontSize={15}
        />
      ))}

      <Caption y={BITS_Y - 10}>{`d = ${d} en binario, para calcular aᵈ`}</Caption>
      {[...bits].map((bit, index) => (
        <StateMark
          key={index}
          shape="rect"
          x={LEFT + BIT_WIDTH / 2 + index * (BIT_WIDTH + 4)}
          y={middle(BITS_Y)}
          width={BIT_WIDTH}
          height={CELL_HEIGHT}
          state={index === read - 1 ? 'current' : index < read ? 'visited' : null}
          label={bit}
          fontSize={15}
        />
      ))}
      {s.power !== null && (
        <text
          x={LEFT + bits.length * (BIT_WIDTH + 4) + 10}
          y={middle(BITS_Y)}
          dominantBaseline="central"
          fill="var(--ink)"
          fontSize={16}
          fontWeight={700}
        >
          {`x = ${s.power.x}`}
        </text>
      )}

      <Caption y={CHAIN_Y - 36}>{`Cuadrados sucesivos: buscamos ${s.n - 1}, que es −1`}</Caption>
      {Array.from({ length: doublings }, (_, r) => {
        const x = LEFT + CHAIN_WIDTH / 2 + r * chainPitch;
        return (
          <g key={r}>
            <text x={x} y={CHAIN_Y - 9} textAnchor="middle" fill="var(--ink-muted)" fontSize={14}>
              {`${lastBase(s) ?? 'a'}${sup(d * 2 ** r)}`}
            </text>
            <StateMark
              shape="rect"
              x={x}
              y={middle(CHAIN_Y)}
              width={CHAIN_WIDTH}
              height={CELL_HEIGHT}
              state={chainState(s, r)}
              label={s.chain[r]}
              fontSize={15}
            />
            {r > 0 && (
              <path
                d={`M${x - chainPitch / 2 - 7} ${middle(CHAIN_Y)}h14m-5 -4l5 4l-5 4`}
                fill="none"
                stroke="var(--ink-muted)"
                strokeWidth={1.5}
              />
            )}
          </g>
        );
      })}
    </Figure>
  );
}
