/**
 * Library build of the `@iatec/nephos` package (P70, amended by P75).
 *
 * One entry per component, ESM only, written to `dist/<name>/<name>.js`, the
 * same layout `tsc` gives the declarations (`tsconfig.build.json`). A component
 * that another one imports (`nph-icon`) stays its own entry file and the
 * others import it, so no component is defined twice; code that several
 * entries share and that is not a component goes to `dist/shared/`.
 *
 * `lit` and `@fortawesome/*` are peer dependencies and never enter the build. The D3 math modules of
 * `nph-chart` (`d3-array`, `d3-scale`, `d3-shape`) are dev dependencies and ARE bundled into it (DSA-101), and so is
 * `@a2ui/web_core` into the `a2ui/index` entry (P157, item 1).
 * The CSS imported with `?inline` is inlined as a string by Vite itself, and so are the
 * illustrations of `nph-empty` (a data URI, P84 amended by DSA-115): the package emits no
 * asset file. The only CSS that is not `?inline`, the global style of `nph-label` (P62.1), is
 * turned into a JavaScript side effect by `injectGlobalCss`, below.
 */
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));
/** The transports of A2UI that the package publishes, each its own entry (P157, item 6). */
const A2UI_TRANSPORTS = ['memory', 'mock', 'fetch-jsonl', 'sse', 'websocket'];
/** The two source folders of the package: the components and the blocks (`src/blocs`). Both write to the same flat `dist/`. */
const sourceDirs = [`${root}src/components`, `${root}src/blocs`];
/** `src/components/<name>/<name>.ts` and `src/blocs/<name>/<name>.ts` are the entries of the element `<name>`. */
const entries = {
  ...Object.fromEntries(
    sourceDirs.flatMap((dir) =>
      readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && entry.name.startsWith('nph-'))
        .map((entry) => [`${entry.name}/${entry.name}`, `${dir}/${entry.name}/${entry.name}.ts`]),
    ),
  ),
  /* `@iatec/nephos/a2ui` (P157, item 4): one entry, so the A2UI code loads only where it is imported. */
  'a2ui/index': `${root}src/a2ui/index.ts`,
  /* `a2ui/transports/memory`, `mock`, `fetch-jsonl`, `sse` and `websocket` (P157, item 6): one entry per transport. */
  ...Object.fromEntries(A2UI_TRANSPORTS.map((name) => [`a2ui/transports/${name}`, `${root}src/a2ui/transports/${name}.ts`])),
};
const GLOBAL_CSS_MARKER = '\0nephos-global-css:';
/** The id must not end in `.css`, or Vite would treat the module as a stylesheet. */
const GLOBAL_CSS_SUFFIX = '.js';

/**
 * A component without Shadow DOM, `nph-label`, imports its CSS as a plain
 * side-effect (`import './nph-label.css'`). A library build would emit that
 * CSS as a separate file that no import line brings in. This plugin replaces
 * such an import with a module that adopts the stylesheet once on the
 * document, so `import '@iatec/nephos/nph-label'` alone is enough in any
 * bundler, or with no bundler at all.
 *
 * `adoptedStyleSheets` is used, and not a `<style>` element, because it is not
 * blocked by a `style-src` Content Security Policy without `unsafe-inline`.
 * A `<style>` element is the fallback for a browser without constructable
 * stylesheets.
 */
function injectGlobalCss(): Plugin {
  /* The virtual id carries the file name only, so no local path reaches `dist/`. */
  const files = new Map<string, string>();
  return {
    name: 'nephos-inject-global-css',
    enforce: 'pre',
    async resolveId(source, importer) {
      if (!source.endsWith('.css') || source.includes('?') || importer === undefined) return null;
      const resolved = await this.resolve(source, importer, { skipSelf: true });
      if (resolved === null) return null;
      const name = resolved.id.split('/').pop() ?? resolved.id;
      files.set(name, resolved.id);
      return `${GLOBAL_CSS_MARKER}${name}${GLOBAL_CSS_SUFFIX}`;
    },
    load(id) {
      if (!id.startsWith(GLOBAL_CSS_MARKER)) return null;
      const name = id.slice(GLOBAL_CSS_MARKER.length, -GLOBAL_CSS_SUFFIX.length);
      const file = files.get(name);
      if (file === undefined) return null;
      return `
import css from ${JSON.stringify(`${file}?inline`)};

const key = Symbol.for(${JSON.stringify(`nephos:global-css:${name}`)});

if (typeof document !== 'undefined' && !globalThis[key]) {
  globalThis[key] = true;
  if (typeof CSSStyleSheet !== 'undefined' && 'adoptedStyleSheets' in document) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  } else {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
  }
}
`;
    },
  };
}

/**
 * The bundler opens each module it inlines with a comment that names its path from the folder it runs in. The package runs
 * from `packages/web-components` and its dependencies are installed at the repository root, so a dependency would read
 * `// ../../node_modules/d3-array/...`. The label goes back to `// node_modules/...`, the text it had before the package
 * moved (DSA-134): only that comment changes, and the package stays the same file.
 */
function dependencyLabels(): Plugin {
  return {
    name: 'nephos-dependency-labels',
    renderChunk(code) {
      const relabeled = code.replace(/^\/\/ (?:\.\.\/)+node_modules\//gm, '// node_modules/');
      return relabeled === code ? null : { code: relabeled, map: null };
    },
  };
}

export default defineConfig({
  plugins: [injectGlobalCss(), dependencyLabels()],
  // The output is a library, never a page: nothing to copy from `public/`.
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    target: 'es2022',
    minify: false,
    sourcemap: false,
    lib: {
      entry: entries,
      formats: ['es'],
    },
    rollupOptions: {
      external: [/^lit(\/.*)?$/, /^@fortawesome\//],
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'shared/[name]-[hash].js',
      },
    },
  },
});
