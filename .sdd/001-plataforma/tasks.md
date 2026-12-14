# Tareas — 001 Plataforma y primeros 6 algoritmos

Leyenda: `[P]` se puede hacer en paralelo con las tareas de su fase · `(dep: Tnn)` depende de otra
tarea · **🧑 usuario** es una acción que solo puede hacer el usuario. Cada fase termina en un punto
de corte con su descripción de commit.

## Fase A — Cimientos → commit 2

- [x] **🧑 usuario** — Renombrar el repo a `algos-visualizer` en GitHub (Settings → General →
  Repository name) y actualizar el remoto con `git remote set-url origin
  https://github.com/ronaldcbmtnz/algos-visualizer.git`.
- [x] **🧑 usuario** — Activar Pages con la fuente "GitHub Actions" (Settings → Pages). Necesario
  antes de T08.
- [x] T01 — Inicializar Astro + React + MDX + TypeScript estricto en la raíz, con `alg0.dev/`
  excluido de tsconfig, linter, formateador y pruebas · cubre: — · hecho cuando: `npm run dev`
  sirve una página y `npm run check` pasa.
- [x] T02 — Prettier y ESLint, con una regla `no-restricted-imports` que impide que `core/` y
  `components/player/` importen de `algorithms/` · cubre: REQ-9.1 · hecho cuando: `npm run lint`
  pasa y un import prohibido de prueba falla (la regla cubre también `components/svg/`) · (dep: T01) [P]
- [x] T03 — Vitest con una prueba de humo · cubre: — · hecho cuando: `npm run test` en verde ·
  (dep: T01) [P]
- [x] T04 — `palette.json` → variables CSS → `@theme` de Tailwind, más una prueba de contraste
  WCAG sobre la paleta · cubre: REQ-8.3 · hecho cuando: la prueba de contraste está en verde con
  los valores de `docs/guia-visual.md` · (dep: T03)
- [x] T05 — `BaseLayout`:
  - `lang="es"` y fuentes autoalojadas;
  - tema claro por defecto, con conmutador persistente y sin parpadeo;
  - foco visible y enlace "Saltar al contenido";
  - título `X · algosMATCOM`.

  Cubre: REQ-8.1, REQ-8.5, RNF-3, RNF-6, RNF-7 · hecho cuando: el tema se recuerda al recargar
  sin parpadeo y la pestaña Red no muestra ninguna petición a terceros · (dep: T04)
- [x] T06 — KaTeX en build (plugin propio para Sätteri, el procesador Markdown de Astro 7, con KaTeX 0.19; CSS autoalojado) · cubre: REQ-4.6 ·
  hecho cuando: una fórmula de prueba se ve con JavaScript desactivado · (dep: T01) [P]
- [x] T07 — `base: '/algos-visualizer'` y la función `withBase()` · cubre: RNF-5 · hecho cuando:
  todos los enlaces funcionan en `npm run preview` · (dep: T05)
- [x] T08 — Workflow de Pages: `npm ci` → pruebas → doctests de Python → `check` → `build` →
  despliegue · cubre: REQ-9.4, REQ-9.5, RNF-5 · hecho cuando: la página "en construcción"
  responde en la URL pública y una prueba rota impide el despliegue · (dep: T03, T07, 🧑)
  - Evidencia (2026-12-07, commit `cedbeea`):
    - La ejecución #1 en `ronald_feature` solo verificó (la publicación quedó en 0 s, sin
      artefacto).
    - La ejecución #2 en `main` verificó y publicó.
    - El sitio responde en `https://ronaldcbmtnz.github.io/algos-visualizer/`: recursos en 200
      bajo la ruta base, ninguna petición a terceros y ningún error en consola.
    - Una prueba rota impide publicar por construcción: el trabajo "Publicar" tiene
      `needs: verificar`. No se ha forzado un fallo real.
- [x] T09 — Completar la sección "Comandos" de `CLAUDE.md` · cubre: — · (dep: T08)

## Fase B — Motor del reproductor → commit 3

- [x] T10 — `core/steps.ts`: `Step`, `StepRecorder` (clonado profundo, tope de 3000 pasos) y
  `StepLimitError`, con pruebas · cubre: REQ-2.9, RNF-2 · hecho cuando: las pruebas de
  inmutabilidad y del tope pasan.
  - Clona con `structuredClone` y congela cada paso en profundidad (decidido con el usuario el
    2026-12-07), así que mutar un paso grabado lanza `TypeError`.
