import { createContext, useContext, useId, type ReactNode } from 'react';

/** Identificadores de los `<defs>` de una figura, para usarlos con `url(#…)`. */
export interface FigureDefs {
  /** Patrón rayado del estado «visitado» (guía visual §3). */
  hatchId: string;
  /** Punta de flecha de las aristas dirigidas. */
  arrowId: string;
}

const FigureContext = createContext<FigureDefs | null>(null);

/**
 * Identificadores de los `<defs>` de la figura que contiene al componente. Cada figura tiene los
 * suyos, así varias demos en la misma página no se pisan.
 */
export function useFigureDefs(): FigureDefs {
  const defs = useContext(FigureContext);
  if (defs === null) throw new Error('Las primitivas SVG deben ir dentro de un <Figure>.');
  return defs;
}

/** Props de `Figure`. */
export interface FigureProps {
  /** Ancho del sistema de coordenadas (viewBox) y ancho máximo en pantalla, en px. */
  width: number;
  /** Alto del sistema de coordenadas. */
  height: number;
  /** Descripción breve para lectores de pantalla. */
  label: string;
  /** Primitivas que se dibujan. */
  children: ReactNode;
}

/**
 * Lienzo SVG de una visualización: escala al ancho disponible sin pasar de su tamaño natural,
 * define el patrón rayado y la punta de flecha, y se anuncia como imagen con su descripción.
 */
export default function Figure({ width, height, label, children }: FigureProps) {
  const base = useId().replace(/[^\w-]/g, '');
  const defs: FigureDefs = { hatchId: `rayado${base}`, arrowId: `flecha${base}` };

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className="mx-auto block h-auto w-full font-sans"
      style={{ maxWidth: `${width}px` }}
    >
      <defs>
        <pattern
          id={defs.hatchId}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="6" stroke="var(--state-visited-on)" strokeWidth="2" />
        </pattern>
        <marker
          id={defs.arrowId}
          viewBox="0 0 10 10"
          refX="10"
          refY="5"
          markerWidth="10"
          markerHeight="10"
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          <path d="M0 0L10 5L0 10z" fill="var(--line-strong)" />
        </marker>
      </defs>
      <FigureContext.Provider value={defs}>{children}</FigureContext.Provider>
    </svg>
  );
}
