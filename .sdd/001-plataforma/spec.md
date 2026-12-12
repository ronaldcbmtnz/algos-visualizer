# Spec — 001 Plataforma y primeros 6 algoritmos

## Problema

Los estudiantes de Diseño y Análisis de Algoritmos (DAA) aprenden con texto y figuras estáticas.
Eso tiene tres problemas:

- Las figuras no muestran cómo cambia el estado de un algoritmo, así que el estudiante tiene que
  simularlo a mano.
- Las demostraciones de correctitud, costo y cota inferior aparecen en un registro formal que
  cuesta conectar con lo que el algoritmo hace de verdad.
- Los visualizadores existentes se centran en temas clásicos (ordenamientos, BFS, Dijkstra…) y
  en "cómo se ejecuta", pero casi nunca en **por qué es correcto, cuánto cuesta y por qué no se
  puede hacer mejor**.

## Objetivo

Que un estudiante de DAA pueda abrir un algoritmo, recorrer su ejecución hacia delante y hacia
atrás con sus propios datos, y salir entendiendo por qué funciona, cuánto cuesta y cuál es la cota
inferior del problema.

## Alcance

**Dentro:**
- Catálogo navegable por área, paradigma de diseño y técnica de análisis.
- Página de algoritmo con estructura didáctica fija.
- Reproductor paso a paso con entrada editable.
- Pseudocódigo sincronizado e implementación en Python.
- Video corto por algoritmo.
- Secciones teóricas, comparación con la solución ingenua, experimento empírico y
  autoevaluación.
- Publicación automática.
- Los 6 algoritmos de la v1: KMP, Envolvente convexa, Huffman, A*, Minimax con poda α-β y
  Miller-Rabin.

**Fuera (por ahora):**
- Versión en otros idiomas.
- Cuentas de usuario, progreso guardado, comentarios.
- Edición del contenido desde la web.
- Visualizaciones 3D.
- Enlaces que abran la página en un paso concreto.
- Modo presentación y exportar animaciones.
- Los temas que ya cubre el curso: búsqueda binaria, ordenamientos, BFS y DFS, Dijkstra,
  Bellman-Ford, Floyd-Warshall, árboles recubridores mínimos, union-find, heaps, tablas hash,
  Teorema Maestro y programación dinámica clásica.

## Historias de usuario

### HU-1 — Explorar el catálogo (prioridad: P0)

Como estudiante quiero ver qué algoritmos hay y filtrarlos por área, paradigma o técnica de
análisis para encontrar lo que estoy estudiando.

- REQ-1.1 — EL SISTEMA DEBERÁ mostrar en la portada todos los algoritmos publicados con su nombre,
  un resumen de una línea, su área, sus paradigmas y sus técnicas de análisis.
- REQ-1.2 — CUANDO el estudiante seleccione uno o varios valores de área, paradigma o técnica EL
  SISTEMA DEBERÁ mostrar solo los algoritmos que cumplan todos los filtros seleccionados.
- REQ-1.3 — EL SISTEMA DEBERÁ ofrecer una página por cada área, paradigma y técnica que tenga al
  menos un algoritmo publicado, con una explicación breve del concepto y la lista de sus algoritmos.
- REQ-1.4 — EL SISTEMA DEBERÁ permitir llegar a cualquier algoritmo desde cualquier página en un
  máximo de dos clics.
- REQ-1.5 — SI una combinación de filtros no tiene algoritmos ENTONCES EL SISTEMA DEBERÁ indicarlo
  y ofrecer quitar los filtros.

### HU-2 — Seguir la ejecución paso a paso (prioridad: P0)

Como estudiante quiero avanzar y retroceder por la ejecución, viendo qué cambia y por qué, para
entender el algoritmo a mi ritmo.

- REQ-2.1 — CUANDO el estudiante abra la página de un algoritmo EL SISTEMA DEBERÁ mostrar el
  visualizador cargado con un ejemplo pequeño predefinido, situado en el primer paso y sin
  reproducir automáticamente.
- REQ-2.2 — CUANDO el estudiante pida el paso siguiente o el anterior EL SISTEMA DEBERÁ mostrar el
  paso contiguo; en el primer o el último paso, el control correspondiente se mostrará inactivo y
  no tendrá efecto.
