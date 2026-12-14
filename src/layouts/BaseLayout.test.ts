import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import BaseLayout from './BaseLayout.astro';

describe('BaseLayout', () => {
  it('declara el idioma y pone el nombre del sitio en la pestaña (RNF-6, RNF-7)', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(BaseLayout, { props: { title: 'Huffman' } });

    expect(html).toContain('<html lang="es">');
    expect(html).toContain('<title>Huffman · algosMATCOM</title>');
  });

  it('sin JavaScript muestra también el panel de Python, que las pestañas dejan oculto', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(BaseLayout);

    const noscript = /<noscript>([\s\S]*?)<\/noscript>/.exec(html)?.[1] ?? '';
    expect(noscript).toMatch(/\[role='tabpanel'\]\[hidden\]\s*\{\s*display: block !important/);
  });
});
