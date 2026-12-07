import katex from 'katex';
import { defineHastPlugin, htmlToHast } from 'satteri';

/**
 * Plugin HAST para Sätteri (el procesador Markdown de Astro 7) que renderiza las
 * fórmulas con KaTeX en tiempo de build (REQ-4.6: se ven sin JavaScript).
 *
 * Sätteri, con `features.math`, convierte `$…$` en `<code class="math-inline">`
 * y un bloque `$$…$$` en líneas propias en `<pre><code class="math-display">`.
 * Este plugin sustituye esos nodos por el HTML de KaTeX.
 *
 * Una fórmula con TeX inválido hace fallar la construcción (`throwOnError`):
 * preferimos un error visible a una fórmula rota publicada.
 */
export const katexPlugin = defineHastPlugin({
  name: 'algosmatcom-katex',
  element: {
    filter: ['code'],
    visit(node, ctx) {
      const className = node.properties?.className;
      const classes = Array.isArray(className) ? className.map(String) : [];
      const display = classes.includes('math-display');
      if (!display && !classes.includes('math-inline')) return;

      const tex = ctx.textContent(node);
      let html: string;
      try {
        html = katex.renderToString(tex, {
          displayMode: display,
          throwOnError: true,
          output: 'htmlAndMathml',
        });
      } catch (error) {
        const where = ctx.fileURL ? ` en ${ctx.fileURL.pathname}` : '';
        const reason = error instanceof Error ? error.message : String(error);
        throw new Error(`Fórmula inválida${where}: "${tex}"\n${reason}`, { cause: error });
      }

      const parent = ctx.parent(node);
      const target =
        display && parent?.type === 'element' && parent.tagName === 'pre' ? parent : node;
      const fragment = htmlToHast(html, { fragment: true });
      ctx.replaceNode(target, fragment.type === 'root' ? fragment.children : [fragment]);
    },
  },
});
