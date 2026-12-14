# Guía visual — paleta, estados y accesibilidad

Esta guía fija cómo se ven la web, las visualizaciones y los videos. Cubre REQ-8.1, REQ-8.3,
REQ-8.4 y REQ-5.1. La paleta vive en un único archivo, `src/styles/palette.json`, que leen la web,
los SVG y Manim, así que los tres comparten los mismos colores sin copiarlos.

**Cómo se usa en el código:**
- **Variables CSS:** cada token es una variable (`--paper`, `--ink-muted`, `--state-current`,
  `--state-current-on`…) que `BaseLayout` inyecta desde `palette.json`.
- **Tailwind:** las mismas variables están disponibles como colores (`bg-paper`, `text-ink`,
  `border-line`, `fill-state-current`…).
- **Prueba:** `src/lib/palette.test.ts` recalcula todos los contrastes de esta guía y falla si
  alguno baja del mínimo.

## 1. Principios

1. **El color es para el algoritmo.** La interfaz es neutra (papel y tinta) y el color se reserva
   para los estados de lo que se visualiza. Si todo tiene color, nada destaca.
2. **El color nunca va solo.** Cada estado tiene una señal redundante: forma, trazo, patrón o
   etiqueta (REQ-8.3).
3. **El mismo significado en todas partes.** Lo naranja es siempre "lo que se está procesando
   ahora", en KMP, en A* y en el video.
4. **Calma.** Fondos cálidos, sin sombras fuertes ni degradados; la animación acompaña el cambio
   de estado y no decora.
5. **El cuaderno.** Los algoritmos ocurren sobre una cuadrícula de puntos, como en un cuaderno
   (clase `.cuaderno`): la franja de la portada, la cabecera de las páginas interiores y el
   escenario de cada visualización. La prosa va siempre sobre papel liso.

## 2. Base de la interfaz

| Token (`palette.json` → variable CSS) | Claro (por defecto) | Oscuro | Uso |
|---|---|---|---|
| `paper` → `--paper` | `#FAF8F3` | `#0F131A` | Fondo de página ("papel" o "pizarra") |
| `surface` → `--surface` | `#FFFFFF` | `#171C25` | Tarjetas, visualizador, paneles |
| `sunken` → `--sunken` | `#F2EFE7` | `#0B0E13` | Bloques de código y zonas hundidas |
| `ink` → `--ink` | `#1E2330` | `#E6E8EE` | Texto principal ("tinta") |
| `inkMuted` → `--ink-muted` | `#5B6272` | `#9AA3B2` | Texto secundario y leyendas |
| `line` → `--line` | `#E4E0D6` | `#2A3140` | Bordes de 1 px decorativos |
| `lineStrong` → `--line-strong` | `#C9C4B8` | `#3A4252` | Aristas, ejes y separadores con significado |
| `outline` → `--outline` | `#5B6272` | `#9AA3B2` | Contorno de toda figura con estado (ver la regla de borde) |
| `primary` → `--primary` | `#4338CA` | `#8B93F8` | Enlaces, botón principal |
| `onPrimary` → `--on-primary` | `#FFFFFF` | `#0F131A` | Texto sobre `primary` |
| `focus` → `--focus` | `#4338CA` | `#A5ABFA` | Anillo de foco (2 px, separado 2 px) |

Contrastes medidos (WCAG):

| Combinación | Claro | Oscuro |
|---|---|---|
| `ink` sobre `paper` | 14,8:1 | 15,2:1 |
| `inkMuted` sobre `paper` | 5,8:1 | 7,3:1 |
| `primary` sobre `paper` | 7,4:1 | 6,8:1 |
| texto sobre botón primario | 7,9:1 | 6,8:1 |

Todos superan AA (4,5:1).

**Tintes derivados.** Para fondos y bordes suaves no se crean colores nuevos: `global.css` los
mezcla a partir de los tokens con `color-mix()`, así siguen al tema activo y no tocan
`palette.json` (que también leen los videos).

| Variable CSS (clase Tailwind) | Mezcla | Uso |
|---|---|---|
| `--primary-wash` (`bg-primary-wash`) | 9 % de `primary` sobre `surface` | Opción elegida, recuadro «Idea clave», «Paso k de N» |
| `--primary-line` (`border-primary-line`) | 35 % de `primary` sobre `line` | Subrayado de enlaces y borde de tarjetas al pasar el ratón |
| `--dot` | 85 % de `line-strong` | Puntos de la cuadrícula del cuaderno |

## 3. Estados de los algoritmos

Los estados se basan en la paleta Okabe-Ito, pensada para ser distinguible con los tipos comunes
de daltonismo. En modo oscuro se usan variantes más claras.

