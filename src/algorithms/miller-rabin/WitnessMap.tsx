import Figure from '@/components/svg/Figure';
import { isPrimeByTrial, isWitness } from './algorithm';

const CELL = 15;
const LEFT = 48;
const TOP = 34;
/** Impares con todas sus bases a la vista, de 2 a n − 2. */
export const MAP_NUMBERS = Array.from({ length: 23 }, (_, index) => 2 * index + 5);
const LAST = MAP_NUMBERS.at(-1)!;

/** Bases mentirosas de n entre 2 y n − 2: las que pasan aunque n sea compuesto. */
export function liarsOf(n: number): number[] {
  const bases = Array.from({ length: n - 3 }, (_, index) => index + 2);
  return isPrimeByTrial(n) ? [] : bases.filter((a) => !isWitness(n, a));
}

type Kind = 'witness' | 'pass' | 'liar';

/** Una casilla del mapa: ✕ si la base es testigo, ● si pasa; grande y con borde si miente. */
function Mark({ x, y, kind }: { x: number; y: number; kind: Kind }) {
  if (kind === 'witness') {
    return (
      <path
        d={`M${x - 3} ${y - 3}l6 6m-6 0l6 -6`}
        stroke="var(--state-conflict)"
        strokeWidth={1.8}
        data-kind={kind}
      />
    );
  }
  const liar = kind === 'liar';
  return (
    <circle
      cx={x}
      cy={y}
      r={liar ? 5 : 3.6}
      fill={liar ? 'var(--state-current)' : 'var(--state-accepted)'}
      stroke={liar ? 'var(--ink)' : 'none'}
      strokeWidth={2}
      data-kind={kind}
    />
  );
}

const LEGEND: readonly (readonly [Kind, string])[] = [
  ['witness', 'testigo: n es compuesto'],
  ['pass', 'pasa, y n es primo'],
  ['liar', 'mentirosa: pasa, pero n es compuesto'],
];

/**
 * Mapa de testigos: una fila por cada impar de 5 a 49 y una columna por base. Es una figura fija,
 * calculada al construir el sitio: no necesita JavaScript.
 */
export default function WitnessMap() {
  const liars = MAP_NUMBERS.filter((n) => liarsOf(n).length > 0).map(
    (n) => `${n} (bases ${liarsOf(n).join(', ')})`,
  );

  return (
    <figure className="my-6">
      <div
        className="overflow-x-auto rounded-lg border border-line bg-surface p-2"
        tabIndex={0}
        role="region"
        aria-label="Mapa de testigos; se desplaza en horizontal"
      >
        <div className="min-w-[700px]">
          <Figure
            width={LEFT + (LAST - 2) * CELL + 12}
            height={TOP + MAP_NUMBERS.length * CELL + 8}
            label={
              `Mapa de testigos de los impares de 5 a ${LAST}. Los primos pasan todas sus bases. ` +
              `Los únicos compuestos con bases mentirosas son ${liars.join('; ')}.`
            }
          >
            {[2, 10, 20, 30, 40].map((a) => (
              <text
                key={a}
                x={LEFT + (a - 2) * CELL + CELL / 2}
                y={TOP - 8}
                textAnchor="middle"
                fill="var(--ink-muted)"
                fontSize={14}
              >
                {a === 2 ? 'a = 2' : a}
              </text>
            ))}
            {MAP_NUMBERS.map((n, row) => {
              const y = TOP + row * CELL + CELL / 2;
              const prime = isPrimeByTrial(n);
              return (
                <g key={n}>
                  <text
                    x={LEFT - 10}
                    y={y}
                    textAnchor="end"
                    dominantBaseline="central"
                    fill={prime ? 'var(--ink)' : 'var(--ink-muted)'}
                    fontSize={14}
                    fontWeight={prime ? 700 : 400}
                  >
                    {n}
                  </text>
                  {Array.from({ length: n - 3 }, (_, index) => (
                    <Mark
                      key={index}
                      x={LEFT + index * CELL + CELL / 2}
                      y={y}
                      kind={isWitness(n, index + 2) ? 'witness' : prime ? 'pass' : 'liar'}
                    />
                  ))}
                </g>
              );
            })}
          </Figure>
        </div>
      </div>
      <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-muted">
        {LEGEND.map(([kind, text]) => (
          <span key={kind} className="inline-flex items-center gap-1.5">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <Mark x={7} y={7} kind={kind} />
            </svg>
            {text}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
