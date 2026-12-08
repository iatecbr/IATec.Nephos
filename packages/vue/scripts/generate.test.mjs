/**
 * Tests of the generator of `@iatec/nephos-vue` (P151).
 *
 * Run with: node --test scripts/generate.test.mjs (inside packages/vue), part of npm run test:vue.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { generateAll, listenerName, readModels, renderElement, renderExports, wrapperPath } from './generate.mjs';
import { GenerateError } from './lib/read.mjs';
const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
describe('listenerName', () => {
  it('writes an nph- event and a native event as an on<Event> prop', () => {
    assert.equal(listenerName('nph-change'), 'onNphChange');
    assert.equal(listenerName('nph-tab-change'), 'onNphTabChange');
    assert.equal(listenerName('input'), 'onInput');
    assert.equal(listenerName('beforematch'), 'onBeforematch');
  });
});
describe('renderElement', () => {
  it('lists each nph- event with its detail and imports the detail from its module', () => {
    const text = renderElement({
      tag: 'nph-x',
      events: [
        { name: 'nph-open', detail: 'NphXDetail', module: 'nph-x' },
        { name: 'nph-close', detail: null, module: 'nph-x' },
      ],
    });
    assert.match(text, /import \{ NphX as NphXElement \} from '@iatec\/nephos\/nph-x';/);
    assert.match(text, /import type \{ NphXDetail \} from '@iatec\/nephos\/nph-x';/);
    assert.match(text, /import \{ defineNphElement \} from '..\/..\/internal\/define.js';/);
    assert.match(text, /export interface NphXEvents \{\n  'nph-open': NphXDetail;\n  'nph-close': null;\n\}/);
    assert.match(text, /defineNphElement<NphXElement, NphXEvents>\(\)\(\{/);
    assert.match(text, /events: \['nph-open', 'nph-close'\],/);
  });
  it('lists the properties, the boolean ones, the native events and the models', () => {
    const text = renderElement({
      tag: 'nph-x',
      events: [],
      native: ['change', 'input'],
      inputs: ['value', 'disabled'],
      booleans: ['disabled'],
      models: [{ name: 'modelValue', prop: 'value', event: 'input' }, { name: 'start', prop: 'start', event: 'change', kind: 'radio' }],
    });
    assert.match(text, /inputs: \['value', 'disabled'\],/);
    assert.match(text, /booleans: \['disabled'\],/);
    assert.match(text, /native: \['change', 'input'\],/);
    assert.match(text, /models: \[\{ name: 'modelValue', prop: 'value', event: 'input' \}, \{ name: 'start', prop: 'start', event: 'change', kind: 'radio' \}\],/);
  });
  it('writes an empty events interface and list for an element with no event at all', () => {
    const text = renderElement({ tag: 'nph-x', events: [] });
    assert.match(text, /export interface NphXEvents \{\}/);
    assert.match(text, /events: \[\],/);
  });
});
describe('readModels', () => {
  const elements = [
    { tag: 'nph-a', inputs: ['value', 'checked'], events: [{ name: 'nph-change' }], native: ['change', 'input'] },
    { tag: 'nph-b', inputs: ['value'], events: [], native: ['input'] },
  ];
  const table = (controls) => JSON.stringify({ controls });
  it('returns the models by tag, with the kind only when it is not the default', () => {
    const models = readModels(
      table({ 'nph-a': { models: [{ name: 'modelValue', prop: 'value', event: 'input' }, { name: 'checked', prop: 'checked', event: 'nph-change', kind: 'radio' }] } }),
      elements,
    );
    assert.deepEqual(models.get('nph-a'), [
      { name: 'modelValue', prop: 'value', event: 'input' },
      { name: 'checked', prop: 'checked', event: 'nph-change', kind: 'radio' },
    ]);
  });
  it('fails, naming the element, on a tag, a property, an event or a kind that does not exist, and on a name listed twice', () => {
    const fails = (controls, message) => assert.throws(() => readModels(table(controls), elements), (error) => error instanceof GenerateError && message.test(error.message));
    fails({ 'nph-z': { models: [] } }, /nph-z: .*not in the manifest/);
    fails({ 'nph-b': { models: [{ name: 'modelValue', prop: 'missing', event: 'input' }] } }, /nph-b: .*"missing"/);
    fails({ 'nph-b': { models: [{ name: 'modelValue', prop: 'value', event: 'change' }] } }, /nph-b: .*"change"/);
    fails({ 'nph-b': { models: [{ name: 'modelValue', prop: 'value', event: 'input', kind: 'odd' }] } }, /nph-b: .*"odd"/);
    fails({ 'nph-b': { models: [{ name: 'modelValue', prop: 'value', event: 'input' }, { name: 'modelValue', prop: 'value', event: 'input' }] } }, /nph-b: .*twice/);
    fails({ 'nph-b': { models: [{ name: 'modelValue', prop: 'value', event: 'input', kind: 'radio' }] } }, /nph-b: .*no "checked"/);
  });
});
describe('the generated package', () => {
  it('is up to date with the manifest, the source, the v-model table and design.md', () => {
    for (const [path, text] of generateAll()) {
      assert.ok(existsSync(join(packageRoot, path)), `${path} is missing: run npm run generate:vue`);
      assert.equal(readFileSync(join(packageRoot, path), 'utf8'), text, `${path} differs from the generator`);
    }
  });
  it('has one wrapper per element of the manifest', () => {
    const wrappers = [...readdirSync(join(packageRoot, 'src', 'elements')), ...readdirSync(join(packageRoot, 'src', 'blocs'))];
    const generated = [...generateAll().keys()].filter((path) => path.startsWith(join('src', 'elements')) || path.startsWith(join('src', 'blocs')));
    assert.equal(wrappers.length, generated.length);
  });
  it('writes a block under src/blocs, and a component under src/elements (DSA-163)', () => {
    const blocks = new Set(['nph-a']);
    assert.equal(wrapperPath('nph-a', blocks), 'src/blocs/nph-a/nph-a.ts');
    assert.equal(wrapperPath('nph-b', blocks), 'src/elements/nph-b/nph-b.ts');
  });
  it('exposes one entry point pattern for the elements and the plugin as the primary one', () => {
    assert.deepEqual(Object.keys(renderExports()), ['.', './nph-*', './package.json']);
  });
  it('gives each block its own entry point, in dist/blocs', () => {
    const exports = renderExports(new Set(['nph-b', 'nph-a']));
    assert.deepEqual(Object.keys(exports), ['.', './nph-*', './nph-a', './nph-b', './package.json']);
    assert.deepEqual(exports['./nph-a'], { types: './dist/blocs/nph-a/nph-a.d.ts', import: './dist/blocs/nph-a/nph-a.js' });
  });
  it('registers no element in the primary entry point: an element is imported on demand, and its types only as types', () => {
    const walk = (dir) =>
      readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) return entry.name === 'elements' || entry.name === 'blocs' ? [] : walk(path);
        return /\.ts$/.test(entry.name) && !/\.test\.ts$/.test(entry.name) ? [path] : [];
      });
    for (const file of walk(join(packageRoot, 'src'))) {
      assert.doesNotMatch(readFileSync(file, 'utf8'), /^import (?!type\b)[^\n]*['"]@iatec\/nephos\/nph-/m, file);
    }
  });
});