En el código cada estado tiene un identificador en inglés (variables `--state-<id>` y
`--state-<id>-on` para el texto encima); en la interfaz se muestra su nombre en español.

| Estado (id) | Significado | Claro | Oscuro | Texto encima | Señal redundante |
|---|---|---|---|---|---|
| Actual (`current`) | Lo que se procesa en este paso | `#E69F00` | `#F2B233` | tinta | Borde grueso de tinta (3 px) |
| Comparando (`comparing`) | Elementos que se comparan ahora | `#56B4E9` | `#6CC3F0` | tinta | Línea o arco de comparación entre ambos, con "=?" |
| Frontera (`frontier`) | Pendiente: en cola, abierto, candidato | `#0072B2` | `#3D9BE0` | blanco / tinta | Relleno sólido + "○" en la leyenda |
| Visitado (`visited`) | Ya tratado o cerrado | `#CC79A7` | `#E08FBE` | tinta | Patrón rayado diagonal |
| Aceptado (`accepted`) | Parte de la solución u óptimo | `#009E73` | `#2BBF95` | tinta | Trazo doble o ✓ |
| Conflicto (`conflict`) | Fallo, no coincide, violación | `#D55E00` | `#F07A3A` | blanco / tinta | ✕ |
| Descartado (`discarded`) | Podado o eliminado | `#9CA3AF` | `#6B7280` | tinta apagada | Trazo discontinuo + opacidad 50 % |
| Pista (`hint`) | Resaltado de texto o de una zona | `#F0E442` | `#F0E442` | tinta | Solo como fondo de marcador detrás de texto |

Contrastes del texto sobre cada estado, en claro / oscuro (valor con tinta → con la alternativa):

| Estado | Claro | Oscuro |
|---|---|---|
| Actual | 7,0 | 8,4 |
| Comparando | 6,8 | 8,0 |
| Frontera | blanco 5,2 | tinta 5,2 |
| Visitado | 5,1 | 6,6 |
| Aceptado | 4,6 | 6,7 |
| Conflicto | blanco 3,9 (*) | tinta 5,6 |
| Pista | 11,9 | 11,9 |

(*) Conflicto en claro solo cumple como texto grande, por eso todas las etiquetas dentro de nodos
y celdas van en negrita y como mínimo a 14 px.

**Regla de borde:** en modo claro, los rellenos de Actual, Comparando, Descartado y Pista
tienen poco contraste con el papel (entre 1,3 y 2,4:1). Por eso toda figura con estado (nodo,
celda, punto) lleva un contorno de 1,5 px en `outline`, que sí cumple el 3:1 para objetos gráficos
(5,8:1 sobre el papel). En modo oscuro todos los rellenos de estado superan el 3:1 por sí solos,
salvo Descartado, que se atenúa a propósito.

### Uso por tipo de visualización

| Visualización | Cómo se aplican los estados |
|---|---|
| Cadenas (KMP) | Carácter `actual` con borde grueso; par `comparando` unido por un arco; coincidencias `aceptado` (✓); fallo `conflicto` (✕); tabla π con la celda calculada en `actual`. |
| Puntos (envolvente convexa) | Punto `actual` grande; pila en `frontera`; aristas confirmadas `aceptado` (trazo doble); puntos eliminados de la pila `descartado`; giro evaluado en `comparando`. |
| Árboles (Huffman, Minimax) | Nodos que se fusionan o se evalúan en `actual`; ramas podadas `descartado` (discontinuas); valor final propagado `aceptado`. |
| Rejilla (A*) | Abierto en `frontera`; cerrado en `visitado` (rayado); nodo expandido en `actual`; camino final `aceptado` (línea gruesa); muros en tinta sólida. |
| Números (Miller-Rabin) | Testigo `conflicto` (✕, "compuesto"); mentiroso o pasa en `aceptado`; potencia que se calcula en `actual`. |

## 4. Tipografía

| Uso | Fuente | Tamaño / interlineado |
|---|---|---|
| Prosa | Atkinson Hyperlegible Next (pensada para máxima legibilidad) | 18 px / 1,65; ancho máximo de 70 caracteres |
| Rótulos (portada, título de página) | Atkinson Hyperlegible Next, peso 800, interletrado −0,03 em | 42–74 px en la portada (`.rotulo`), 36–54 px en las páginas (`.titulo-pagina`) |
| Títulos de sección | Atkinson Hyperlegible Next, peso 800 (h2) y 700 | Escala 1,25: 30, 22 y 18 px |
| Código, pseudocódigo, variables | JetBrains Mono | 15 px / 1,5 |
| Etiquetas en visualizaciones | Atkinson Hyperlegible Next, peso 700 | Mínimo 14 px |
| Fórmulas | KaTeX (su propia fuente) | Al tamaño del texto |

