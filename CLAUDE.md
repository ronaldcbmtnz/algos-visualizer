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

_(Se completan en la fase A, al montar el proyecto.)_
