/**
 * Tests of the output folder of the package (DSA-149): each entry point imports only its own element, the primary one imports no
 * element, every element of the manifest has its entry point, and the imports that register an element are kept by a bundler.
 *
 * It reads `dist/nephos-angular`, so `npm run build:angular` runs first. Run with: node --test scripts/entry-points.test.mjs
 * (inside packages/angular), part of npm run test:angular.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { manifestTags, renderEntryPoints, ROUTER_LINK_TAGS } from './generate.mjs';

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const built = join(packageRoot, 'dist', 'nephos-angular');
const read = (...path) => readFileSync(join(...path), 'utf8');

assert.ok(existsSync(join(built, 'package.json')), 'dist/nephos-angular does not exist: run npm run build:angular first.');

const manifest = JSON.parse(read(built, 'package.json'));
const tags = manifestTags(JSON.parse(read(packageRoot, '..', 'web-components', 'dist', 'custom-elements.json')));
const bundle = (tag) => join(built, 'fesm2022', tag === null ? 'iatec-nephos-angular.mjs' : `iatec-nephos-angular-${tag}.mjs`);

/** The modules a bundle imports at run time: `import ... from 'x'` and `import 'x'`, not `import type`. */
function runtimeImports(text) {
  return [...text.matchAll(/^import\s+(?:[^'"]*?\s+from\s+)?["']([^"']+)["'];?$/gm)].map((match) => match[1]);
}

describe('the entry points of the output folder', () => {
  it('are one per element of the manifest, and the primary one', () => {
    const subpaths = Object.keys(manifest.exports).filter((key) => key !== './package.json');
    assert.deepEqual(subpaths, Object.keys(renderEntryPoints(tags)));
    for (const tag of tags) {
      assert.deepEqual(manifest.exports[`./${tag}`], {
        types: `./types/iatec-nephos-angular-${tag}.d.ts`,
        default: `./fesm2022/iatec-nephos-angular-${tag}.mjs`,
      });
      assert.ok(existsSync(bundle(tag)), `${tag} has no bundle`);
      assert.ok(existsSync(join(built, 'types', `iatec-nephos-angular-${tag}.d.ts`)), `${tag} has no declaration file`);
    }
  });

  it('share no chunk: each bundle stands alone', () => {
    const bundles = readdirSync(join(built, 'fesm2022')).filter((name) => name.endsWith('.mjs'));
    /* The elements, the primary entry point, `/router` (DSA-151), `/toast` (DSA-152) and `/dialog` (DSA-153). */
    assert.equal(bundles.length, tags.length + 4);
    for (const name of bundles) {
      assert.deepEqual(runtimeImports(read(built, 'fesm2022', name)).filter((module) => module.startsWith('.')), [], name);
    }
  });

  it('import, of the library, only their own element', () => {
    for (const tag of tags) {
      const library = runtimeImports(read(bundle(tag))).filter((module) => module.startsWith('@iatec/'));
      /* The elements that draw links from data take `NphRouterLinks` as a host directive, from `/router` (DSA-151). */
      const expected = ROUTER_LINK_TAGS.includes(tag) ? [`@iatec/nephos-angular/router`, `@iatec/nephos/${tag}`] : [`@iatec/nephos/${tag}`];
      assert.deepEqual([...new Set(library)].sort(), expected, tag);
    }
  });

  it('import, outside the library, only Angular', () => {
    for (const tag of tags) {
      for (const module of runtimeImports(read(bundle(tag))).filter((name) => !name.startsWith('@iatec/'))) {
        assert.match(module, /^@angular\/(core|forms\/signals)$/, `${tag} imports ${module}`);
      }
    }
  });

  it('have a router entry point that registers no element and imports only Angular and the primary entry point', () => {
    assert.deepEqual(manifest.exports['./router'], {
      types: './types/iatec-nephos-angular-router.d.ts',
      default: './fesm2022/iatec-nephos-angular-router.mjs',
    });
    const imports = runtimeImports(read(built, 'fesm2022', 'iatec-nephos-angular-router.mjs'));
    assert.deepEqual(
      imports.filter((module) => module.startsWith('@iatec/')),
      ['@iatec/nephos-angular'],
    );
    for (const module of imports.filter((name) => !name.startsWith('@iatec/'))) {
      assert.match(module, /^@angular\/(core|common|router)$/, module);
    }
  });
  it('have a toast entry point that imports only Angular and the primary entry point, and loads the elements on demand', () => {
    assert.deepEqual(manifest.exports['./toast'], {
      types: './types/iatec-nephos-angular-toast.d.ts',
      default: './fesm2022/iatec-nephos-angular-toast.mjs',
    });
    const text = read(built, 'fesm2022', 'iatec-nephos-angular-toast.mjs');
    const imports = runtimeImports(text);
    assert.deepEqual(imports.filter((module) => module.startsWith('@iatec/')), ['@iatec/nephos-angular']);
    for (const module of imports.filter((name) => !name.startsWith('@iatec/'))) assert.equal(module, '@angular/core');
    assert.match(text, /import\(["']@iatec\/nephos\/nph-toast-region["']\)/);
    assert.match(text, /import\(["']@iatec\/nephos\/nph-notification["']\)/);
  });
  it('have a dialog entry point that imports Angular, the portal, rxjs and the primary entry point, and loads nph-dialog on demand', () => {
    assert.deepEqual(manifest.exports['./dialog'], {
      types: './types/iatec-nephos-angular-dialog.d.ts',
      default: './fesm2022/iatec-nephos-angular-dialog.mjs',
    });
    const text = read(built, 'fesm2022', 'iatec-nephos-angular-dialog.mjs');
    const imports = runtimeImports(text);
    assert.deepEqual(imports.filter((module) => module.startsWith('@iatec/')), ['@iatec/nephos-angular']);
    for (const module of imports.filter((name) => !name.startsWith('@iatec/'))) {
      assert.match(module, /^(@angular\/(core|cdk\/portal)|rxjs)$/, module);
    }
    assert.match(text, /import\(["']@iatec\/nephos\/nph-dialog["']\)/);
  });
  it('have a primary entry point that registers no element', () => {
    const imports = runtimeImports(read(bundle(null)));
    assert.deepEqual(
      imports.filter((module) => module.startsWith('@iatec/')),
      [],
      'the primary entry point imports an element',
    );
  });

  it('keep the import that registers the element: the bundles of the elements have side effects, the primary one has none', () => {
    assert.deepEqual(manifest.sideEffects, ['./fesm2022/iatec-nephos-angular-nph-*.mjs']);
    const matches = (file) => new RegExp(`^${manifest.sideEffects[0].replace(/[.]/g, '\\.').replace('*', '[^/]*')}$`).test(file);
    for (const tag of tags) assert.ok(matches(`./fesm2022/iatec-nephos-angular-${tag}.mjs`), tag);
    assert.ok(!matches('./fesm2022/iatec-nephos-angular.mjs'));
  });
});
