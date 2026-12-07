# algosMATCOM — visualizador de algoritmos DAA

**algosMATCOM** (escrito así) es una web didáctica en español que explica algoritmos con visualizaciones paso a paso, videos hechos
con Manim y el análisis propio de Diseño y Análisis de Algoritmos: correctitud, costo y cotas
inferiores. Se publica como sitio estático en GitHub Pages.

## Método de trabajo

Este proyecto usa Spec-Driven Development (versión ligera). Antes de escribir código, lee
`.sdd/constitution.md` y la spec de la feature en la que estés trabajando (`.sdd/00N-*/`).
Cualquier cambio de comportamiento actualiza la spec en el mismo commit que el código.

| Necesitas… | Lee |
|---|---|
| Principios innegociables, stack, convenciones | `.sdd/constitution.md` |
| Qué debe hacer la plataforma (requisitos `REQ-x.y`) | `.sdd/001-plataforma/spec.md` |
| Cómo está construida y en qué orden | `.sdd/001-plataforma/plan.md` y `tasks.md` |
| Escribir la página de un algoritmo | `docs/guia-contenido.md` |
| Colores, estados, formas y accesibilidad visual | `docs/guia-visual.md` |
| Añadir un algoritmo nuevo | `docs/como-agregar-algoritmo.md` (fase C) |
| Producir un video | `docs/guia-manim.md` (fase D) |

## Commits

El usuario hace los commits. En cada punto de corte, Claude **no** ejecuta `git commit`:
entrega la descripción del commit (máximo 5 líneas) en formato Conventional Commits en
español, por ejemplo `docs(sdd): añade constitución y spec de la plataforma`.

## Idioma

Todo texto visible para el estudiante va en español con ortografía completa (tildes, ñ, ¿?, ¡!).
Los identificadores de código van en inglés; los comentarios del código, en español.

## Referencia externa

`alg0.dev/` es un proyecto ajeno (MIT, © midudev) que solo sirve de inspiración. Está en
`.gitignore`, no se importa y no se copia código de él; se le da crédito en el README.

## Comandos

Requiere Node ≥ 22.23 (se usa Node 24, ver `.nvmrc`) y Python 3 para los doctests.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo en `http://localhost:4321/algos-visualizer/` (fíjate en la ruta base) |
| `npm run build` | Genera el sitio estático en `dist/` |
| `npm run preview` | Sirve `dist/` como lo serviría GitHub Pages |
| `npm run test` | Pruebas unitarias (Vitest) |
| `npm run test:py` | Doctests de todas las `src/algorithms/*/implementation.py` |
| `npm run check` | Tipos de TypeScript y de los `.astro` |
| `npm run lint` | ESLint (incluye la regla "el motor no importa algoritmos") |
| `npm run format` / `format:check` | Prettier |

CI (`.github/workflows/deploy.yml`) ejecuta lint, formato, pruebas, doctests, check y build en cada
push; solo en `main` publica en GitHub Pages.

## Notas técnicas

- **Fórmulas:** Astro 7 procesa Markdown con Sätteri. `$…$` y `$$…$$` (en líneas propias) se
  convierten a HTML con KaTeX en build mediante el plugin `src/lib/markdown/katex.ts`. Un TeX
  inválido hace fallar el build.
- **Colores:** nunca escribas un color a mano. Usa las variables o clases que salen de
  `src/styles/palette.json` (ver `docs/guia-visual.md`).
- **Enlaces internos:** siempre con `withBase()` de `src/lib/url.ts`.
