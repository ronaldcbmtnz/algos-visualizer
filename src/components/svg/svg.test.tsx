// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ArrayRow from './ArrayRow';
import CompareLink from './CompareLink';
import Edge from './Edge';
import Figure from './Figure';
import GraphView from './GraphView';
import GridView from './GridView';
import Legend from './Legend';
import Points2D from './Points2D';
import StateMark from './StateMark';
import TableView from './TableView';
import TreeView from './TreeView';

afterEach(cleanup);

/** Dibuja `children` dentro de una figura y devuelve el `<svg>`. */
function draw(children: ReactNode): SVGSVGElement {
  const { container } = render(
    <Figure width={300} height={200} label="Figura de prueba">
      {children}
    </Figure>,
  );
  return container.querySelector('svg')!;
}

/** Grupo de una figura con estado, por su atributo `data-state`. */
const marks = (svg: SVGSVGElement, state: string) =>
  [...svg.querySelectorAll(`g[data-state="${state}"]`)] as SVGGElement[];

describe('Figure', () => {
  it('se anuncia como imagen con su descripción y define sus patrones', () => {
    const svg = draw(null);

    expect(screen.getByRole('img', { name: 'Figura de prueba' })).toBe(svg);
    expect(svg.querySelector('pattern')).not.toBeNull();
    expect(svg.querySelector('marker')).not.toBeNull();
  });

  it('cada figura tiene identificadores propios, así dos demos no se pisan', () => {
    render(
      <>
        <Figure width={10} height={10} label="a">
          {null}
        </Figure>
        <Figure width={10} height={10} label="b">
          {null}
        </Figure>
      </>,
    );
    const ids = [...document.querySelectorAll('pattern')].map((p) => p.id);

    expect(new Set(ids).size).toBe(2);
  });

  it('las primitivas fuera de una figura avisan del error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() =>
      render(
        <svg>
          <StateMark shape="rect" x={0} y={0} width={10} />
        </svg>,
      ),
    ).toThrow('dentro de un <Figure>');
    vi.restoreAllMocks();
  });
});

describe('StateMark: color y señal redundante de cada estado (guía visual §3)', () => {
  it('sin estado es neutra, con contorno line-strong', () => {
    const svg = draw(<StateMark shape="rect" x={20} y={20} width={30} label="a" />);
    const [mark] = marks(svg, 'none');

    expect(mark?.querySelector('rect')?.getAttribute('stroke')).toBe('var(--line-strong)');
    expect(mark?.textContent).toBe('a');
  });

  it('con estado usa su color y el contorno outline (regla de borde)', () => {
    const svg = draw(<StateMark shape="circle" x={20} y={20} width={30} state="frontier" />);
    const circle = marks(svg, 'frontier')[0]?.querySelector('circle');

    expect(circle?.getAttribute('fill')).toBe('var(--state-frontier)');
    expect(circle?.getAttribute('stroke')).toBe('var(--outline)');
    expect(circle?.getAttribute('stroke-width')).toBe('1.5');
  });

  it('«actual» lleva borde de tinta de 3 px', () => {
    const svg = draw(<StateMark shape="rect" x={20} y={20} width={30} state="current" />);
    const rect = marks(svg, 'current')[0]?.querySelector('rect');

    expect(rect?.getAttribute('stroke')).toBe('var(--ink)');
    expect(rect?.getAttribute('stroke-width')).toBe('3');
  });

  it('«visitado» lleva el rayado de la figura', () => {
    const svg = draw(<StateMark shape="rect" x={20} y={20} width={30} state="visited" />);
    const hatchId = svg.querySelector('pattern')?.id;
    const fills = [...marks(svg, 'visited')[0]!.querySelectorAll('rect')].map((r) =>
      r.getAttribute('fill'),
    );

    expect(fills).toContain(`url(#${hatchId})`);
  });

  it('«aceptado» lleva trazo doble', () => {
    const svg = draw(<StateMark shape="circle" x={20} y={20} width={30} state="accepted" />);
    expect(marks(svg, 'accepted')[0]?.querySelectorAll('circle')).toHaveLength(2);
  });

  it('«conflicto» lleva ✕', () => {
    const svg = draw(
      <StateMark shape="rect" x={20} y={20} width={30} state="conflict" label="b" />,
    );
    expect(marks(svg, 'conflict')[0]?.textContent).toContain('✕');
  });

  it('«descartado» es discontinua y está al 50 %', () => {
    const svg = draw(<StateMark shape="rect" x={20} y={20} width={30} state="discarded" />);
    const mark = marks(svg, 'discarded')[0]!;

    expect(mark.getAttribute('opacity')).toBe('0.5');
    expect(mark.querySelector('rect')?.getAttribute('stroke-dasharray')).toBe('5 4');
  });

  it('se coloca con transform, así el cambio de posición se anima', () => {
    const svg = draw(<StateMark shape="rect" x={12} y={34} width={30} />);
    const mark = marks(svg, 'none')[0]!;

    expect(mark.style.transform).toBe('translate(12px, 34px)');
    expect(mark.getAttribute('class')).toContain('transition-');
  });
});

