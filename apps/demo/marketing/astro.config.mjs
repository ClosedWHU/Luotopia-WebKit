import { createRequire } from 'node:module';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

const requireFromAstro = createRequire(
  createRequire(import.meta.url).resolve('astro/package.json'),
);
const requireFromVite = createRequire(requireFromAstro.resolve('vite/package.json'));
const postcss = requireFromVite('postcss');

const LEGACY_WEBVIEW_TARGETS = ['chrome66', 'safari12', 'firefox68', 'edge88'];

/**
 * Unwrap Tailwind v4's `@layer` blocks in the built CSS so pre-Chromium 99
 * WebViews (including Chromium 92) do not discard the entire stylesheet.
 */
function flattenCssLayers() {
  return {
    name: 'luotopia-flatten-css-layers',
    enforce: 'post',
    async generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type !== 'asset' || !file.fileName.endsWith('.css')) continue;
        const source =
          typeof file.source === 'string'
            ? file.source
            : Buffer.from(file.source).toString('utf8');
        if (!source.includes('@layer')) continue;

        const root = postcss.parse(source, { from: file.fileName });
        let found = true;
        while (found) {
          found = false;
          root.walkAtRules('layer', (rule) => {
            found = true;
            if (rule.nodes && rule.nodes.length > 0) rule.replaceWith(rule.nodes);
            else rule.remove();
            return false;
          });
        }
        file.source = root.toString();
      }
    },
  };
}

export default defineConfig({
  base: '/marketing',
  outDir: '../out/marketing',
  vite: {
    plugins: [flattenCssLayers(), tailwindcss({ optimize: false })],
    build: {
      target: LEGACY_WEBVIEW_TARGETS,
      cssTarget: LEGACY_WEBVIEW_TARGETS,
    },
  },
});