- [x] T11 — `usePlayback`, con pruebas:
  - siguiente y anterior con límites;
  - reproducir con 4 velocidades y pausa al llegar al final;
  - saltar a una fase;
  - limpiar el temporizador al desmontar.

  Cubre: REQ-2.2, REQ-2.4, REQ-2.7 · hecho cuando: las pruebas pasan · (dep: T10)
  - Decidido con el usuario el 2026-12-08: velocidades 0,5×, 1×, 2× y 4× con 1× = 800 ms por
    paso (guía visual §6); reproducir en el último paso vuelve al inicio; navegar a mano pausa
    la reproducción. Si cambian los pasos, vuelve al primero y se pausa.
- [x] T12 — `useKeyboard` (← → Espacio Inicio Fin; ignorado en campos de texto), con pruebas ·
  cubre: REQ-2.6 · (dep: T11)
  - Decidido con el usuario el 2026-12-08: los atajos solo actúan con el foco dentro del
    reproductor, así Espacio, Inicio y Fin siguen desplazando la página y con dos demos solo se
    mueve una. Las teclas se dejan a los campos, a los controles con navegación propia
    (pestañas, radios, la barra) y, para Espacio, a los botones.
- [x] T13 — `Controls` y `Timeline`, con marcas de fase y "Paso k de N" · cubre: REQ-2.2, REQ-2.3,
  REQ-2.4, REQ-2.7, REQ-8.5 · (dep: T11)
  - Los botones de un extremo usan `aria-disabled` y no `disabled`, para no perder el foco (y
    con él los atajos). La barra es un deslizador nativo; las fases, botones bajo ella.
- [x] T14 — `Narration` (`aria-live`), `PseudocodePanel` (resalta la línea por id),
  `VariablesPanel` y `Counters` · cubre: REQ-2.5, REQ-2.10 · (dep: T10) [P]
  - Decidido con el usuario el 2026-12-08: las palabras clave se marcan a mano con `**…**`. La
    línea activa lleva fondo «pista», una flecha ▶ y `aria-current`.
- [x] T15 — `CodeTabs`: pestañas "Pseudocódigo" y "Python" (Python llega como slot ya resaltado
  en build) · cubre: REQ-2.8 · (dep: T14)
- [x] T16 — `InputPanel` genérico sobre `InputSpec`:
  - confirmar la entrada, con los errores junto al campo;
  - botones Aleatorio, Peor caso y Restaurar;
  - al cambiar la entrada, la reproducción se detiene.

  Cubre: REQ-3.1 a REQ-3.5 · (dep: T11) [P]
  - Decidido con el usuario el 2026-12-08: la entrada tiene campos con nombre. El contrato
    `InputSpec` de `plan.md` gana `fields` y `format`, y `worstCase()` ya no recibe tamaño.
- [x] T17 — `AlgorithmPlayer`: compone los paneles y maneja los errores (tope de pasos,
  excepción). Diseño en dos columnas o apilado · cubre: REQ-2.1, REQ-2.5, REQ-8.2 · (dep:
  T13–T16)
- [x] T18 — Primitivas SVG:
  - `StateMark` (color + señal), `Legend` y el patrón rayado;
  - `ArrayRow`, `TableView`, `TreeView`, `GraphView`, `GridView`, `Points2D`;
  - transiciones, respetando el movimiento reducido.

  Cubre: REQ-8.3, REQ-8.4 · (dep: T04) [P]
  - Además: `Figure` (lienzo con sus patrones), `Edge`, `CompareLink` (arco «=?») y
    `geometry.ts`.
- [x] T19 — Demo de juguete en borrador, no publicada ("máximo de un arreglo"), con pruebas, en
  `/dev/reproductor/` · cubre: — · hecho cuando: el recorrido completo funciona con ratón y con
  teclado · (dep: T17, T18)
  - Evidencia (2026-12-08): pruebas automáticas del recorrido con ratón y teclado, y revisión en
    el navegador a 1024 px y 360 px, en tema claro y oscuro, sin errores en la consola ni
    desplazamiento horizontal. El build no genera `/dev/` (solo existe con `npm run dev`).

## Fase C — Contenido y taxonomía → commit 4

- [x] T20 — `lib/taxonomy.ts`: áreas, paradigmas y técnicas, cada una con slug, nombre y
  descripción · cubre: REQ-1.3 [P]
  - Aprobada por el usuario el 2026-12-08: 6 áreas, 6 paradigmas y 8 técnicas, al menos una por
    algoritmo de la v1.