describe('Edge y CompareLink', () => {
  it('una arista «aceptada» lleva trazo doble y una descartada es discontinua', () => {
    const svg = draw(
      <>
        <Edge from={{ x: 0, y: 0 }} to={{ x: 50, y: 0 }} state="accepted" />
        <Edge from={{ x: 0, y: 10 }} to={{ x: 50, y: 10 }} state="discarded" />
      </>,
    );

    expect(marks(svg, 'accepted')[0]?.querySelectorAll('line')).toHaveLength(2);
    expect(
      marks(svg, 'discarded')[0]?.querySelector('line')?.getAttribute('stroke-dasharray'),
    ).toBe('6 4');
  });

  it('una arista dirigida lleva la punta de flecha de su figura', () => {
    const svg = draw(<Edge from={{ x: 0, y: 0 }} to={{ x: 50, y: 0 }} directed label={7} />);
    const arrowId = svg.querySelector('marker')?.id;

    expect(svg.querySelector('g line')?.getAttribute('marker-end')).toBe(`url(#${arrowId})`);
    expect(svg.textContent).toContain('7');
  });

  it('el arco de comparación lleva «=?»', () => {
    const svg = draw(<CompareLink from={{ x: 10, y: 50 }} to={{ x: 90, y: 50 }} />);
    expect(svg.querySelector('[data-compare]')?.textContent).toBe('=?');
  });
});

describe('Legend', () => {
  it('muestra el nombre en español de cada estado, en el orden dado', () => {
    render(<Legend states={['current', 'frontier', 'accepted']} />);
    const items = screen.getAllByRole('listitem');

    expect(items.map((item) => item.querySelector('.font-bold')?.textContent)).toEqual([
      'Actual',
      'Frontera',
      'Aceptado',
    ]);
    expect(items[1]?.textContent).toContain('○');
    expect(items[0]?.textContent).toContain('Lo que se procesa en este paso');
  });

  it('sin estados no muestra nada', () => {
    const { container } = render(<Legend states={[]} />);
    expect(container.innerHTML).toBe('');
  });
});

describe('ArrayRow y TableView', () => {
  it('escribe los valores, los índices y los marcadores, juntando los que coinciden', () => {
    const svg = draw(
      <ArrayRow
        name="A"
        items={[{ value: 4 }, { value: 9, state: 'current' }, { value: 2 }]}
        pointers={[
          { index: 1, label: 'i' },
          { index: 1, label: 'm' },
          { index: 2, label: 'j' },
        ]}
      />,
    );

    expect(marks(svg, 'current')[0]?.textContent).toBe('9');
    expect(svg.querySelector('[data-pointer="i, m"]')).not.toBeNull();
    expect(svg.querySelector('[data-pointer="j"]')).not.toBeNull();
    expect(svg.textContent).toContain('A');
  });

  it('la tabla escribe sus encabezados y deja vacías las celdas con valor vacío', () => {
    const svg = draw(
      <TableView
        rowHeaders={['π']}
        columnHeaders={[0, 1, 2]}
        rows={[[{ value: 0 }, { value: 1, state: 'current' }, { value: '' }]]}
      />,
    );

    expect(svg.textContent).toContain('π');
    expect(svg.textContent).toContain('012');
    expect(marks(svg, 'current')[0]?.textContent).toBe('1');
    expect(marks(svg, 'none')[1]?.querySelector('text')).toBeNull();
  });
});

