# algosMATCOM

[![Desplegar en GitHub Pages](https://github.com/ronaldcbmtnz/algos-visualizer/actions/workflows/deploy.yml/badge.svg)](https://github.com/ronaldcbmtnz/algos-visualizer/actions/workflows/deploy.yml)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-blue.svg)](LICENSE)
[![Astro](https://img.shields.io/badge/Astro-7-ff5d01.svg)](https://astro.build/)

Sitio web: [ronaldcbmtnz.github.io/algos-visualizer](https://ronaldcbmtnz.github.io/algos-visualizer/)

## 🧭 Qué es

**algosMATCOM** es una web didáctica en español para estudiar Diseño y Análisis de Algoritmos (DAA). Explica
algoritmos más allá de su ejecución: muestra visualizaciones paso a paso, demostraciones de
correctitud, costos en peor caso y cotas inferiores, junto con implementaciones en Python y videos
cortos hechos con Manim.

La versión publicada contiene seis algoritmos: **Knuth-Morris-Pratt (KMP)**, **envolvente
convexa**, **Huffman**, **A***, **minimax con poda α-β** y **Miller-Rabin**. El sitio permite
recorrer cada ejecución hacia delante y hacia atrás, cambiar la entrada, comparar una solución
ingenua, medir el costo empíricamente y responder preguntas de autoevaluación.

## 🗂️ Estructura del repositorio

```text
algos-visualizer/
├── .github/workflows/          # CI y despliegue automático a GitHub Pages
├── .sdd/
│   └── 001-plataforma/         # Constitución, spec, plan, tareas y validación
├── docs/
│   ├── como-agregar-algoritmo.md
│   ├── guia-contenido.md
│   ├── guia-manim.md
│   └── guia-visual.md
├── manim/
│   ├── scenes/                 # Una escena por algoritmo
│   ├── musica/                 # Pistas CC0 y registro de créditos
│   ├── fuentes/                # Fuentes TTF autoalojadas
│   ├── render.ps1              # Render, mezcla, compresión y portada
│   └── requirements.txt        # Manim Community Edition fijado
├── public/
│   ├── favicon.svg
│   └── videos/                 # MP4 y portadas WebP publicados
├── scripts/
│   └── doctests.py             # Ejecuta los doctests de Python
├── src/
│   ├── algorithms/
│   │   ├── _plantilla/         # Plantilla borrador con todas las piezas
│   │   ├── kmp/
│   │   ├── envolvente-convexa/
│   │   ├── huffman/
│   │   ├── a-estrella/
│   │   ├── minimax-alfa-beta/
│   │   └── miller-rabin/
│   ├── components/
│   │   ├── content/            # Prosa, pruebas, quizzes y contenido multimedia
│   │   ├── layout/             # Cabecera, catálogo, tarjetas y tema
│   │   ├── player/             # Reproductor paso a paso
│   │   └── svg/                # Primitivas visuales compartidas
│   ├── core/                   # Motor agnóstico de reproducción y entrada
│   ├── lib/                    # Taxonomía, catálogo, esquema y utilidades
│   ├── pages/                  # Portada, algoritmo y páginas de taxonomía
│   └── styles/                 # Paleta y estilos globales
├── astro.config.mjs            # Astro, ruta base y fórmulas KaTeX
├── package.json
├── package-lock.json
└── LICENSE
```

Cada algoritmo vive en una carpeta autocontenida bajo `src/algorithms/<slug>/`. El motor no conoce
implementaciones concretas y la colección de Astro descubre las carpetas automáticamente; las
carpetas cuyo nombre empieza por `_` no se publican.

## 🚀 Cómo ejecutarlo

### Prerrequisitos

- Node.js 24 según `.nvmrc`; el paquete admite Node.js >= 22.23.4.
- npm 10 o posterior.
- Python 3.13 para ejecutar los doctests. La versión 3.12 también es válida si se necesita para
  Manim.

En Windows puedes usar `nvm-windows`; en otros sistemas puedes usar el gestor que prefieras.

```powershell
nvm use
npm ci
```

Si no utilizas `nvm`, instala la versión indicada en `.nvmrc` y continúa con `npm ci`.

### Desarrollo

```powershell
npm run dev
```

Abre `http://localhost:4321/algos-visualizer/`. El servidor usa la ruta base `/algos-visualizer/`,
igual que GitHub Pages.

### Build y vista previa

```powershell
npm run build
npm run preview
```

`npm run build` genera el sitio estático en `dist/`. `npm run preview` sirve esa salida con la
misma ruta base.

### Comprobaciones

| Comando                | Propósito                                            |
| ---------------------- | ---------------------------------------------------- |
| `npm run test`         | Pruebas unitarias con Vitest                         |
| `npm run test:py`      | Doctests de `src/algorithms/*/implementation.py`     |
| `npm run check`        | Tipos de TypeScript y componentes Astro              |
| `npm run lint`         | ESLint, incluida la regla de independencia del motor |
| `npm run format:check` | Verificación de formato con Prettier                 |
| `npm run format`       | Aplicar formato a los archivos del repositorio       |
| `npm run build`        | Construcción completa del sitio                      |

Para reproducir el conjunto que ejecuta CI:

```powershell
npm run lint
npm run format:check
npm run test
npm run test:py
npm run check
npm run build
```

El workflow `.github/workflows/deploy.yml` ejecuta estas comprobaciones en todas las ramas. Solo
publica en GitHub Pages cuando se integra en `main`.

## ➕ Cómo añadir algoritmos

Sigue la guía completa de [docs/como-agregar-algoritmo.md](docs/como-agregar-algoritmo.md).

1. Copia la plantilla a una carpeta cuyo `slug` sea el nombre del algoritmo en español y
   kebab-case.

   ```powershell
   Copy-Item -Recurse src/algorithms/_plantilla src/algorithms/mi-algoritmo
   ```

2. Mantén las piezas públicas en esa carpeta:

   | Archivo             | Responsabilidad                                     |
   | ------------------- | --------------------------------------------------- |
   | `index.mdx`         | Ficha validada, contenido, preguntas y componentes  |
   | `algorithm.ts`      | Implementación pura y `generateSteps(input)`        |
   | `algorithm.test.ts` | Oráculo, invariantes, último paso y casos borde     |
   | `pseudocode.ts`     | Líneas con identificadores estables                 |
   | `input.ts`          | Campos, validación, límites y entradas aleatorias   |
   | `implementation.py` | Implementación estándar con doctests                |
   | `Visualizer.tsx`    | Dibujo de cada instantánea                          |
   | `Demo.tsx`          | Isla que conecta el reproductor con el visualizador |

3. Completa el frontmatter de `index.mdx`. `title`, `summary`, `area`, `paradigms`, `techniques`,
   `cost.time`, `cost.space` y `lowerBound` son obligatorios. Los identificadores deben existir en
   `src/lib/taxonomy.ts`; si no existen, agrega una entrada allí.

4. Escribe las diez secciones obligatorias exactamente en el orden definido por
   [docs/guia-contenido.md](docs/guia-contenido.md):
   motivación, intuición, video, visualizador, pseudocódigo, generalización, correctitud, costo,
   cota inferior y referencias.

5. Añade las piezas opcionales que correspondan:
   `Comparison.tsx` y `naive.ts` para comparar; `Experiment.tsx` para medir; `references.ts` para
   las fuentes. Las pruebas del algoritmo deben seguir la constitución:
   al menos 100 entradas aleatorias con semilla fija, casos borde, coincidencia con el último paso
   e invariantes en cada paso.

6. Prepara el video con [docs/guia-manim.md](docs/guia-manim.md). Guarda el MP4 y la portada
   WebP en `public/videos/`, registra la música CC0 en `manim/musica/CREDITOS.md` y añade el
   recurso a `src/lib/credits.ts`.

7. Borra `plantilla.test.ts` de la copia y valida la página:

   ```powershell
   npm run test
   npm run test:py
   npm run lint
   npm run check
   npm run build
   ```

8. Mientras esté incompleto, usa `draft: true`: será visible solo en desarrollo. Cuando termine,
   cambia a `draft: false` y revisa tema claro, tema oscuro y un ancho de 360 px.

Antes de abrir una solicitud de incorporación de cambios, comprueba:

- [ ] El `slug` está en español y usa kebab-case.
- [ ] La ficha pasa el esquema Zod y todos los valores existen en la taxonomía.
- [ ] Las secciones obligatorias están presentes, con el título exacto y en orden.
- [ ] Pseudocódigo, Python y visualización usan las mismas variables e indexación.
- [ ] Las pruebas, los doctests, ESLint, Prettier y Astro pasan.
- [ ] Las cotas y los resultados no demostrados tienen una referencia.
- [ ] La autoevaluación tiene de 3 a 5 preguntas con explicación.
- [ ] El video dura de 30 a 90 segundos y pesa como máximo 4 MB.

## 🙏 Créditos

Este proyecto pertenece a estudiantes de Diseño y Análisis de Algoritmos de MATCOM, Universidad de
La Habana:

- Josué Javier Senarega Claro
- Ronald Cabrera Martínez
- Jery Rodríguez Fernández

**alg0.dev**, de midudev, sirvió como inspiración para la idea de pasos precomputados que se
recorren hacia delante y hacia atrás. El proyecto se usa bajo licencia MIT; su código no se copia
ni se importa en este repositorio.

Las fuentes, la música CC0 y los otros recursos de terceros aparecen con su origen y licencia en
la [página Acerca de](https://ronaldcbmtnz.github.io/algos-visualizer/acerca/) y en
[`src/lib/credits.ts`](src/lib/credits.ts). El código de algosMATCOM está disponible bajo licencia
MIT; consulta el archivo [LICENSE](LICENSE).

## 📚 Contribuir

- Lee [`.sdd/constitution.md`](.sdd/constitution.md) antes de cambiar el comportamiento del proyecto.
- Usa [docs/como-agregar-algoritmo.md](docs/como-agregar-algoritmo.md) para nuevas páginas.
- Consulta [docs/guia-visual.md](docs/guia-visual.md) antes de modificar estados o colores.
- Mantén el español correcto, los identificadores en inglés y los comentarios del código en español.
