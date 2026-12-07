# Constitución del proyecto — algosMATCOM

## Propósito

Ayudar a estudiantes de Ciencia de la Computación a entender algoritmos más allá de "cómo se
ejecutan": por qué son correctos, cuánto cuestan y por qué no se puede hacer mucho mejor. Lo
hacemos con visualizaciones paso a paso que se pueden recorrer hacia delante y hacia atrás, con
videos cortos y con explicaciones que van de lo intuitivo a lo formal.

## Principios

Los marcados como **OBLIGATORIO** se comprueban en cada plan (Constitution Check). El resto son
preferencias que pueden discutirse en un plan concreto, dejando escrito el motivo.

1. **OBLIGATORIO — Español correcto.** Todo texto visible para el estudiante está en español con
   ortografía completa. Los identificadores de código van en inglés.
2. **OBLIGATORIO — Correctitud verificable.** Cada algoritmo tiene pruebas automáticas que:
   - comparan su implementación con un oráculo (fuerza bruta o resultados conocidos);
   - comprueban que el último paso de la visualización coincide con esa implementación.

   Un algoritmo sin estas pruebas no se publica.
3. **OBLIGATORIO — Teoría con respaldo.** Toda cota inferior y todo resultado que la página no
   demuestre lleva una referencia (libro o artículo).
4. **OBLIGATORIO — Motor agnóstico.** El reproductor y la navegación no conocen ningún algoritmo
   concreto. Añadir un algoritmo es crear su carpeta, sin tocar el código compartido.
5. **OBLIGATORIO — Accesible.** El color nunca es la única señal de un estado (siempre va con
   forma, trazo o etiqueta), el contraste cumple WCAG 2.1 AA y todo se puede usar con teclado.
6. **OBLIGATORIO — Estático y sin terceros.** El sitio funciona en GitHub Pages:
   - no hay servidor ni backend;
   - no hay analítica ni cookies;
   - no se hacen peticiones a dominios externos en tiempo de ejecución (fuentes y librerías
     autoalojadas).
7. Intuición antes que formalismo: primero un ejemplo pequeño, luego la generalización, y la
   demostración formal al final y plegable.
8. Los algoritmos son funciones puras y cada paso guarda una instantánea inmutable del estado.
9. Pocas dependencias: cada dependencia nueva se justifica en el plan de su feature.
10. JavaScript solo donde hay interacción. La prosa, las fórmulas y el pseudocódigo se leen sin JS.

## Stack y restricciones técnicas

- **Sitio:** Astro (generación estática) con islas de React para lo interactivo.
- **Lenguajes:** TypeScript en modo estricto; contenido en MDX; fórmulas con KaTeX renderizadas
  en build; estilos con Tailwind v4 sobre tokens de diseño.
- **Videos:** Manim Community Edition (Python) renderizado en local. Los MP4 resultantes se
  guardan en el repo; no se renderiza en CI.
- **Implementación de referencia mostrada al estudiante:** Python 3, solo con la biblioteca
  estándar.
- **Entorno:** Node 22 y npm; Python 3.13 (o 3.12 si Manim lo exige).
- **Hosting:** GitHub Pages bajo una subruta (`/algos-visualizer/`). Todo enlace interno debe
  respetar la ruta base.
- **Prohibido:** copiar código de `alg0.dev/`; dependencias que llamen a servicios externos.

## Convenciones

- **Un algoritmo, una carpeta:** `src/algorithms/<slug>/`, que contiene contenido,
  implementación, generador de pasos, pseudocódigo, Python, visualizador, demo y pruebas.
- **Slugs** en español y kebab-case: `kmp`, `envolvente-convexa`, `huffman`, `a-estrella`,
  `minimax-alfa-beta`, `miller-rabin`.
- **Archivos:** componentes en `PascalCase.tsx` / `.astro`; módulos en `kebab-case.ts`; pruebas
  junto al código como `*.test.ts`.
- **Pseudocódigo:** líneas con identificador estable (`id`), nunca referenciadas por número.
- **Formato:** Prettier y ESLint, configurados en la fase A.
- **Commits:** Conventional Commits en español. Los hace el usuario; Claude propone el texto.

## Estrategia de pruebas

- **Obligatorio por algoritmo:**
  - la implementación coincide con un oráculo en al menos 100 entradas aleatorias con semilla
    fija, más los casos borde;
  - el estado final del generador de pasos coincide con la implementación;
  - los invariantes del algoritmo se cumplen en cada paso;
  - ninguna entrada dentro de los límites supera el tope de pasos.
- **Python:** los ejemplos de `implementation.py` se ejecutan como doctests.
- **Sitio:** `astro check` sin errores y el build pasa.
- **Revisión manual:** cada página nueva se revisa en el navegador en tema claro, tema oscuro y
  ancho móvil.
- **Comandos:** `npm run test`, `npm run check`, `npm run build` (se definen en la fase A).

## Definición de "hecho"

Una tarea está hecha cuando:
- pasan las pruebas, `astro check` y el build;
- la página afectada se revisó en el navegador (claro, oscuro y móvil);
- la spec y las guías reflejan cualquier cambio de comportamiento;
- la tarea está marcada en `tasks.md`;
- el usuario tiene la descripción del commit.