- REQ-2.3 — CUANDO el estudiante arrastre la barra de progreso EL SISTEMA DEBERÁ mostrar,
  mientras arrastra, el paso correspondiente a la posición.
- REQ-2.4 — CUANDO el estudiante pulse reproducir EL SISTEMA DEBERÁ avanzar automáticamente, a la
  velocidad elegida entre al menos 4 velocidades, hasta el último paso o hasta que pulse pausa.
- REQ-2.5 — EL SISTEMA DEBERÁ mostrar en cada paso:
  - el número de paso y el total;
  - una narración en español de qué ocurre y por qué;
  - la línea activa del pseudocódigo resaltada;
  - los valores de las variables relevantes;
  - los contadores de operaciones acumulados hasta ese paso.
- REQ-2.6 — MIENTRAS el foco no esté en un campo de texto EL SISTEMA DEBERÁ responder a las teclas
  ← y → (paso anterior y siguiente), Espacio (reproducir o pausar), Inicio y Fin (primer y último
  paso).
- REQ-2.7 — EL SISTEMA DEBERÁ marcar en la barra de progreso el inicio de cada fase del algoritmo
  (por ejemplo, "preprocesamiento" y "búsqueda") y permitir saltar a ella.
- REQ-2.8 — EL SISTEMA DEBERÁ ofrecer junto al pseudocódigo una pestaña con la implementación del
  algoritmo en Python.
- REQ-2.9 — EL SISTEMA DEBERÁ ser determinista: volver a un paso ya visitado muestra exactamente
  el mismo estado, narración, variables y contadores.
- REQ-2.10 — CUANDO cambie el paso EL SISTEMA DEBERÁ anunciar la narración a los lectores de
  pantalla.

### HU-3 — Probar con mis propios datos (prioridad: P1)

Como estudiante quiero cambiar la entrada para comprobar mis hipótesis y ver el peor caso.

- REQ-3.1 — DONDE el algoritmo admita entrada editable EL SISTEMA DEBERÁ permitir modificarla
  (texto, puntos con clic, celdas de una rejilla, frecuencias, números) y, al confirmar,
  regenerar la ejecución situándose en el primer paso.
- REQ-3.2 — EL SISTEMA DEBERÁ ofrecer un botón "Ejemplo aleatorio" y, donde el algoritmo tenga un
  peor caso conocido, un botón "Peor caso".
- REQ-3.3 — SI la entrada supera los límites de tamaño del algoritmo ENTONCES EL SISTEMA DEBERÁ
  rechazarla indicando el límite y conservar la última entrada válida.
- REQ-3.4 — SI la entrada es inválida (vacía, con caracteres no permitidos o fuera de rango)
  ENTONCES EL SISTEMA DEBERÁ explicar el motivo junto al campo, sin regenerar la ejecución.
- REQ-3.5 — EL SISTEMA DEBERÁ permitir restaurar el ejemplo original con un solo control.

### HU-4 — Entender por qué funciona y cuánto cuesta (prioridad: P0)

Como estudiante quiero la correctitud, el costo y la cota inferior explicados de forma intuitiva
y también formal, para poder estudiarlos y reproducirlos en un examen.

- REQ-4.1 — Cada página de algoritmo DEBERÁ contener las secciones obligatorias de
  `docs/guia-contenido.md` en el orden allí fijado: motivación, intuición con ejemplo, video,
  visualizador, pseudocódigo, generalización, correctitud, costo, cota inferior y optimalidad, y
  referencias.
- REQ-4.2 — La sección de correctitud DEBERÁ presentar primero la idea intuitiva y después la
  demostración formal, que aparecerá plegada por defecto y podrá desplegarse.
- REQ-4.3 — La sección de costo DEBERÁ dar el tiempo en el peor caso y, cuando aplique, en el mejor
  caso, en el caso promedio, el esperado o el amortizado; también el espacio. Cada cifra irá
  justificada.
- REQ-4.4 — La sección de cota inferior DEBERÁ incluir:
  - la cota del problema;
  - el modelo de cómputo en el que vale;
  - al menos un esbozo de su justificación;
  - si el algoritmo es asintóticamente óptimo respecto a ella.
