# Plan técnico — 001 Plataforma y primeros 6 algoritmos

## Constitution Check (entrada)

- [x] Ninguna decisión viola un principio OBLIGATORIO.
- Excepciones justificadas: ninguna.
- Notas:
  - La música de los videos es un recurso de terceros, pero va autoalojada y con licencia
    registrada (principio 6, RNF-8).
  - React solo se hidrata en las islas, lo que cumple el principio 10.

## Enfoque

**Sitio y contenido.** algosMATCOM es un sitio estático generado con **Astro**. Cada algoritmo es
una carpeta autocontenida en `src/algorithms/<slug>/`. Su `index.mdx` aporta la prosa y la ficha
(frontmatter validado con Zod) e incrusta una o varias **islas de React** (`Demo.tsx`) con el
reproductor interactivo. Las páginas, el catálogo y los filtros se generan desde la colección de
contenido, así que añadir una carpeta basta para publicar un algoritmo (REQ-9.1).

**Reproductor.** Se toma de alg0.dev la idea que mejor funciona, los **pasos precomputados**:
`generateSteps(input)` ejecuta el algoritmo una vez y devuelve un arreglo de instantáneas
inmutables. Avanzar, retroceder y arrastrar la barra es solo cambiar un índice, lo que da el
determinismo de REQ-2.9 y el retroceso gratis. Los pasos se generan **en el cliente** porque la
entrada es editable (HU-3). Un tope de 3000 pasos y unos límites de entrada por algoritmo
garantizan RNF-2.

**Videos.** Se hacen con **Manim CE** en local. `render.ps1` renderiza, mezcla la música CC0 a
bajo volumen, comprime a ≤ 4 MB y genera la portada. Los MP4 se guardan en `public/videos/`, y CI
no necesita ni Python ni LaTeX.

## Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| Astro + TS imperativo sin React (como alg0.dev) | El reproductor tiene mucho estado compartido (paso, barra, pseudocódigo, variables, contadores y entrada). Con componentes declarativos se mantiene y se prueba mejor. |
| Generar los pasos en build (como alg0.dev) | Impide editar la entrada, que es un requisito (HU-3). |
| Generadores (`function*`) evaluados bajo demanda | Retroceder obliga a reejecutar desde el inicio. El arreglo precomputado es más simple y, con el tope de pasos, cabe en memoria. |
| D3 o una librería de grafos | Las posiciones son fijas o se calculan a mano; las primitivas SVG propias son pequeñas y controlables. |
| Renderizar los videos en CI | Exige Python, Cairo, Pango, LaTeX y ffmpeg en CI: lento y frágil. Los videos cambian poco. |
| Git LFS para los videos | GitHub Pages no sirve bien LFS desde el repo; con ≤ 4 MB por video no hace falta. |
| pnpm | No está instalado; npm basta. |

## Arquitectura

```
src/
├── algorithms/<slug>/          # un algoritmo = una carpeta (REQ-9.1)
│   ├── index.mdx               # ficha (frontmatter) + prosa + <Demo client:visible/>
│   ├── algorithm.ts            # implementación pura + generateSteps(input): Step<S>[]
│   ├── algorithm.test.ts       # oráculo + invariantes + tope de pasos
│   ├── pseudocode.ts           # PseudocodeLine[] con ids estables
│   ├── implementation.py       # Python con doctests (pestaña)
│   ├── input.ts                # validación, límites, aleatorio y peor caso de la entrada
│   ├── Visualizer.tsx          # (props: {step}) → SVG del estado
│   └── Demo.tsx                # isla: AlgorithmPlayer + Visualizer + InputPanel
├── core/                       # motor; no conoce ningún algoritmo (principio 4)
│   ├── steps.ts                # Step<S>, StepRecorder<S>, StepLimitError
│   ├── usePlayback.ts          # índice, reproducir, velocidad, saltos a fase
│   └── useKeyboard.ts          # ← → Espacio Inicio Fin (fuera de campos de texto)
├── components/
│   ├── player/                 # AlgorithmPlayer, Controls, Timeline, Narration, PseudocodePanel,
│   │                           #   VariablesPanel, Counters, CodeTabs, InputPanel
│   ├── svg/                    # ArrayRow, TableView, GraphView, TreeView, GridView, Points2D,
│   │                           #   StateMark, Legend, patrones (rayado)
│   ├── content/                # Proof, Complexity, LowerBound, Callout, Quiz, ComplexityPlot,
│   │                           #   Compare, ManimVideo, References
│   └── layout/                 # Header, Footer, ThemeToggle, Breadcrumbs, AlgorithmCard, Filters
├── content.config.ts           # colección "algoritmos" (glob '*/index.mdx') + esquema Zod
├── lib/taxonomy.ts             # áreas, paradigmas, técnicas: slug, nombre, descripción
├── lib/url.ts                  # withBase(path)
├── styles/palette.json         # fuente única de la paleta
├── styles/global.css           # Tailwind v4 + @theme sobre las variables CSS
├── layouts/BaseLayout.astro    # <html lang="es">, tokens desde palette.json, script de tema
└── pages/
    ├── index.astro             # catálogo + filtros (REQ-1.1, 1.2, 1.5)
    ├── algoritmos/[slug].astro # plantilla de página (REQ-4.1, 4.7)
    ├── areas/[area].astro      # REQ-1.3
    ├── paradigmas/[p].astro
    ├── tecnicas/[t].astro
    └── acerca.astro            # créditos (RNF-8)
manim/
├── requirements.txt            # manim==<versión fijada>
├── estilo.py                   # lee ../src/styles/palette.json; fuentes, cortinilla
├── scenes/<slug>.py
├── musica/                     # pistas CC0 + CREDITOS.md (origen y licencia)
└── render.ps1                  # render → mezcla de música → H.264 ≤ 4 MB → portada .webp
public/videos/<slug>.mp4, <slug>.webp
.github/workflows/deploy.yml    # npm ci → test → check → build → deploy-pages
```