- [x] T21 — `content.config.ts`: la colección "algoritmos" con el esquema Zod de la ficha
  (`plan.md`), excluyendo los borradores · cubre: REQ-9.1, REQ-9.2, REQ-9.3 · hecho cuando: una
  ficha incompleta hace fallar el build con un mensaje claro · (dep: T20)
  - Decidido con el usuario el 2026-12-08: el video es obligatorio para publicar y opcional en
    los borradores.
  - Evidencia (2026-12-08): una ficha sin `summary` y con `area: texto` hace fallar el build con
    «algoritmos → prueba-rota … summary: Falta el resumen de una línea (summary). area: «texto»
    no es un área de la taxonomía. Valores posibles: …».
- [x] T22 — Componentes de contenido: `Proof` (plegada, funciona sin JS), `Complexity`,
  `LowerBound`, `Callout` y `References` · cubre: REQ-4.2 a REQ-4.5 [P]
  - Decidido con el usuario el 2026-12-08: citas autor-año con `<Cite>`, enlazadas a su entrada
    en `<References>`. Las fórmulas de la ficha se renderizan con KaTeX en build y un TeX
    inválido rompe el build.
- [x] T23 — Plantilla `algoritmos/[slug].astro`: ficha resumen, índice de secciones y prosa ·
  cubre: REQ-4.1, REQ-4.7, REQ-1.4 · (dep: T21, T22)
  - Decidido con el usuario el 2026-12-09: el build comprueba que estén las 10 secciones
    obligatorias con su título exacto y en orden (`lib/sections.ts`); en un borrador solo avisa.
  - La prosa va en una columna de 70 caracteres y las demos la rompen hasta 1100 px
    (`.prosa-algoritmo`, una rejilla, en `global.css`).
- [x] T24 — `Quiz`: pide una respuesta antes de corregir y muestra la explicación · cubre:
  REQ-7.1, REQ-7.2 [P]
  - Decidido con el usuario el 2026-12-08: Astro con un script pequeño (`quiz.ts`). Sin JS se
    ven las preguntas y la explicación queda en un desplegable. El build falla si hay menos de 3
    o más de 5 preguntas, o si la respuesta correcta no es una de las opciones.
- [x] T25 — `ComplexityPlot` (experimento) y `Compare` (lado a lado) · cubre: REQ-6.1, REQ-6.2 ·
  (dep: T17) [P]
  - Decidido con el usuario el 2026-12-08: el experimento se calcula en el navegador y el
    estudiante elige la familia de entradas; la comparación usa dos reproductores
    independientes con la misma entrada y una tabla con los contadores finales.
  - La medida es la única serie de datos y la teoría, una línea de referencia neutra y
    discontinua: el validador de paleta rechaza el gris como segunda serie categórica.
  - Evidencia (2026-12-08): demo en `/dev/reproductor/` revisada en el navegador a 534 px y a
    1280 px, en claro y en oscuro, con ratón y teclado.
- [x] T26 — Portada: catálogo de tarjetas con filtros combinables y estado vacío con "Quitar
  filtros" · cubre: REQ-1.1, REQ-1.2, REQ-1.5 · (dep: T21)
  - Decidido con el usuario el 2026-12-09: Astro con un script pequeño (`catalog-filter.ts`);
    sin JS se ven todas las tarjetas. Los filtros combinan con «o» dentro de una categoría y con
    «y» entre categorías (aclaración añadida a la spec).
- [x] T27 — Páginas de área, paradigma y técnica (solo las que tienen al menos un algoritmo), más
  la navegación de cabecera · cubre: REQ-1.3, REQ-1.4 · (dep: T21)
  - Decidido con el usuario el 2026-12-09: la cabecera lleva Catálogo, Áreas, Paradigmas,
    Técnicas y Acerca de, con páginas índice para cada categoría. Las tres categorías comparten
    las rutas `[kind]/index.astro` y `[kind]/[slug].astro`.
- [x] T28 — Página "Acerca de": propósito, autoría, referencias y créditos de terceros · cubre:
  RNF-8 [P]
  - Autoría con los nombres del equipo, aportados por el usuario el 2026-12-09
    (`lib/credits.ts`).
  - Evidencia del bloque 3 (2026-12-09): con fichas temporales, el build generó las páginas de
    los algoritmos y solo las de taxonomía con algoritmos; una sección obligatoria ausente rompió
    el build nombrándola. Revisado en el navegador a 360, 534 y 1280 px, en claro y en oscuro,
    sin desplazamiento horizontal. Las fichas temporales se borraron.