Las fuentes van autoalojadas (constitución, principio 6). Mientras llega Atkinson se usa «Atkinson
de reserva»: la fuente del sistema escalada a sus medidas (`global.css`), para que la página salte
menos al cargar.

## 5. Composición de la página

- **Columna de lectura:** hasta 70 caracteres de ancho, centrada.
- **Visualizador:** rompe la columna y ocupa hasta 1100 px.
  - Desde 1024 px de ancho: el dibujo a la izquierda (unos 2/3) y, a la derecha, el pseudocódigo,
    las variables y los contadores.
  - Por debajo: todo apilado, con el dibujo primero (REQ-8.2).
- **Controles del reproductor**, siempre bajo el dibujo y en este orden: ⏮ inicio · ◀ anterior ·
  ▶ reproducir/pausa · ▶ siguiente · ⏭ fin · barra de progreso con marcas de fase · selector de
  velocidad · "Paso k de N".
- **Pseudocódigo:** una línea que no cabe se parte y continúa con más sangría, sin separar una
  asignación de su ←.
- **Fórmulas en bloque:** por debajo de 480 px van al tamaño del texto, para caber sin deslizarlas.
- **Narración:** justo bajo los controles, en un recuadro con `aria-live="polite"` (REQ-2.10).
- **Ficha resumen** (REQ-4.7): tarjeta al inicio de la página con costo, cota y etiquetas. Si el
  algoritmo es óptimo, la cota lleva la insignia ✓ en el color de «aceptado» (cuyo significado
  incluye «óptimo»); si no, ✕ en «conflicto». La dibuja `OptimalBadge`, como trazo y no como
  letra, porque a ese tamaño el texto sobre «conflicto» no llega a 4,5:1.
- **Secciones numeradas:** el índice «En esta página» y cada título de sección de un algoritmo
  llevan el mismo número, en `primary` y JetBrains Mono; desde 1280 px el número cuelga en el
  margen izquierdo.
- **Portada:** a la izquierda el titular y los dos accesos (el primer algoritmo y el catálogo); a
  la derecha, la traza de KMP. Debajo, el catálogo: cada tarjeta muestra el tiempo y la cota
  inferior con KaTeX. Al final, cómo es cada página y el idioma de los colores.
- **Cabecera:** fija arriba desde 768 px, con fondo translúcido; la sección actual se marca con
  negrita y una barra de 3 px en `primary`.

## 6. Movimiento

- La transición entre pasos dura de 200 a 300 ms con `ease-out`, y solo en las propiedades que
  cambian (posición, color, opacidad).
- Velocidades de reproducción (tiempo por paso):

  | 0,5× | 1× (por defecto) | 2× | 4× |
  |---|---|---|---|
  | 1600 ms | 800 ms | 400 ms | 200 ms |

- Con `prefers-reduced-motion: reduce` se quitan transiciones y pulsos y el cambio es instantáneo
  (REQ-8.4).
- Nada parpadea más de 3 veces por segundo.
- **Traza de la portada:** es el único movimiento que no responde a una acción. Se reproduce una
  vez al cargar (un paso cada 290 ms): el puntero recorre el texto, cada letra pasa por «actual» y
  queda «visitado» (o «conflicto»), y cada aparición surge en «aceptado» al leer su última letra.
  Es solo CSS y el estado final es el estilo base, así que sin JavaScript se reproduce igual y con
  movimiento reducido se ve directamente el resultado. «Repetir» la vuelve a empezar.

## 7. Videos (Manim)

- **Fondo:** papel `#FAF8F3`, porque el video no cambia de tema. En modo oscuro se presenta
  dentro de una tarjeta con borde para que no deslumbre.
- **Colores:** los mismos estados y con el mismo significado, leídos de `palette.json`.
- **Texto:** prosa con `Text` (Atkinson Hyperlegible) y fórmulas con `MathTex`.
- **Formato:** 1280×720 a 30 fps; los márgenes de seguridad dejan un 5 % libre en cada borde.
- **Audio:** no hay voz.
  - **Música:** opcional, suave y CC0, mezclada muy baja (unos −24 LUFS), con entrada y salida
    gradual de 1 s.
  - **Registro:** el origen y la licencia de cada pista se apuntan en el proyecto y en la página
    "Acerca de" (REQ-5.6, RNF-8).

## 8. Lista de comprobación visual

- [ ] Cada estado visible lleva su señal redundante, no solo el color.
- [ ] La leyenda del visualizador muestra solo los estados que ese algoritmo usa.
- [ ] Las etiquetas dentro de las figuras van en negrita y como mínimo a 14 px.
- [ ] Se revisó en tema claro, tema oscuro y a 360 px de ancho.
- [ ] Con movimiento reducido no hay transiciones.
- [ ] El foco es visible en todos los controles.