Flujo de una página de algoritmo:

```
index.mdx ──(build)──► [slug].astro ──► HTML estático: ficha, prosa, KaTeX, Python (Shiki)
    │
    └─ <Demo client:visible> ──(cliente)──► generateSteps(input) ──► Step<S>[]
                                    usePlayback(index) ──► Visualizer(step) + paneles
```

## Modelo de datos — ficha del algoritmo (frontmatter)

```yaml
title: "Knuth-Morris-Pratt (KMP)"     # obligatorio
summary: "Busca un patrón en un texto sin retroceder nunca en el texto."  # obligatorio
area: cadenas                          # obligatorio; debe existir en taxonomy.ts
paradigms: [preprocesamiento]          # ≥ 1; deben existir
techniques: [amortizado, adversario]   # ≥ 1; deben existir
cost:
  time: "\\Theta(n + m)"               # obligatorio (LaTeX); peor caso
  timeNote: "peor caso"                # opcional: mejor/promedio/esperado/amortizado
  space: "\\Theta(m)"                  # obligatorio
lowerBound:
  bound: "\\Omega(n + m)"              # obligatorio
  model: "cualquier algoritmo que lea la entrada"  # obligatorio
  optimal: true                        # obligatorio
video:                                 # obligatorio en v1
  src: kmp.mp4
  poster: kmp.webp
  seconds: 75
difficulty: intermedio                 # opcional: introductorio | intermedio | avanzado
order: 1                               # opcional: orden en el catálogo
related: [rabin-karp]                  # opcional
draft: false                           # opcional (REQ-9.3)
```

El `slug` es el nombre de la carpeta. El esquema Zod valida los tipos y que los valores de área,
paradigma y técnica existan en `taxonomy.ts`. Si algo falla, la construcción se detiene con el
nombre del algoritmo y el campo que falta (REQ-9.2).

## Contratos de interfaz

```ts
// core/steps.ts
export interface Step<S> {
  state: S;                                   // instantánea inmutable
  line: string | null;                        // id de PseudocodeLine activa
  narration: string;                          // qué pasa y por qué (es)
  vars?: Record<string, string | number | boolean | null>;
  counters?: Record<string, number>;          // acumulados hasta este paso
  phase?: string;                             // nombre de la fase que empieza o sigue
}
export type GenerateSteps<I, S> = (input: I) => readonly Step<S>[];
export class StepRecorder<S> {               // guarda cada paso con structuredClone + congelado
  constructor(opts?: { maxSteps?: number });  // profundo; lanza StepLimitError > maxSteps
  push(step: Step<S>): void;                  // (por defecto 3000). El estado debe ser datos:
  readonly steps: readonly Step<S>[];         // sin funciones ni instancias de clases
}

// pseudocode.ts de cada algoritmo
export interface PseudocodeLine { id: string; text: string; indent: number }

// input.ts de cada algoritmo
export interface InputSpec<I> {
  initial: I;                                         // el ejemplo de la intuición
  parse(raw: string): { ok: true; value: I } | { ok: false; error: string };  // REQ-3.4
  limits: string;                                     // texto del límite (REQ-3.3)
  random(seed?: number): I;                           // REQ-3.2
  worstCase?(n: number): I;                           // REQ-3.2
}

// components/player/AlgorithmPlayer.tsx
interface AlgorithmPlayerProps<I, S> {
  generate: GenerateSteps<I, S>;
  input: InputSpec<I>;
  pseudocode: PseudocodeLine[];
  Visualizer: (p: { step: Step<S> }) => JSX.Element;
  legend: StateName[];               // estados que usa este algoritmo (guía visual §3)
  python?: React.ReactNode;          // slot: HTML de Shiki renderizado en build (REQ-2.8)
}
```