- REQ-4.5 — Cada cota inferior y cada resultado que la página no demuestre DEBERÁ citar una
  referencia.
- REQ-4.6 — EL SISTEMA DEBERÁ mostrar las fórmulas matemáticas correctamente aunque el navegador
  no ejecute scripts.
- REQ-4.7 — EL SISTEMA DEBERÁ mostrar al inicio de cada página una ficha resumen con:
  - el costo temporal y el espacial;
  - la cota inferior del problema;
  - el área, los paradigmas y las técnicas de análisis.

### HU-5 — Ver la idea clave en un video (prioridad: P1)

Como estudiante quiero un video corto que me cuente la idea clave antes de entrar al detalle.

- REQ-5.1 — Cada algoritmo DEBERÁ tener un video de entre 30 y 90 segundos que explique su idea
  clave con la misma paleta de colores y estados que la web.
- REQ-5.2 — EL SISTEMA no DEBERÁ reproducir ni descargar el video hasta que el estudiante lo pida;
  mientras tanto mostrará una imagen de portada.
- REQ-5.3 — EL SISTEMA DEBERÁ mostrar junto al video un resumen en texto de lo que cuenta.
- REQ-5.4 — SI el video no puede cargarse ENTONCES la página DEBERÁ seguir siendo comprensible
  gracias al resumen en texto.
- REQ-5.5 — Cada video DEBERÁ pesar como máximo 4 MB.
- REQ-5.6 — Cada video DEBERÁ contar la idea solo con texto e imágenes en pantalla, sin voz. Podrá
  llevar música suave de fondo, siempre que:
  - la música tenga licencia libre (CC0 o equivalente);
  - su origen y su licencia queden registrados en el proyecto y se citen en la página de
    créditos;
  - el video se entienda igual sin sonido.

### HU-6 — Comparar y medir (prioridad: P2)

Como estudiante quiero ver la diferencia con la solución ingenua y comprobar empíricamente el
costo teórico.

- REQ-6.1 — DONDE exista una solución ingenua relevante EL SISTEMA DEBERÁ permitir ejecutar ambas
  con la misma entrada y mostrar sus contadores de operaciones lado a lado.
- REQ-6.2 — EL SISTEMA DEBERÁ ofrecer un experimento que ejecute el algoritmo con entradas de
  varios tamaños y represente en una gráfica las operaciones medidas junto a la curva teórica.

### HU-7 — Autoevaluarme (prioridad: P2)

Como estudiante quiero preguntas cortas para comprobar si lo he entendido.

- REQ-7.1 — Cada algoritmo DEBERÁ incluir entre 3 y 5 preguntas de autoevaluación con su
  explicación.
- REQ-7.2 — CUANDO el estudiante responda una pregunta EL SISTEMA DEBERÁ indicar si la respuesta
  es correcta y mostrar la explicación. SI pide comprobar sin haber elegido respuesta ENTONCES EL
  SISTEMA DEBERÁ pedírsela sin revelar la solución.

### HU-8 — Leer cómodo y con accesibilidad (prioridad: P1)

Como estudiante quiero leer cómodamente en cualquier dispositivo, también si uso lector de
pantalla o tengo daltonismo.

- REQ-8.1 — EL SISTEMA DEBERÁ usar el tema claro por defecto y ofrecer un conmutador a tema oscuro
  que se recuerde entre visitas en ese navegador, sin parpadeo al cargar la página.
- REQ-8.2 — EL SISTEMA DEBERÁ poder usarse en pantallas desde 360 px de ancho, sin desplazamiento
  horizontal de la página.
- REQ-8.3 — EL SISTEMA DEBERÁ cumplir contraste WCAG 2.1 AA en texto y estados, y acompañar cada
  color de estado de una forma, un trazo o una etiqueta.
- REQ-8.4 — MIENTRAS el estudiante tenga activada la preferencia de movimiento reducido EL SISTEMA
  DEBERÁ sustituir las animaciones por cambios instantáneos.
- REQ-8.5 — EL SISTEMA DEBERÁ permitir usar todos los controles con teclado, con el foco siempre
  visible.