describe('TreeView y GraphView', () => {
  it('dibuja un nodo por cada nodo del árbol y una arista por cada hijo', () => {
    const svg = draw(
      <TreeView
        root={{
          id: 'r',
          label: 3,
          state: 'accepted',
          children: [
            { id: 'a', label: 3, edgeLabel: 0 },
            { id: 'b', label: 7, state: 'discarded', edgeState: 'discarded', edgeLabel: 1 },
          ],
        }}
      />,
    );

    expect(svg.querySelectorAll('circle[r]').length).toBeGreaterThanOrEqual(3);
    expect(svg.querySelectorAll('g line')).toHaveLength(2);
    expect(
      svg.querySelector('g[data-state="discarded"] line')?.getAttribute('stroke-dasharray'),
    ).toBe('6 4');
  });

  it('dibuja un bosque: todos los nodos, sin aristas entre los árboles', () => {
    const svg = draw(
      <TreeView
        forest={[
          {
            id: 'z',
            label: 2,
            children: [
              { id: 'f', label: 'f', edgeLabel: 0 },
              { id: 'e', label: 'e', edgeLabel: 1 },
            ],
          },
          { id: 'r', label: 'r', state: 'frontier' },
        ]}
      />,
    );

    expect(svg.querySelectorAll('g[data-state]').length).toBeGreaterThanOrEqual(4);
    // Solo las dos aristas del primer árbol: la raíz «r» no cuelga de nadie.
    expect(svg.querySelectorAll('g line')).toHaveLength(2);
    expect(marks(svg, 'frontier')[0]?.textContent).toBe('r');
  });

  it('el grafo dibuja sus aristas dirigidas con flecha', () => {
    const svg = draw(
      <GraphView
        nodes={[
          { id: 'a', x: 30, y: 30, label: 'a' },
          { id: 'b', x: 150, y: 30, label: 'b', state: 'current' },
        ]}
        edges={[{ from: 'a', to: 'b', directed: true, label: 4 }]}
      />,
    );

    expect(svg.querySelector('g line')?.getAttribute('marker-end')).toMatch(/^url\(#flecha/);
    expect(marks(svg, 'current')[0]?.textContent).toBe('b');
  });

  it('una arista a un nodo que no existe es un error del visualizador', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() =>
      draw(<GraphView nodes={[{ id: 'a', x: 0, y: 0 }]} edges={[{ from: 'a', to: 'z' }]} />),
    ).toThrow('nodo que no existe');
    vi.restoreAllMocks();
  });
});

describe('GridView y Points2D', () => {
  it('la rejilla dibuja los muros en tinta y el camino con borde', () => {
    const svg = draw(
      <GridView
        cells={[
          [{ state: 'accepted' }, { wall: true }],
          [{ state: 'accepted' }, { state: 'visited', label: 5 }],
        ]}
        path={[
          [0, 0],
          [1, 0],
          [1, 1],
        ]}
      />,
    );

    expect(svg.querySelectorAll('[data-wall]')).toHaveLength(1);
    expect(svg.querySelectorAll('[data-path] polyline')).toHaveLength(2);
    expect(marks(svg, 'visited')[0]?.textContent).toBe('5');
  });

  it('los puntos se dibujan con el eje y hacia arriba y el actual más grande', () => {
    const svg = draw(
      <Points2D
        width={300}
        height={200}
        points={[
          { id: 'p', x: 0, y: 0, label: 'p' },
          { id: 'q', x: 4, y: 4, label: 'q', state: 'current' },
        ]}
        segments={[{ from: 'p', to: 'q', state: 'accepted' }]}
      />,
    );
    const position = (id: string) => {
      const mark = svg.querySelector(`[data-point="${id}"] g[data-state]`) as SVGGElement;
      const [, y] = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(mark.style.transform)!.slice(1);
      return Number(y);
    };
    const radius = (id: string) =>
      Number(svg.querySelector(`[data-point="${id}"] circle`)?.getAttribute('r'));

    expect(position('q')).toBeLessThan(position('p'));
    expect(radius('q')).toBeGreaterThan(radius('p'));
    expect(marks(svg, 'accepted')[0]?.querySelectorAll('line')).toHaveLength(2);
  });
});