- [x] T29 — `docs/como-agregar-algoritmo.md` y una carpeta plantilla `src/algorithms/_plantilla/`
  en borrador · cubre: REQ-9.1 · (dep: T23)
  - Decidido con el usuario el 2026-12-09: la plantilla es la demo del máximo de T19, movida de
    `src/dev/maximo/` y completada con su `index.mdx` (las 10 secciones obligatorias, en
    borrador). Funciona y tiene pruebas, así que no se queda desfasada: `plantilla.test.ts`
    comprueba su ficha y sus secciones, y `npm run test:py` sus doctests.

## Fase D — Pipeline Manim → commit 5

- [x] T30 — Crear `manim/` con su venv, `requirements.txt` con la versión fijada y comprobación
  de la instalación · cubre: REQ-5.1 · hecho cuando: `manim checkhealth` pasa.
  - Manim CE 0.22.1 en Python 3.13 (no hizo falta bajar a 3.12). `checkhealth` pasa con el venv
    en el PATH; `render.ps1` usa `python -m manim`, así que no hace falta activarlo.
- [x] T31 — `estilo.py`: paleta desde `palette.json`, fuentes y cortinilla "algosMATCOM" · cubre:
  REQ-5.1, RNF-7 · (dep: T30, T04)
  - Decidido con el usuario el 2026-12-10: fuentes TTF oficiales (repositorio de Google Fonts,
    OFL) en `manim/fuentes/`, porque los woff2 de la web son subconjuntos sin `←`, `≠`…
  - Además de lo pedido: `Cell` y `CellRow` con las mismas señales de estado que `StateMark`,
    `compare_link`, `pointer`, `legend`, `highlight` y la escena base `AlgosScene` (portada,
    narración en pantalla con tiempo de lectura y cortinilla con el logotipo del favicon).
- [x] T32 — **🧑 usuario** elige y descarga una o varias pistas CC0 (yo propongo fuentes);
  quedan registradas en `manim/musica/CREDITOS.md` · cubre: REQ-5.6, RNF-8 [P]
  - Elegida por el usuario el 2026-12-10: «Calm Track» de pmiller (OpenGameArt, CC0), versión en
    bucle. Registrada en `CREDITOS.md` y en `THIRD_PARTY` (página «Acerca de»).
- [x] T33 — `render.ps1`:
  - render a 720p30;
  - mezcla de la música a unos −24 LUFS, con fundidos;
  - codificación H.264 + AAC;
  - falla si el resultado supera 4 MB;
  - genera la portada `.webp`.

  Cubre: REQ-5.5, REQ-5.6 · (dep: T31, T32)
  - Además: falla si el video no dura de 30 a 90 s o si la pista no está en `CREDITOS.md`;
    recodifica con CRF 28 → 31 → 34 antes de rendirse; mide el volumen final (EBU R128); imprime
    el bloque `video:` de la ficha; `-Quick` hace borradores a 480p15 sin tocar `public/`.
- [x] T34 — `ManimVideo.astro`: `preload="none"`, portada, resumen, respaldo si falla la carga y
  tarjeta en modo oscuro · cubre: REQ-5.2, REQ-5.3, REQ-5.4 · (dep: T22)
  - El resumen es el contenido del componente y describe el video (`aria-describedby`). Sin
    `video` en la ficha dibuja un hueco con aviso; si falta el MP4 o la portada, rompe el build.
- [x] T35 — Escena de prueba y `docs/guia-manim.md` · cubre: — · hecho cuando: el video de
  prueba se ve en una página borrador · (dep: T33, T34)
  - Decidido con el usuario el 2026-12-10: la escena de prueba es el video real de la plantilla
    (`manim/scenes/maximo.py`, modelo para los demás videos).
  - Evidencia (2026-12-10): `render.ps1 maximo` dio 46 s, 0,84 MB y −24,4 LUFS. En la página
    borrador solo se descarga la portada hasta pulsar reproducir; se reproduce a 1280×720 con
    audio; con una fuente rota aparece el aviso y quedan portada y resumen. Revisado a 360 y
    1280 px, en claro y en oscuro, sin desplazamiento horizontal.

## Fase E — Corte vertical: KMP → commit 6

