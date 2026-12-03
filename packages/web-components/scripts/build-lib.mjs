/**
 * Builds the `@iatec/nephos` package into `dist/` (P70, amended by P75).
 *
 * Steps, in order. Any failure stops the build with its exit code:
 *   1. clean `dist/`;
 *   2. JavaScript, one ES module per component (`vite.config.lib.ts`);
 *   3. declarations, `.d.ts` (`tsconfig.build.json`), flattened to `dist/<name>/` (components and blocks), made valid for a consumer
 *      that resolves as `node16`/`nodenext`: relative specifiers get the `.js`
 *      extension, and the stylesheet import (`import './nph-label.css'`) is
 *      dropped, because it says nothing about a type;
 *   4. the two public stylesheets, copied as they are: the generated tokens
 *      and the native scrollbar color. Nothing about a token is changed here;
 *   5. the Custom Elements Manifest (`custom-elements-manifest.config.mjs`).
 *
 * Run with: npm run build:lib
 * Check the result with: npm run test:package, then npm run pack:check
 */
import { execFileSync } from 'node:child_process';
import { cpSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const require = createRequire(join(root, 'package.json'));

/**
 * The JavaScript entry of a CLI, read from the `bin` field of its package. It
 * runs with the same Node that runs this script, so no `node_modules/.bin` shim
 * (a shell script on Unix, a `.cmd` file on Windows) is executed.
 */
function entryOf(packageName, binName) {
  const manifestPath = require.resolve(`${packageName}/package.json`);
  const { bin } = require(manifestPath);
  return join(dirname(manifestPath), typeof bin === 'string' ? bin : bin[binName]);
}

function run(label, entry, args) {
  console.log(`\n> ${label}`);
  execFileSync(process.execPath, [entry, ...args], { cwd: root, stdio: 'inherit' });
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

run('javascript (vite)', entryOf('vite', 'vite'), ['build', '--config', 'vite.config.lib.ts']);
run('declarations (tsc)', entryOf('typescript', 'tsc'), ['--project', 'tsconfig.build.json']);

/**
 * `tsc` writes the declarations under `dist/components/<name>/` and `dist/blocs/<name>/` (the two source folders). The package
 * ships them flat, next to the JavaScript, `dist/<name>/<name>.d.ts`, which is what `exports` points to. A block's declaration
 * that names a component (`../../components/nph-x/nph-x`) is written as its sibling (`../nph-x/nph-x`).
 */
function flattenDeclarations() {
  for (const folder of ['components', 'blocs']) {
    const from = join(dist, folder);
    if (!existsSync(from)) continue;
    for (const entry of readdirSync(from, { withFileTypes: true })) {
      if (entry.isDirectory()) cpSync(join(from, entry.name), join(dist, entry.name), { recursive: true });
    }
    rmSync(from, { recursive: true, force: true });
  }
}
console.log('\n> declarations: flat layout');
flattenDeclarations();
/** Declarations are written by `tsc` as the source imports them: no extension. */
function fixDeclarations(folder) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      fixDeclarations(path);
    } else if (entry.name.endsWith('.d.ts')) {
      const text = readFileSync(path, 'utf8')
        .replace(/^import\s+['"]\.{1,2}\/[^'"]+\.css['"];\r?\n/gm, '')
        .replace(/(['"])\.\.\/\.\.\/components\//g, '$1../')
        .replace(/((?:from|import)\s+['"])(\.{1,2}\/[^'"]+)(['"])/g, (match, open, specifier, close) =>
          /\.[cm]?js$/.test(specifier) ? match : `${open}${specifier}.js${close}`,
        );
      writeFileSync(path, text);
    }
  }
}
console.log('\n> declarations: node16 resolution');
fixDeclarations(dist);

console.log('\n> stylesheets');
copyFileSync(join(root, 'src/tokens/generated/tokens.css'), join(dist, 'tokens.css'));
copyFileSync(join(root, 'src/styles/scrollbar.css'), join(dist, 'scrollbar.css'));
console.log('dist/tokens.css, dist/scrollbar.css');

run('custom elements manifest', entryOf('@custom-elements-manifest/analyzer', 'cem'), ['analyze', '--config', 'custom-elements-manifest.config.mjs']);

console.log('\nbuild:lib done: dist/');
