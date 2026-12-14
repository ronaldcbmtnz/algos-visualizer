// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import { satteri } from '@astrojs/markdown-satteri';
import tailwindcss from '@tailwindcss/vite';
import { katexPlugin } from './src/lib/markdown/katex.ts';

// El sitio vive en GitHub Pages bajo /algos-visualizer/ (RNF-5).
// Todo enlace interno debe pasar por withBase() de src/lib/url.ts.
export default defineConfig({
  site: 'https://ronaldcbmtnz.github.io',
  base: '/algos-visualizer',
  trailingSlash: 'always',
  // Los estilos (unos 19 KB comprimidos) van dentro del HTML: en una 4G lenta, pedirlos aparte retrasa
  // más de medio segundo el primer pintado y lo acerca al límite de 2,5 s de RNF-1 (T48).
  build: { inlineStylesheets: 'always' },
  integrations: [react(), mdx()],
  markdown: {
    processor: satteri({
      features: { math: true },
      hastPlugins: [katexPlugin],
    }),
  },
  vite: {
    plugins: [tailwindcss()],
    // Carpetas que no forman parte del sitio. Vigilar el entorno de Python de manim/ (más de 9000
    // archivos) retrasaba mucho el arranque de `npm run dev`.
    server: { watch: { ignored: ['**/manim/**', '**/alg0.dev/**', '**/dist/**'] } },
  },
  devToolbar: { enabled: false },
});