Para incrustarlo en el MDX:

```mdx
<Demo client:visible><Code slot="python" code={py} lang="python" /></Demo>
```

`py` se importa con `?raw`, así el resaltado de Python se hace en build y no envía Shiki al
cliente.

## Manejo de errores

| Situación | Detección | Respuesta | Visibilidad |
|---|---|---|---|
| Entrada inválida | `InputSpec.parse` devuelve `ok: false` | No se regenera; se conserva la ejecución anterior | Mensaje junto al campo (REQ-3.4) |
| Entrada mayor que el límite | `parse` | Igual que la inválida, indicando el límite | Mensaje (REQ-3.3) |
| Se supera el tope de pasos | `StepLimitError` | Se conserva la ejecución anterior | Mensaje "prueba con una entrada más pequeña" |
| Excepción inesperada en `generateSteps` | try/catch en `AlgorithmPlayer` | Se conserva la ejecución anterior | Mensaje genérico + `console.error` |
| Ficha incompleta o taxonomía inexistente | Zod en build | La construcción falla | Log de CI (REQ-9.2) |
| Prueba fallida | CI | No se publica; sigue la versión anterior (REQ-9.5) | Log de CI |
| El video no carga | evento `error` de `<video>` | Se mantienen la portada y el resumen | Resumen visible (REQ-5.4) |
| Sin JavaScript | la isla no hidrata | El HTML estático muestra un aviso en `<noscript>` | Aviso en el lugar de la demo |

## Estrategia de pruebas

- **Unitarias (Vitest):**
  - `core/`: clonado y tope de `StepRecorder`; navegación y límites de `usePlayback`;
    teclado ignorado en campos.
  - Contraste de `palette.json`: una prueba recalcula los ratios de `docs/guia-visual.md` y
    falla si bajan del mínimo.
- **Por algoritmo (Vitest):** lo que exige la constitución:
  - oráculo con al menos 100 entradas con semilla, más los casos borde;
  - el estado final de los pasos coincide con la implementación;
  - invariantes en cada paso;
  - el peor caso permitido no supera el tope;
  - `parse` rechaza las entradas inválidas.
- **Python:** `python -m doctest` sobre cada `implementation.py`, también en CI con
  `actions/setup-python`.
- **Build:** `astro check` y `astro build`. Cubren el esquema de contenido, los tipos y los
  enlaces generados.
- **Manual (navegador):** en cada página, recorrer pasos, usar el teclado, editar la entrada, ver
  el video, revisar claro, oscuro y 360 px, y pasar Lighthouse (REQ-8.6) en la fase G.

## Riesgos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Manim no instala en Python 3.13 en Windows | Bloquea la fase D | venv propio con versión fijada; si falla, Python 3.12 con el lanzador `py`. |
| Videos con música por encima de 4 MB | REQ-5.5 | Audio AAC a 64 kbps en mono y CRF ~28; `render.ps1` comprueba el tamaño y falla si se pasa. |
| Rutas rotas por la subruta de Pages | Enlaces 404 | `withBase()` obligatorio; revisión con `astro preview`; `base` en un solo sitio. |
| Islas de React demasiado pesadas | RNF-1 | `client:visible`, primitivas propias y comprobación del tamaño del bundle en la fase G. |
| Afirmaciones teóricas erróneas | Credibilidad | Referencia obligatoria; revisión del usuario en el corte vertical de KMP. |
| Alcance grande | Retrasos | Corte vertical con KMP y la plantilla validada antes de replicar. |

## Constitution Check (salida)

- [x] Revisado de nuevo tras escribir el plan completo.
- [x] Ningún módulo de `core/` ni de `components/player/` importa nada de `src/algorithms/`
  (principio 4). Se vigila con una regla de ESLint (`no-restricted-imports`) en la fase A.
