/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url';
import { getViteConfig } from 'astro/config';

// getViteConfig carga la configuración de Astro, así las pruebas pueden renderizar componentes
// .astro con la API de contenedor (experimental_AstroContainer).
export default getViteConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
    exclude: ['alg0.dev/**', 'node_modules/**', 'dist/**'],
    // Con la configuración de Astro cargada, preparar cada archivo tarda más; con todas las pruebas
    // en paralelo, los límites por defecto (5 s y 10 s) se quedan cortos para las de interfaz.
    testTimeout: 15_000,
    hookTimeout: 60_000,
  },
});
