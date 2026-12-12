import Figure from '@/components/svg/Figure';
import StateMark from '@/components/svg/StateMark';
import type { Step } from '@/core/steps';
import type { TrialState } from './naive';

const COLUMNS = 10;
const CELL = 36;
const PITCH = CELL + 4;
const TOP = 40;

/** Dibuja la división de prueba: los candidatos hasta √n y cuáles se han probado. */
export default function TrialVisualizer({ step }: { step: Step<TrialState> }) {
  const s = step.state;
  const rows = Math.max(1, Math.ceil(s.divisors.length / COLUMNS));
  const last = s.tried - 1;
  const stateOf = (index: number) => {
    if (index > last) return null;
    if (index < last || (s.done && !s.found)) return 'visited' as const;
    return s.found ? ('accepted' as const) : ('current' as const);
  };
  const result = !s.done ? '' : s.found ? ' Encontró un divisor.' : ' Ninguno lo divide.';

  return (
    <Figure
      width={COLUMNS * PITCH + 20}
      height={TOP + rows * PITCH + 8}
      label={`División de prueba de ${s.n}: ${s.tried} de ${s.divisors.length} divisores probados.${result}`}
    >
      <text x={12} y={22} fill="var(--ink-muted)" fontSize={14}>
        {s.divisors.length === 0 ? 'No hay divisores que probar' : '2 y los impares hasta √n'}
      </text>
      {s.divisors.map((divisor, index) => (
        <StateMark
          key={divisor}
          shape="rect"
          x={12 + CELL / 2 + (index % COLUMNS) * PITCH}
          y={TOP + CELL / 2 + Math.floor(index / COLUMNS) * PITCH}
          width={CELL}
          state={stateOf(index)}
          label={divisor}
          fontSize={14}
        />
      ))}
    </Figure>
  );
}
