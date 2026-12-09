import ArrayRow, { type ArrayCell, type ArrayPointer } from '@/components/svg/ArrayRow';
import CompareLink from '@/components/svg/CompareLink';
import Figure from '@/components/svg/Figure';
import { cellCenter, rowHeight, rowWidth } from '@/components/svg/geometry';
import type { Step } from '@/core/steps';
import type { StateName } from '@/lib/palette';
import type { MaxState } from './algorithm';

/** Margen izquierdo, para el nombre «A». */
const LEFT = 44;
/** Margen superior, para el arco de comparación. */
const TOP = 58;
const RIGHT = 12;

/**
 * Estado de cada celda: la que se examina, «actual»; las dos que se comparan, «comparando»; donde
 * está m, «frontera» (candidato); las ya examinadas, «visitado»; al final, el máximo «aceptado».
 */
function cellState(index: number, s: MaxState): StateName | null {
  if (s.done) return index === s.best ? 'accepted' : 'visited';
  if (s.comparing && (index === s.current || index === s.best)) return 'comparing';
  if (index === s.current) return 'current';
  if (index === s.best) return 'frontier';
  return index < s.examined ? 'visited' : null;
}

/** Dibuja el arreglo con los marcadores i y m y, al comparar, el arco «=?». */
export default function Visualizer({ step }: { step: Step<MaxState> }) {
  const s = step.state;
  const items: ArrayCell[] = s.values.map((value, index) => ({
    value,
    state: cellState(index, s),
  }));
  const [currentName, bestName] = s.names ?? ['i', 'm'];
  const pointers: ArrayPointer[] = [{ index: s.best, label: bestName }];
  if (s.current !== null) pointers.unshift({ index: s.current, label: currentName });

  const geometry = { x: LEFT, y: TOP };
  const topOf = (index: number) => ({ x: cellCenter(index, geometry).x, y: TOP });
  const width = LEFT + rowWidth(s.values.length) + RIGHT;
  const height = TOP + rowHeight({ withPointers: true }) + 8;

  return (
    <Figure
      width={width}
      height={height}
      label={`Arreglo A con ${s.values.length} elementos. El máximo hasta ahora está en la posición ${s.best}.`}
    >
      <ArrayRow items={items} x={LEFT} y={TOP} name="A" pointers={pointers} />
      {s.comparing && s.current !== null && (
        <CompareLink
          from={topOf(s.best)}
          to={topOf(s.current)}
          bend={Math.min(40, 16 + 6 * Math.abs(s.current - s.best))}
        />
      )}
    </Figure>
  );
}