- [x] T36 — `algorithm.ts`: tabla π, KMP y búsqueda ingenua; `generateSteps` con fases y
  contadores. Pruebas: oráculo, invariantes y tope de pasos · cubre: REQ-2.9 · hecho cuando: las
  pruebas pasan.
  - Forma con una comparación por vuelta en los dos bucles (`Prefijo` y `KMP`), así vueltas y
    comparaciones son lo mismo y el potencial 2i − q da ≤ 2n directamente. Cada comparación son
    dos pasos: la pregunta («comparando» con «=?») y su consecuencia.
  - Invariante probado en cada paso: P[0..q − 1] = T[i − q..i − 1] y todo prefijo más largo que
    termine en i − 1 ya no se puede alargar con T[i] (no se pierde ninguna aparición).
- [x] T37 — `input.ts`, `pseudocode.ts` e `implementation.py` con doctests · cubre: REQ-2.8,
  REQ-3.1 a REQ-3.4 · (dep: T36)
- [x] T38 — `Visualizer` y `Demo` (texto y patrón alineados, arco de comparación, tabla π), más
  la demo de comparación con la búsqueda ingenua · cubre: REQ-2.1, REQ-6.1 · (dep: T37)
- [x] T39 — `index.mdx`: las 15 secciones, con referencias, quiz y experimento · cubre: REQ-4.1 a
  REQ-4.7, REQ-6.2, REQ-7.1 · (dep: T38)
  - Las apariciones ya encontradas llevan el fondo de marcador «pista» detrás del texto (su único
    uso según la guía visual); la celda de π consultada, también.
- [x] T40 — Escena Manim, video y resumen · cubre: REQ-5.1 a REQ-5.6 · (dep: T35) [P]
  - Evidencia (2026-12-11): `public/videos/kmp.mp4`, 83 s y 1,59 MB, música a −23,4 LUFS; página
    publicada (`draft: false`) revisada con `npm run preview` en claro, oscuro y 375 px.
- [x] T41 — **🧑 usuario** revisa la página de KMP; con sus comentarios ajusto las guías y la
  plantilla · cubre: — · hecho cuando: el usuario aprueba la plantilla.
  - Aprobada por el usuario el 2026-12-11 sin cambios: la página de KMP queda como modelo.

## Fase F — Resto de la v1 → commits 7 a 11

Cada tarea entrega lo mismo que T36–T40 para su algoritmo y cubre los mismos requisitos.

- [x] T42 — Envolvente convexa: Andrew/Graham + Jarvis, con entrada de puntos por clic ·
  (dep: T41)
  - Cadena monótona de Andrew en la demo; Jarvis en la comparación (Θ(n·h): 224 giros frente a
    40 con 16 puntos en posición convexa). Experimento: comparaciones al ordenar más giros
    frente a n·log₂ n. Cota Ω(n log n) por reducción desde ordenamiento (parábola).
  - Entrada por clic: el reproductor y `Compare` ganan una prop genérica `editor`
    (`InputEditorProps`, `plan.md`); el motor sigue sin conocer ningún algoritmo.
  - Evidencia (2026-12-11): 31 pruebas propias (oráculo de fuerza bruta, invariante por paso,
    editor); video de 63 s y 1,12 MB; revisado en el navegador con clic, en escritorio y 375 px.
- [x] T43 — Huffman · (dep: T41)
  - Decidido con el usuario el 2026-12-11: entrada de texto (hasta 40 caracteres y 10 símbolos
    distintos); ejemplo «ferrocarril» (31 bits frente a 88 en ASCII y 33 con código fijo);
    Shannon-Fano en la comparación (32 bits con el mismo texto), y `TreeView` gana bosques
    (`forest`, con `layoutForest` en `geometry.ts`) para dibujar la cola de árboles.
  - Cotas con su modelo: en bits, la entropía (mH ≤ B < m(H + 1) con dos o más símbolos); en
    tiempo, Ω(n log n) si las frecuencias solo se comparan (la «oruga» de pesos 2ᵏ revela el
    orden), pero con un texto se ordenan por conteo y dos colas dan Θ(m). La ficha da la primera.
  - Correctitud por intercambio (Lema 1), subestructura óptima (Lema 2) e inducción con
    terminación; el Lema 3 acota las comparaciones del montículo. Las pruebas usan un oráculo
    por la desigualdad de Kraft y comprueban cada dato concreto que afirma la página.
  - Video: las hojas van desde el principio en el orden del árbol final; así cada fusión une dos
    vecinos y nada se cruza (regla nueva en `guia-manim.md`).
  - Evidencia (2026-12-11): 37 pruebas propias y 3 de bosques (`layoutForest` y `TreeView`), 6
    doctests; video de 63 s y 1,17 MB, música a −23,9 LUFS; revisado en el navegador en claro,
    oscuro y 360 px; el build publica la página.
