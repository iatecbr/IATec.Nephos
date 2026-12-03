/**
 * Tests of the source of `@iatec/nephos-angular` that need the file system (DSA-150): the primary entry point
 * registers no element, the breakpoints match design.md, and the compact query is the one the components write.
 *
 * Run with: node --test scripts/package.test.mjs (inside packages/angular), part of npm run test:angular.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { blockTags, directivePath, generateAll, manifestTags, readBreakpoints, renderBreakpoints } from './generate.mjs';

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const repositoryRoot = join(packageRoot, '..', '..');
const read = (...path) => readFileSync(join(...path), 'utf8');

function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts') ? [path] : [];
  });
}

describe('the primary entry point', () => {
  it('imports no element of @iatec/nephos', () => {
    for (const file of sourceFiles(join(packageRoot, 'src'))) {
      assert.doesNotMatch(read(file), /from '@iatec\/nephos\/|import '@iatec\/nephos/, relative(packageRoot, file));
    }
  });
});

describe('the breakpoints', () => {
  const design = read(repositoryRoot, 'design.md');

  it('are the values of tokens_breakpoint in design.md, in rem', () => {
    assert.deepEqual(readBreakpoints(design), [
      { name: 'md', px: 768 },
      { name: 'lg', px: 1024 },
      { name: 'xl', px: 1280 },
      { name: 'xxl', px: 1600 },
    ]);
    assert.equal(read(packageRoot, 'src', 'platform', 'breakpoints.ts'), renderBreakpoints(readBreakpoints(design)));
    assert.match(read(packageRoot, 'src', 'platform', 'breakpoints.ts'), /md: '48rem',\n {2}lg: '64rem',/);
  });

  it('fail on a line of tokens_breakpoint the generator cannot read', () => {
    assert.throws(() => readBreakpoints('tokens_breakpoint:\n  md:  { valor: 768,  css: \'--nph-breakpoint-md\' }\n  lg: 1024\n'), /is not `name:/);
    assert.throws(() => readBreakpoints('tokens_layout:\n  x: 1\n'), /no tokens_breakpoint block/);
  });

  it('give the compact query that nph-dialog and nph-toast-region write', () => {
    const components = join(repositoryRoot, 'packages', 'web-components', 'src', 'components');
    for (const tag of ['nph-dialog', 'nph-toast-region']) {
      assert.match(read(components, tag, `${tag}.css`), /@media \(width < 48rem\)/, tag);
    }
    assert.match(read(packageRoot, 'src', 'platform', 'platform.ts'), /NPH_COMPACT_QUERY = `\(width < \$\{NPH_BREAKPOINTS\.md\}\)`/);
  });
});

describe('the directives of the elements', () => {
  const manifest = JSON.parse(read(repositoryRoot, 'packages', 'web-components', 'dist', 'custom-elements.json'));
  const tags = manifestTags(manifest);
  it('exist for every element of the manifest, and for no other', () => {
    assert.ok(tags.length > 0);
    const blocks = new Set(blockTags());
    for (const tag of tags) {
      assert.ok(existsSync(join(packageRoot, directivePath(tag, blocks))), `${tag} has no generated directive`);
    }
    /* The directives of the components sit in `<tag>/`, and those of the blocks in `blocs/<tag>/` (DSA-163). */
    const foldersIn = (root) =>
      readdirSync(root, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && existsSync(join(root, entry.name, `${entry.name}.directive.ts`)))
        .map((entry) => entry.name);
    const folders = [...foldersIn(packageRoot), ...foldersIn(join(packageRoot, 'blocs'))].sort();
    assert.deepEqual(folders, tags);
    assert.deepEqual(foldersIn(join(packageRoot, 'blocs')).sort(), [...blocks].sort());
  });
  it('are the committed output of the generator', () => {
    for (const [path, text] of generateAll()) {
      assert.equal(read(packageRoot, path), text, `${path} differs from the output of npm run generate:angular`);
    }
  });
  it('are not used with a schema in the package', () => {
    for (const file of sourceFiles(join(packageRoot, 'src'))) {
      assert.doesNotMatch(read(file), /CUSTOM_ELEMENTS_SCHEMA|NO_ERRORS_SCHEMA/, relative(packageRoot, file));
    }
  });
});