- REQ-8.6 — La portada y cada página de algoritmo DEBERÁN obtener al menos 95 en la auditoría de
  accesibilidad de Lighthouse.

### HU-9 — Ampliar el catálogo (prioridad: P0, rol: mantenedor)

Como mantenedor quiero añadir algoritmos sin tocar el código compartido, y que el sistema me
avise si me falta algo.

- REQ-9.1 — Añadir un algoritmo DEBERÁ requerir solo crear su carpeta con sus archivos, sin
  modificar el código del reproductor, de la navegación ni de las páginas compartidas:
  - contenido, implementación y generador de pasos;
  - visualizador y pseudocódigo;
  - Python, pruebas y video.
- REQ-9.2 — SI a un algoritmo le falta un metadato obligatorio, o usa un valor de área, paradigma
  o técnica que no existe ENTONCES la construcción del sitio DEBERÁ fallar indicando el algoritmo
  y el dato. Los metadatos obligatorios son: nombre, resumen, área, paradigma, técnica, costo
  temporal, costo espacial y cota inferior.
- REQ-9.3 — EL SISTEMA DEBERÁ permitir marcar un algoritmo como borrador; los borradores no se
  publican.
- REQ-9.4 — CUANDO se integren cambios en la rama principal EL SISTEMA DEBERÁ ejecutar las pruebas
  y, si pasan, publicar el sitio sin intervención manual.
- REQ-9.5 — SI alguna prueba o la construcción fallan ENTONCES EL SISTEMA no DEBERÁ publicar y
  mantendrá la versión anterior en línea.

## Requisitos no funcionales

- **RNF-1 Rendimiento de carga:** en la página de un algoritmo, el contenido principal se muestra
  en menos de 2,5 s (LCP) con conexión 4G simulada. El JavaScript descargado por página es como
  máximo 150 KB comprimido, sin contar el video.
- **RNF-2 Fluidez:**
  - generar la ejecución con la entrada máxima permitida tarda menos de 200 ms;
  - cambiar de paso tarda menos de 50 ms;
  - ninguna ejecución supera 3000 pasos.
- **RNF-3 Privacidad:** sin cookies, sin analítica y sin peticiones a dominios de terceros.
- **RNF-4 Compatibilidad:** las dos últimas versiones de Chrome, Edge, Firefox y Safari, en
  escritorio y en móvil.
- **RNF-5 Alojamiento:** sitio estático en GitHub Pages en
  `https://ronaldcbmtnz.github.io/algos-visualizer/`, servido bajo la subruta
  `/algos-visualizer/`. El repositorio se renombra de `algos-vizualizer` a `algos-visualizer`
  antes del primer despliegue.
- **RNF-6 Idioma:** contenido en español; el documento declara el idioma `es`.
- **RNF-7 Identidad:** la web se llama **algosMATCOM**, escrito exactamente así. El nombre aparece
  en la cabecera, en el título de las pestañas (`<Algoritmo> · algosMATCOM`) y en la cortinilla
  final de los videos.
- **RNF-8 Créditos:** EL SISTEMA DEBERÁ tener una página "Acerca de" que contenga:
  - el propósito del proyecto y su autoría;
  - las referencias generales;
  - el crédito a los proyectos de inspiración;
  - el origen y la licencia de cada recurso de terceros (fuentes y música).

## Casos borde

| Situación | Comportamiento esperado |
|---|---|
| Entrada vacía (patrón vacío, ningún punto, ningún símbolo) | Mensaje junto al campo explicando qué falta; la ejecución anterior se conserva (REQ-3.4). |
| Entrada en el límite de tamaño | Se ejecuta dentro de RNF-2. |
| Entrada que generaría más de 3000 pasos | No se genera; mensaje sugiriendo una entrada más pequeña. |
| Casos degenerados (puntos colineales o repetidos, un solo símbolo, rejilla sin camino, árbol de un nodo, n par o n < 4 en primalidad) | Cada algoritmo define su comportamiento en su ficha, la narración lo explica y hay prueba automática para cada uno. |
| El estudiante escribe en un campo de entrada | Los atajos de teclado del reproductor no se disparan. |
| Navegador sin JavaScript | Prosa, fórmulas, pseudocódigo y Python legibles; en el lugar del visualizador, un aviso de que necesita JavaScript. |
| El video no carga | Se ve la portada y el resumen en texto (REQ-5.4). |
| Se sale de la página durante la reproducción | No queda nada reproduciéndose en segundo plano. |
| Se cambia la entrada mientras se reproduce | La reproducción se detiene y la nueva ejecución empieza en el primer paso. |