- [x] T44 — A*, comparando heurísticas · (dep: T41)
  - Decidido el 2026-12-12: rejilla ortogonal de costo 1; h = 0, Manhattan, euclídea y Chebyshev;
    se comparan el costo del camino y las casillas expandidas.
  - Revisado y rehecho el 2026-12-12: ejemplo de 5 × 7 con un muro en medio (13 casillas con
    Manhattan y 30 con h = 0); muros con clic (`editor`); comparación lado a lado con Dijkstra;
    la heurística se puede escribir como «h = 0» o «Euclídea», que antes se rechazaban.
  - Teoría: consistente ⇒ admisible, g definitivo al salir de la frontera, y terminación. Costo
    con montículo, como el Python. Dos cotas: Ω(V) por adversario y la eficiencia óptima de
    Dechter y Pearl; la ficha da la primera.
  - Evidencia (2026-12-12): 34 pruebas propias (BFS como oráculo en 150 mapas, con y sin camino;
    f no decreciente, g mínima al expandir y conjunto expandido exacto), 6 doctests; video de
    59 s y 1,36 MB; revisado en el navegador en escritorio y a 360 px.
- [x] T45 — Minimax con poda α-β, con interruptor del orden de los hijos · (dep: T41)
  - Decidido con el usuario el 2026-12-11: entrada «b y hojas» (árbol uniforme de hasta 16
    hojas); el interruptor son dos botones («Mejor/Peor jugada primero») hechos con la prop
    `editor`, sin tocar el motor; técnicas recurrencias y adversario; ejemplo propio de 8 hojas
    (5, 2, 8, 1, 4, 3, 9, 6), ya en el mejor orden, cuya poda en C se salta el 9.
  - Forma «fail-soft»: la página demuestra su propiedad (exacto dentro de la ventana, cota fuera)
    y su terminación (correctitud parcial más terminación, como en el curso), y una prueba
    comprueba la propiedad con ventanas al azar. El mejor caso de Knuth y Moore se deduce con
    recurrencias y se prueba exacto; la cota Ω(b^d) va por adversario.
  - Hallazgo de las pruebas: con el peor orden y hojas distintas no hay poda hasta 3 niveles,
    pero desde 4 pueden quedar podas profundas (α heredado de la raíz); va en «Errores comunes».
  - `manim/estilo.py` gana `Node`, `tree_edge` y `layout_tree` (también para Huffman), y `text()`
    toma de JetBrains Mono las letras griegas que no trae Atkinson (salían como cajas).
  - Evidencia (2026-12-11): 42 pruebas propias, 6 doctests; video de 73 s y 1,32 MB, música a
    −23,6 LUFS; revisado en el navegador en claro, oscuro y 360 px; el build publica la página y
    las de teoría de juegos, ramificación y poda y recurrencias.
- [x] T46 — Miller-Rabin, con mapa de testigos · (dep: T41)
  - Revisado y rehecho el 2026-12-12: el ejemplo pasa de 2047 (s = 1: nunca se elevaba al
    cuadrado) a 561, de Carmichael, con la base mentirosa 50 y el testigo 2 (263, 166, 67, 1). La
    demo dibuja las bases, los bits de d y la cadena de cuadrados.
  - El mapa de testigos es una figura fija, sin JavaScript: todos los impares de 5 a 49 con todas
    sus bases. 2047 queda como «prueba esto».
  - Teoría: un testigo es una prueba (raíces de 1), al menos la mitad de las bases son testigos
    (subgrupos, demostrado) y como mucho mienten 1/4 (Monier y Rabin, citado). Cota Ω(log n) por
    adversario con 127; AKS y tamaño de la entrada en bits.
  - Comparación y experimento con la división de prueba. `ComplexityPlot` gana la prop opcional
    `variable`, para ejes que no son n (aquí, los bits b).
  - Evidencia (2026-12-12): 34 pruebas propias (definición con `BigInt` para todas las bases hasta
    301, cota de 1/4 hasta 999), 8 doctests; video de 58 s; revisado en el navegador en claro,
    oscuro y 360 px.

## Fase G — Cierre → commit 12

