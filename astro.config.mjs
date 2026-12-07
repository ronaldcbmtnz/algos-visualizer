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
  integrations: [react(), mdx()],
  markdown: {
    processor: satteri({
      features: { math: true },
      hastPlugins: [katexPlugin],
    }),
  },
  vite: {
    plugins: [tailwindcss()],
  },
  devToolbar: { enabled: false },
});
