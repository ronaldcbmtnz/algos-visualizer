import ArrayRow, { type ArrayCell, type ArrayPointer } from '@/components/svg/ArrayRow';
import CompareLink from '@/components/svg/CompareLink';
import Figure from '@/components/svg/Figure';
import { MOVE } from '@/components/svg/StateMark';
import TableView from '@/components/svg/TableView';
import {
  COLUMN_HEADER_HEIGHT,
  INDEX_BAND,
  POINTER_BAND,
  ROW_HEADER_WIDTH,
  cellCenter,
  rowWidth,
} from '@/components/svg/geometry';
import type { Step } from '@/core/steps';
import type { StateName } from '@/lib/palette';
import type { KmpState } from './algorithm';

/** Celdas algo más pequeñas que las de la plantilla: el texto llega a 24 letras. */
const CELL = 36;
const GAP = 4;
const PITCH = CELL + GAP;
/** Margen izquierdo, para los nombres «T» y «P». */
const LEFT = 52;
const RIGHT = 12;
const TOP = 10;
/** Separación entre la fila de arriba (con índices) y la de abajo: cabe el arco «=?». */
const ROW_GAP = 34;
const TABLE_GAP = 18;
const TABLE_ROW = 34;

const TOP_ROW_Y = TOP;
const BOTTOM_ROW_Y = TOP_ROW_Y + CELL + INDEX_BAND + ROW_GAP;
const TABLE_Y = BOTTOM_ROW_Y + CELL + POINTER_BAND + TABLE_GAP;

/** Fondo de marcador «pista» detrás de un tramo de celdas (guía visual §3: su único uso). */
function Marker({ from, to, y }: { from: number; to: number; y: number }) {
  const x = LEFT + from * PITCH - 5;
  return (
    <rect
      className={MOVE}
      x={x}
      y={y - 5}
      width={(to - from + 1) * PITCH - GAP + 10}
      height={CELL + 10}
      rx={6}
      fill="var(--state-hint)"
      data-marker="true"
    />
  );
}

/** Estado de la celda que se compara (arriba o abajo) según lo que pasa en el paso. */
function pairState(s: KmpState): StateName {
  return s.comparing ? 'comparing' : 'current';
}

/** Fila de arriba: el patrón (fase π) o el texto (búsqueda y final). */
function topCells(s: KmpState): ArrayCell[] {
  const chars = [...(s.stage === 'pi' ? s.pattern : s.text)];
  const m = [...s.pattern].length;
  const matched = new Set(
    s.matches.flatMap((start) => Array.from({ length: m }, (_, k) => start + k)),
  );
  return chars.map((value, index) => {
    let state: StateName | null = null;
    if (s.stage === 'done') {
      state = matched.has(index) ? 'accepted' : 'visited';
    } else if (index === s.mismatch) {
      state = 'conflict';
    } else if (s.full && index >= s.i - m && index < s.i) {
      state = 'accepted';
    } else if (index === s.i) {
      state = pairState(s);
    } else if (index >= s.i - s.q && index < s.i) {
      // Las letras ya alineadas con el principio del patrón: el candidato en curso.
      state = 'frontier';
    } else if (index < s.i) {
      state = 'visited';
    }
    return { value, state };
  });
}

/** Fila de abajo: el patrón, desplazado para alinear P[q] bajo la celda i de arriba. */
function bottomCells(s: KmpState): ArrayCell[] {
  return [...s.pattern].map((value, index) => {
    let state: StateName | null = null;
    if (s.full) state = 'accepted';
    else if (index === s.q) state = s.mismatch === null ? pairState(s) : null;
    else if (index < s.q) state = 'frontier';
    return { value, state };
  });
}

/**
 * Dibuja KMP: arriba el patrón (fase π) o el texto (búsqueda); debajo el patrón desplazado, con
 * el arco «=?» al comparar; y abajo la tabla π con la celda que se calcula y la que se consulta.
 */
export default function Visualizer({ step }: { step: Step<KmpState> }) {
  const s = step.state;
  const n = [...s.text].length;
  const m = [...s.pattern].length;
  const pi = s.stage === 'pi';
  const shift = s.full ? s.i - m : s.i - s.q;
  const showBottom = s.stage === 'pi' ? s.i < m : s.stage === 'search' && (s.i < n || s.full);
  const columns = Math.max(n + m - 1, 2 * m, n);

  const width = LEFT + rowWidth(columns, { cellSize: CELL, gap: GAP }) + RIGHT;
  const tableHeight = s.pi === null ? 0 : COLUMN_HEADER_HEIGHT + 2 * TABLE_ROW;
  const height = TABLE_Y + tableHeight + 8;

  const bottomX = LEFT + shift * PITCH;
  const pointers: ArrayPointer[] = [{ index: s.q, label: pi ? 'k' : 'q' }];
  const compareX = cellCenter(s.i, { x: LEFT, cellSize: CELL, gap: GAP }).x;

  const piRow: ArrayCell[] = (s.pi ?? []).map((value, index) => ({
    value: value ?? '',
    state: index === s.piSet ? 'current' : null,
  }));
  const label = pi
    ? `Tabla π: el patrón ${s.pattern} y, debajo, el mismo patrón desplazado ${shift} posiciones; i = ${s.i}, k = ${s.q}.`
    : `Texto ${s.text} y patrón ${s.pattern} alineado en la posición ${shift}; i = ${s.i}, q = ${s.q}. ` +
      `Apariciones encontradas: ${s.matches.length}.`;

  return (
    <Figure width={width} height={height} label={label}>
      {/* Las apariciones ya encontradas, con fondo de marcador detrás del texto. */}
      {!pi &&
        s.stage !== 'done' &&
        s.matches.map((start) => (
          <Marker key={start} from={start} to={start + m - 1} y={TOP_ROW_Y} />
        ))}
      <ArrayRow
        items={topCells(s)}
        x={LEFT}
        y={TOP_ROW_Y}
        cellSize={CELL}
        gap={GAP}
        name={pi ? 'P' : 'T'}
      />
      {showBottom && (
        <ArrayRow
          items={bottomCells(s)}
          x={bottomX}
          y={BOTTOM_ROW_Y}
          cellSize={CELL}
          gap={GAP}
          name="P"
          showIndices={false}
          pointers={s.full ? [] : pointers}
        />
      )}
      {s.comparing && (
        <CompareLink
          from={{ x: compareX, y: TOP_ROW_Y + CELL + INDEX_BAND - 2 }}
          to={{ x: compareX, y: BOTTOM_ROW_Y }}
          bend={0}
        />
      )}
      {s.pi !== null && (
        <g>
          {s.piUsed !== null && (
            <rect
              x={LEFT + s.piUsed * PITCH - 5}
              y={TABLE_Y + COLUMN_HEADER_HEIGHT + TABLE_ROW - 4}
              width={CELL + 10}
              height={TABLE_ROW + 6}
              rx={6}
              fill="var(--state-hint)"
              data-marker="true"
            />
          )}
          <TableView
            rows={[[...s.pattern].map((value) => ({ value })), piRow]}
            rowHeaders={['P', 'π']}
            columnHeaders={Array.from({ length: m }, (_, index) => index)}
            x={LEFT - ROW_HEADER_WIDTH - GAP / 2}
            y={TABLE_Y}
            cellWidth={PITCH}
            cellHeight={TABLE_ROW}
          />
        </g>
      )}
    </Figure>
  );
}