- [x] T47 — Auditoría de accesibilidad: Lighthouse ≥ 95, teclado, lector de pantalla y 360 px ·
  cubre: REQ-8.2, REQ-8.3, REQ-8.5, REQ-8.6
  - Evidencia (2026-12-13), sobre las 31 páginas del sitio construido de `main` (3d45f20):
    Lighthouse de accesibilidad da 100 en todas, en móvil, y el usuario lo comprobó a mano en la
    web publicada. Teclado: todo se alcanza en orden lógico, el foco se ve siempre y no hay
    controles solo de ratón. Lector de pantalla: idioma, encabezados, regiones, nombres de los
    controles, cuestionarios y narración, correctos. Contraste AA en claro y oscuro, salvo las
    marcas ✓/✕ de abajo.
  - Decidido por el equipo el 2026-12-13: se da por hecha. Quedaron anotados estos hallazgos,
    corregidos el 2026-12-14 (ver abajo):
    - REQ-8.2: la portada se desplaza 3 px a 360 px por la tabla de `EnConstruccion.mdx`.
    - REQ-8.3: la ✓/✕ de `LowerBound` y `AlgorithmCard` en tema oscuro (1,91:1 y 2,27:1),
      porque `global.css` no declara `--color-state-*-on` en `@theme`; y la ✕ de «no óptimo» en
      tema claro (4,06:1).
    - A 360 px hay que deslizar fórmulas (A\* 1, envolvente 1, KMP 1, Miller-Rabin 4, Minimax 3),
      una figura de Miller-Rabin, las tablas de `Compare` y de «Acerca de» y el panel de
      pseudocódigo. Hay citas partidas en A\* (3) y en la envolvente (1), y la nota de costo de
      Minimax muestra «^».
  - Corregidos el 2026-12-14, revisados en el sitio construido a 360 y 1280 px, en claro y oscuro:
    - Portada: `Presentacion.mdx` sustituye a `EnConstruccion.mdx`. Cuenta cómo es cada página y ya
      no repite los algoritmos del catálogo en una tabla, que era lo que la ensanchaba.
    - Contraste: `@theme` declara los `--color-state-*-on` y una prueba lo vigila. La insignia de
      óptimo (`OptimalBadge`) se dibuja como trazo: en «conflicto» claro ningún color de texto llega
      a 4,5:1, pero el trazo cumple el 3:1 de los objetos gráficos (blanco, 3,9:1).
    - Citas: ninguna queda partida, y una prueba impide que una línea empiece con `<Cite`.
    - `timeNote` y `model` de la ficha admiten fórmulas entre `$…$`.
    - A 360 px ya no hay que deslizar las fórmulas, el pseudocódigo (parte las líneas largas) ni la
      tabla de `Compare`. Siguen deslizándose, dentro de su recuadro y con teclado, el mapa de
      testigos y la tabla de «Acerca de»: son tablas de dos dimensiones y la página no se desplaza.
    - Además: en la envolvente, los puntos del editor llegaban sin rótulo en el HTML del build y
      React volvía a dibujar la demo al cargar (error 418 en la consola).
- [x] T48 — Auditoría de rendimiento: LCP, JavaScript por página y generación con la entrada
  máxima · cubre: RNF-1, RNF-2, RNF-4
  - Evidencia (2026-12-14), sobre el sitio construido, servido con gzip como en Pages y medido con
    Chrome 159 en un equipo con Windows:
    - **RNF-1, LCP** (límite 2,5 s): de 1,0 a 1,3 s en la portada y las 6 páginas, en móvil con la
      4G lenta de Lighthouse (1,6 Mb/s, 150 ms, CPU ×4); con una 4G de 9 Mb/s, de 0,8 a 0,9 s.
    - **RNF-1, JavaScript** (límite 150 KB): de 87 a 89 KB por algoritmo y 70 KB en la portada, con
      todas las demos cargadas. Al abrir la página no se descarga ninguno: llega al acercarse a
      las demos.
    - **RNF-2, generación** (límite 200 ms y 3000 pasos): con más de 18 000 entradas, casi todas al
      límite, el máximo es 63 ms y 561 pasos, los dos en A\* (rejilla de 11 × 11 con h = 0).
    - **RNF-2, cambio de paso** (límite 50 ms): recorriendo enteros los peores casos de todas las
      demos, 30 ms como máximo en Chrome hasta que el paso está pintado. En Edge, lo mismo salvo un
      cambio suelto de 75 ms. Con la CPU ralentizada ×4 (un móvil modesto), el percentil 95 va de
      44 a 124 ms según la demo: la spec no fija equipo, así que queda anotado.
  - Corregido: antes, el LCP con la 4G lenta iba de 2,4 a 2,7 s, en el límite o por encima, porque
    la hoja de estilos llegaba en una segunda petición. Ahora va dentro del HTML
    (`inlineStylesheets`, unos 19 KB más por página). Precargar la fuente de la prosa se probó y se
    descartó: retrasa el pintado unos 800 ms.
  - Saltos al cargar (CLS, no lo pide la spec): como mucho 0,10 de mediana en móvil y en escritorio,
    con una fuente de reserva que imita las medidas de Atkinson (Minimax en móvil baja de 0,16 a
    0,10). En Minimax en escritorio, Chrome anota a veces 0,79 por un panel que está fuera de la
    ventana; en los fotogramas no se mueve nada.
  - El aspecto no cambia: la posición, el tamaño y los colores de todos los elementos de 5 páginas
    son idénticos a los de antes, a 360 y 1280 px, en claro y en oscuro.
  - RNF-4: Chrome 159 y Edge 158 cargan todas las demos y recorren sus peores casos sin errores en
    la consola. El CSS y el JavaScript que usa el sitio (`color-mix`, `:has`, `@property`,
    `structuredClone`…) están en las dos últimas versiones de los cuatro navegadores.
  - **No se probó en Firefox ni en Safari**: no están instalados en el equipo. Decidido con el
    usuario el 2026-12-14: T48 se cierra así y la salvedad queda en `validacion.md`.