## Supuestos

- La audiencia son estudiantes universitarios de Ciencia de la Computación (MATCOM) que cursan
  DAA. Tienen
  base de matemática discreta, probabilidad elemental y programación, y conocen los temas
  excluidos del alcance, así que se pueden mencionar sin explicarlos (por ejemplo, "A* con h = 0
  es Dijkstra").
- Se usa sobre todo en escritorio; el móvil es secundario pero debe funcionar.
- Los videos se producen en la máquina del autor y se publican ya renderizados.
- `alg0.dev` tiene licencia MIT según su README; solo se toma como inspiración.

## Fuera de duda

Preguntas que no bloquean esta feature:

- ¿Versión en inglés más adelante?
- ¿Enlaces que abran la página en un paso concreto y con una entrada concreta?
- ¿Modo presentación para usar en clase?
- ¿Qué algoritmos forman la segunda tanda? Ver la propuesta en el plan.

## Clarificaciones

### Sesión 2026-12-07 (planificación)

- **P:** ¿Qué algoritmos entran en la v1?
  **R:** KMP, Envolvente convexa, Huffman, A*, Minimax con poda α-β y Miller-Rabin. (Aplicado en
  §Alcance.)
- **P:** ¿Cuándo entran los videos?
  **R:** Desde la v1: un video por algoritmo. (Aplicado en HU-5.)
- **P:** ¿Qué código se muestra?
  **R:** Pseudocódigo en español sincronizado con el paso, más una pestaña con Python. (Aplicado
  en REQ-2.5 y REQ-2.8.)
- **P:** ¿Qué tema se usa por defecto?
  **R:** El claro ("cuaderno"), con conmutador a oscuro. (Aplicado en REQ-8.1.)

### Sesión 2026-12-09 (fase C)

- **P:** En REQ-1.2, si se marcan dos valores de la misma categoría (dos áreas), ¿qué se muestra?
  **R:** Dentro de una categoría los valores se combinan con «o» y entre categorías con «y»: las
  áreas Cadenas y Grafos muestran los algoritmos de cualquiera de las dos, y si además se marca
  una técnica, solo los que la usan. (Aplicado en `lib/catalog.ts`.)

### Sesión 2026-12-07 (aclaración de la spec)

- **P:** ¿Cómo se llama la web?
  **R:** algosMATCOM. (Aplicado en RNF-7.)
- **P:** ¿Los videos llevan audio?
  **R:** Texto en pantalla y música suave de fondo, sin voz. (Aplicado en REQ-5.6; de ahí nace
  RNF-8, la página de créditos.)
- **P:** ¿Se renombra el repositorio?
  **R:** Sí, a `algos-visualizer`, antes del primer despliegue. Lo hace el usuario en GitHub.
  (Aplicado en RNF-5.)

### Sesión 2026-12-12 (T44 y T46)

- **P:** ¿Qué heurísticas compara A*?
  **R:** En una rejilla de movimientos ortogonales con costo 1, comparar h=0, Manhattan, euclídea y
  Chebyshev. Las cuatro son admisibles; mostrar el costo de la ruta y las casillas expandidas.
- **P:** ¿Qué significa el mapa de testigos de Miller–Rabin?
  **R:** Una matriz de números impares frente a bases, distinguiendo testigos y bases que pasan.
  Incluir 2047, que pasa con la base 2 pero es compuesto y queda expuesto con la base 3.
  - **Revisión del mismo día:** el mapa muestra los impares de 5 a 49 con todas sus bases, para que
    se vea la proporción real de mentirosas. 2047 ya no es una fila del mapa, porque solo cabrían 42
    de sus 2044 bases: se propone para probarlo en la demo y en la comparación. El ejemplo por
    defecto pasa a ser 561, porque con 2047 (s = 1) nunca se eleva al cuadrado.
