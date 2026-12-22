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

describe('the package that is published (DSA-160)', () => {
  /* What `npm pack ./dist/nephos-angular` ships is this folder, and the pipeline publishes that tarball. */
  const core = JSON.parse(read(packageRoot, '..', 'web-components', 'package.json'));
  const source = JSON.parse(read(packageRoot, 'package.json'));

  it('has the name, the version and the exact peer of the lockstep with @iatec/nephos', () => {
    assert.equal(manifest.name, '@iatec/nephos-angular');
    assert.equal(manifest.version, core.version);
    assert.equal(manifest.peerDependencies['@iatec/nephos'], core.version, 'a range would let a consumer mix release candidates');
  });

  it('is published to the same feed and under the same tag as @iatec/nephos', () => {
    assert.deepEqual(manifest.publishConfig, core.publishConfig);
    /* A release candidate goes to `rc` and a stable version to `latest` (P156). */
    assert.equal(manifest.publishConfig.tag, /^\d+\.\d+\.\d+$/.test(core.version) ? 'latest' : 'rc');
  });

  it('carries the README and the LICENSE, and the sources of the build do not leave it', () => {
    for (const file of ['README.md', 'LICENSE']) assert.ok(existsSync(join(built, file)), `${file} is not in the output folder`);
    assert.equal(read(built, 'LICENSE'), read(packageRoot, '..', '..', 'LICENSE'));
    assert.equal(read(built, 'README.md'), read(packageRoot, 'README.md'));
    assert.equal(manifest.scripts, undefined, 'the scripts of the source package would run in the consumer');
    assert.equal(manifest.devDependencies, undefined);
    assert.equal(manifest.private, undefined);
  });

  it('declares the same peers as the source, and no dependency', () => {
    assert.deepEqual(manifest.peerDependencies, source.peerDependencies);
    assert.equal(manifest.dependencies, undefined, 'the package has only peers (P146 item 3)');
  });
});

describe('the import lines of the documentation (DSA-160)', () => {
  const repositoryRoot = join(packageRoot, '..', '..');
  const documents = ['docs/consuming.md', 'docs/consuming.pt-BR.md', 'docs/consuming.es.md', 'packages/angular/README.md'];
  const importLine = /import\s+(?:type\s+)?(?:\{([^}]*)\}|\*\s+as\s+\w+|\w+)?\s*(?:from\s+)?['"](@iatec\/nephos-angular(?:\/[^'"]*)?)['"]/g;

  /** Whether the declaration file of an entry point exports `name`, as a declaration or in its `export { }` list. */
  function exportsName(declarations, name) {
    const declared = new RegExp(`^export (?:declare )?(?:abstract )?(?:class|function|const|interface|type|enum) ${name}\\b`, 'm');
    const listed = [...declarations.matchAll(/^export (?:type )?\{([^}]*)\}/gm)].some((match) =>
      match[1].split(',').some((entry) => entry.trim().split(/\s+as\s+/).pop() === name),
    );
    return declared.test(declarations) || listed;
  }

  for (const document of documents) {
    it(`${document} imports only entry points that exist, and only names they export`, () => {
      const text = read(repositoryRoot, document);
      let lines = 0;
      for (const match of text.matchAll(importLine)) {
        lines += 1;
        const specifier = match[2];
        const subpath = specifier === '@iatec/nephos-angular' ? '.' : `./${specifier.slice('@iatec/nephos-angular/'.length)}`;
        /* `<tag>` is the placeholder of a sentence about every element, not an import. */
        if (subpath.includes('<')) continue;
        const entry = manifest.exports[subpath];
        assert.ok(entry !== undefined, `${document}: "${specifier}" is not an entry point of the package`);
        const declarations = read(built, entry.types);
        for (const name of (match[1] ?? '').split(',').map((entry) => entry.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]).filter(Boolean)) {
          assert.ok(exportsName(declarations, name), `${document}: "${specifier}" does not export ${name}`);
        }
      }
      assert.ok(lines > 0, `${document} shows no import of the package`);
    });
  }
});