- [x] T49 — `validacion.md`, recorriendo cada requisito · cubre: — · (dep: T47, T48)
  - Evidencia (2026-12-14): 55 de 56 requisitos se cumplen; RNF-4, en parte (sin probar en Firefox
    ni en Safari).
  - Encontrados y corregidos: la envolvente no justificaba su espacio (REQ-4.3) y, sin JavaScript,
    no se podía leer el Python (casos borde).
- [x] T50 — README: qué es, cómo ejecutarlo, cómo añadir algoritmos y créditos (alg0.dev) ·
  cubre: RNF-8 [P]
  - Revisado el 2026-12-14: enlaces, rutas y comandos comprobados. Los detalles de cómo añadir un
    algoritmo quedan solo en `docs/como-agregar-algoritmo.md`, para no mantenerlos dos veces.
  - Al probar `npm run dev` se vio que Vite vigilaba `manim/.venv`; `astro.config.mjs` excluye ahora
    las carpetas que no son del sitio.

## Cobertura

| Requisito | Tareas |
|---|---|
| REQ-1.1 | T26 |
| REQ-1.2 | T26 |
| REQ-1.3 | T20, T27 |
| REQ-1.4 | T23, T27 |
| REQ-1.5 | T26 |
| REQ-2.1 | T17, T38 |
| REQ-2.2 | T11, T13 |
| REQ-2.3 | T13 |
| REQ-2.4 | T11, T13 |
| REQ-2.5 | T14, T17 |
| REQ-2.6 | T12 |
| REQ-2.7 | T11, T13 |
| REQ-2.8 | T15, T37 |
| REQ-2.9 | T10, T36 |
| REQ-2.10 | T14 |
| REQ-3.1 | T16, T37 |
| REQ-3.2 | T16, T37 |
| REQ-3.3 | T16, T37 |
| REQ-3.4 | T16, T37 |
| REQ-3.5 | T16 |
| REQ-4.1 | T23, T39 |
| REQ-4.2 | T22, T39 |
| REQ-4.3 | T22, T39 |
| REQ-4.4 | T22, T39 |
| REQ-4.5 | T22, T39 |
| REQ-4.6 | T06 |
| REQ-4.7 | T23 |
| REQ-5.1 | T30, T31, T40 |
| REQ-5.2 | T34 |
| REQ-5.3 | T34, T40 |
| REQ-5.4 | T34 |
| REQ-5.5 | T33 |
| REQ-5.6 | T32, T33, T40 |
| REQ-6.1 | T25, T38 |
| REQ-6.2 | T25, T39 |
| REQ-7.1 | T24, T39 |
| REQ-7.2 | T24 |
| REQ-8.1 | T05 |
| REQ-8.2 | T17, T47 |
| REQ-8.3 | T04, T18, T47 |
| REQ-8.4 | T18 |
| REQ-8.5 | T05, T13, T47 |
| REQ-8.6 | T47 |
| REQ-9.1 | T02, T21, T29 |
| REQ-9.2 | T21 |
| REQ-9.3 | T21 |
| REQ-9.4 | T08 |
| REQ-9.5 | T08 |
| RNF-1 | T48 |
| RNF-2 | T10, T48 |
| RNF-3 | T05 |
| RNF-4 | T48 |
| RNF-5 | T07, T08 |
| RNF-6 | T05 |
| RNF-7 | T05, T31 |
| RNF-8 | T28, T32, T50 |
