# algosMATCOM

[![Desplegar en GitHub Pages](https://github.com/ronaldcbmtnz/algos-visualizer/actions/workflows/deploy.yml/badge.svg)](https://github.com/ronaldcbmtnz/algos-visualizer/actions/workflows/deploy.yml)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-blue.svg)](LICENSE)
[![Astro](https://img.shields.io/badge/Astro-7-ff5d01.svg)](https://astro.build/)

Sitio web: [ronaldcbmtnz.github.io/algos-visualizer](https://ronaldcbmtnz.github.io/algos-visualizer/)

## 🧭 Qué es

**algosMATCOM** es una web didáctica en español para estudiar Diseño y Análisis de Algoritmos
(DAA). Explica algoritmos más allá de su ejecución: muestra visualizaciones paso a paso,
demostraciones de correctitud, costos en peor caso y cotas inferiores, junto con implementaciones en
Python y videos cortos hechos con Manim.

La versión publicada contiene seis algoritmos: **Knuth-Morris-Pratt (KMP)**, **envolvente
convexa**, **Huffman**, **A\***, **minimax con poda α-β** y **Miller-Rabin**. El sitio permite
recorrer cada ejecución hacia delante y hacia atrás, cambiar la entrada, compararla con otro
algoritmo (la solución ingenua o una alternativa conocida), medir el costo empíricamente y responder
preguntas de autoevaluación.

## 🗂️ Estructura del repositorio

```text
algos-visualizer/
├── .github/workflows/          # CI y despliegue automático a GitHub Pages
├── .sdd/
│   ├── constitution.md         # Principios del proyecto
│   └── 001-plataforma/         # Spec, plan, tareas y validación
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
│   │   ├── content/            # Demostraciones, citas, cuestionarios y video
│   │   ├── home/               # Contenido de la portada
│   │   ├── layout/             # Cabecera, catálogo, tarjetas y tema
│   │   ├── player/             # Reproductor paso a paso
│   │   └── svg/                # Primitivas visuales compartidas
│   ├── core/                   # Motor agnóstico de reproducción y entrada
│   ├── layouts/                # Estructura común de las páginas
│   ├── lib/                    # Taxonomía, catálogo, esquema y utilidades
│   ├── pages/                  # Portada, algoritmo y páginas de taxonomía
│   ├── styles/                 # Paleta y estilos globales
│   └── content.config.ts       # Colección de algoritmos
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
- Python 3.13, solo para ejecutar los doctests y producir videos.

### Instalación

```powershell
git clone https://github.com/ronaldcbmtnz/algos-visualizer.git
cd algos-visualizer
npm ci
```

Si usas `nvm-windows`, elige antes la versión de Node con `nvm install 24` y `nvm use 24`: no lee
`.nvmrc`. Con `nvm` en Linux o macOS bastan `nvm install` y `nvm use`.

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

Un algoritmo es una carpeta en `src/algorithms/<slug>/`, sin tocar el reproductor, las páginas ni la
navegación. En resumen:

1. Copia la plantilla, con un `slug` en español y en kebab-case, y borra `plantilla.test.ts` de la
   copia:

   ```powershell
   Copy-Item -Recurse src/algorithms/_plantilla src/algorithms/mi-algoritmo
   ```

2. Completa la ficha y las secciones de `index.mdx`, la implementación con sus pasos y sus pruebas, el
   visualizador, el pseudocódigo, el Python y las referencias. Mientras tenga `draft: true`, solo se
   ve con `npm run dev`.
3. Haz el video con Manim ([docs/guia-manim.md](docs/guia-manim.md)).
4. Pasa las comprobaciones, cambia a `draft: false` y revisa la página en claro, en oscuro y a 360 px.

Los detalles de cada paso, las pruebas obligatorias y la lista de comprobación están en
[docs/como-agregar-algoritmo.md](docs/como-agregar-algoritmo.md); cómo se escribe la página, en
[docs/guia-contenido.md](docs/guia-contenido.md).

## 🙏 Créditos

Este proyecto pertenece a estudiantes de Diseño y Análisis de Algoritmos de MATCOM, Universidad de
La Habana:

- Josué Javier Senarega Claro
- Ronald Cabrera Martínez
- Jery Rodríguez Fernández

[**alg0.dev**](https://alg0.dev), de midudev, inspiró la idea de los pasos precomputados que se
recorren hacia delante y hacia atrás. Tiene licencia MIT, pero aquí no se copia ni se importa su
código.

Las fuentes, la música CC0 y los otros recursos de terceros aparecen con su origen y licencia en
la [página Acerca de](https://ronaldcbmtnz.github.io/algos-visualizer/acerca/) y en
[`src/lib/credits.ts`](src/lib/credits.ts). El código de algosMATCOM está disponible bajo licencia
MIT; consulta el archivo [LICENSE](LICENSE).

## 📚 Contribuir

- Lee [`.sdd/constitution.md`](.sdd/constitution.md) antes de cambiar el comportamiento del proyecto,
  y actualiza la [spec](.sdd/001-plataforma/spec.md) en el mismo commit que el código.
- Usa [docs/como-agregar-algoritmo.md](docs/como-agregar-algoritmo.md) para nuevas páginas.
- Consulta [docs/guia-visual.md](docs/guia-visual.md) antes de modificar estados o colores.
- Mantén el español correcto, los identificadores en inglés y los comentarios del código en español.
