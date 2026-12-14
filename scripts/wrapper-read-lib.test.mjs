/**
 * Tests of the reader the three wrapper generators share (`scripts/wrapper-read-lib.mjs`): what it reads from the manifest and the
 * source, every case where it must fail instead of guessing, and that the three generators get the same answer from it.
 *
 * Run with: node --test scripts/wrapper-read-lib.test.mjs, part of npm run test:generators.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { resolveElement as resolveAngular } from '../packages/angular/scripts/generate.mjs';
import { resolveElement as resolveReact } from '../packages/react/scripts/lib/read.mjs';
import { resolveElement as resolveVue } from '../packages/vue/scripts/lib/read.mjs';
import { loadElementContext } from './wrapper-write-lib.mjs';
import {
  className,
  createGenerateError,
  createReader,
  exportedNames,
  firedEvents,
  importedElementTypes,
  manifestTags,
  outputName,
  readNativeEvents,
  writableMembers,
} from './wrapper-read-lib.mjs';

const GenerateError = createGenerateError('sample');
const reader = createReader(GenerateError);

const field = (name, extra = {}) => ({ kind: 'field', name, privacy: 'public', type: { text: 'string' }, ...extra });
const declarationOf = (extra = {}) => ({ kind: 'class', name: 'NphSample', tagName: 'nph-sample', customElement: true, ...extra });
const manifestOf = (...declarations) => ({
  modules: declarations.map((declaration) => ({ path: `dist/${declaration.tagName}/${declaration.tagName}.js`, declarations: [declaration] })),
});
const context = (manifest, sources, declarations = {}) => ({
  manifest,
  readSource: (tag) => sources[tag],
  readDeclarations: (tag) => declarations[tag] ?? `export declare class ${className(tag)} extends HTMLElement {}\nexport interface Detail {}\n`,
});

describe('createGenerateError', () => {
  it('names the command of the generator and the element in the message', () => {
    const error = new (createGenerateError('react'))('nph-tabs', 'boom');
    assert.equal(error.message, '[generate:react] nph-tabs: boom');
    assert.equal(error.name, 'GenerateError');
    assert.ok(error instanceof Error);
  });
  it('gives each generator a class of its own, so one is never taken for another', () => {
    const react = createGenerateError('react');
    const vue = createGenerateError('vue');
    assert.ok(!(new react('nph-a', 'x') instanceof vue));
  });
});

describe('names', () => {
  it('writes the class of an element and the output of an event', () => {
    assert.equal(className('nph-togglebutton'), 'NphTogglebutton');
    assert.equal(className('nph-split-button'), 'NphSplitButton');
    assert.equal(outputName('nph-tab-change'), 'nphTabChange');
  });
});

describe('manifestTags', () => {
  it('lists each custom element once, sorted, and ignores what is not one', () => {
    const manifest = {
      modules: [
        { declarations: [declarationOf({ tagName: 'nph-b' }), { kind: 'class', name: 'Plain' }] },
        { declarations: [declarationOf({ tagName: 'nph-a' }), declarationOf({ tagName: 'nph-b' })] },
      ],
    };
    assert.deepEqual(manifestTags(manifest), ['nph-a', 'nph-b']);
  });
});

describe('writableMembers', () => {
  it('keeps the public fields that can be written and drops the rest', () => {
    const members = [
      field('text'),
      field('role'),
      field('tabindex'),
      field('secret', { privacy: 'private' }),
      field('count', { static: true }),
      field('size', { readonly: true }),
      { kind: 'method', name: 'focus', privacy: 'public' },
    ];
    assert.deepEqual(writableMembers({ members }).map((member) => member.name), ['text']);
  });
  it('is empty for a declaration with no members', () => {
    assert.deepEqual(writableMembers({}), []);
  });
});

describe('the events fired by the source', () => {
  const source = `
    const CHANGE = 'nph-change';
    class X {
      go() {
        this.dispatchEvent(new CustomEvent<ChangeDetail>(CHANGE));
        this.dispatchEvent(new Event('input'));
        this.dispatchEvent(new CustomEvent('toggle'));
      }
    }`;
  it('readNativeEvents lists the events that are not nph- events, by string or constant', () => {
    assert.deepEqual(readNativeEvents(source).sort(), ['input', 'toggle']);
  });
  it('firedEvents lists every event, nph- ones included', () => {
    assert.deepEqual([...firedEvents(source)].sort(), ['input', 'nph-change', 'toggle']);
  });
});

describe('readEvents', () => {
  it('reads the name from a string, a constant and a method that forwards it, and the detail from the type argument', () => {
    const events = reader.readEvents(
      'nph-sample',
      `
      const OPEN = 'nph-open';
      class X {
        fire<T>(name: string, detail: T) { this.dispatchEvent(new CustomEvent<T>(name, { detail })); }
        a() { this.dispatchEvent(new CustomEvent<OpenDetail>(OPEN)); }
        b() { this.fire<CloseDetail>('nph-close', { id: 1 }); }
        c() { this.dispatchEvent(new CustomEvent('nph-plain')); }
        d() { this.dispatchEvent(new CustomEvent('native')); }
      }`,
    );
    assert.deepEqual(
      events.map(({ name, detail, constant }) => ({ name, detail, constant })),
      [
        { name: 'nph-open', detail: 'OpenDetail', constant: 'OPEN' },
        { name: 'nph-close', detail: 'CloseDetail', constant: null },
        { name: 'nph-plain', detail: null, constant: null },
      ],
    );
  });
  it('fails, naming the element and the generator, when an event name is computed', () => {
    assert.throws(
      () => reader.readEvents('nph-sample', 'class X { a(n: string) { this.dispatchEvent(new CustomEvent(`x-${n}`)); } }'),
      (error) => error instanceof GenerateError && /^\[generate:sample\] nph-sample: the event at line 1 is not named/.test(error.message),
    );
  });
  it('fails when one event is fired with two details', () => {
    assert.throws(
      () => reader.readEvents('nph-sample', "class X { a() { new CustomEvent<A>('nph-x'); new CustomEvent<B>('nph-x'); } }"),
      /"nph-x" is fired with two details, A and B/,
    );
  });
  it('fails when a detail is not a named type', () => {
    assert.throws(() => reader.readEvents('nph-sample', "class X { a() { new CustomEvent<Array<string>>('nph-x'); } }"), /is not a named type the module exports/);
  });
});

describe('checkManifestEvents', () => {
  it('accepts an event the source fires, by name or by the constant that holds it', () => {
    const events = [{ name: 'nph-open', detail: null, constant: 'OPEN' }];
    reader.checkManifestEvents('nph-sample', { events: [{ name: 'nph-open' }, { name: 'OPEN' }, { name: 'click' }] }, events);
  });
  it('fails on an event of the library that the source does not fire', () => {
    assert.throws(
      () => reader.checkManifestEvents('nph-sample', { events: [{ name: 'nph-gone' }] }, []),
      /the manifest lists the event nph-gone, which the source does not fire/,
    );
  });
  it('ignores an event the analyzer could not name', () => {
    reader.checkManifestEvents('nph-sample', { events: [{ description: 'computed' }] }, []);
  });
});

describe('superclassChain', () => {
  const child = declarationOf({ name: 'NphChild', tagName: 'nph-child', superclass: { name: 'NphParent', module: 'dist/nph-parent/nph-parent.js' } });
  const parent = declarationOf({ name: 'NphParent', tagName: 'nph-parent' });
  it('lists the element and its parents that are elements, nearest first', () => {
    assert.deepEqual(reader.superclassChain(manifestOf(child, parent), 'nph-child'), ['nph-child', 'nph-parent']);
  });
  it('fails on a superclass module that is not an element and on a cycle', () => {
    const odd = declarationOf({ superclass: { name: 'X', module: 'dist/shared/x.js' } });
    assert.throws(() => reader.superclassChain(manifestOf(odd), 'nph-sample'), /is not the module of an element/);
    const a = declarationOf({ name: 'NphA', tagName: 'nph-a', superclass: { name: 'NphB', module: 'dist/nph-b/nph-b.js' } });
    const b = declarationOf({ name: 'NphB', tagName: 'nph-b', superclass: { name: 'NphA', module: 'dist/nph-a/nph-a.js' } });
    assert.throws(() => reader.superclassChain(manifestOf(a, b), 'nph-a'), /cycle at nph-a/);
  });
  it('fails, asking for the build, on an element that is not in the manifest', () => {
    assert.throws(() => reader.findDeclaration(manifestOf(), 'nph-missing'), /Run npm run build:lib first/);
  });
});

describe('resolveElementParts', () => {
  const fires = "class X { a() { this.dispatchEvent(new CustomEvent<Detail>('nph-open')); this.dispatchEvent(new Event('toggle')); } }";
  it('returns the declaration, the nph- events and, when asked, the native ones with input and change', () => {
    const manifest = manifestOf(declarationOf());
    const parts = reader.resolveElementParts('nph-sample', context(manifest, { 'nph-sample': fires }), { native: true });
    assert.equal(parts.declaration.name, 'NphSample');
    assert.deepEqual(parts.events.map((event) => [event.name, event.detail, event.module]), [['nph-open', 'Detail', 'nph-sample']]);
    assert.deepEqual(parts.native, ['change', 'input', 'toggle']);
  });
  it('leaves the native events at input and change, never read, when not asked', () => {
    const parts = reader.resolveElementParts('nph-sample', context(manifestOf(declarationOf()), { 'nph-sample': fires }));
    assert.deepEqual(parts.native, ['change', 'input']);
  });
  it('takes the detail type from the element whose module the source imports it from', () => {
    const source = "import type { Detail } from '../nph-other/nph-other'; class X { a() { new CustomEvent<Detail>('nph-open'); } }";
    const other = declarationOf({ name: 'NphOther', tagName: 'nph-other' });
    const parts = reader.resolveElementParts(
      'nph-sample',
      context(manifestOf(declarationOf(), other), { 'nph-sample': source, 'nph-other': '' }),
    );
    assert.equal(parts.events[0].module, 'nph-other');
  });
  it('fails when the class is not the one the tag names, when the module does not export it and when it lacks a detail type', () => {
    assert.throws(
      () => reader.resolveElementParts('nph-sample', context(manifestOf(declarationOf({ name: 'Other' })), { 'nph-sample': '' })),
      /the class is Other, not NphSample/,
    );
    assert.throws(
      () => reader.resolveElementParts('nph-sample', context(manifestOf(declarationOf()), { 'nph-sample': '' }, { 'nph-sample': 'export {};' })),
      /@iatec\/nephos\/nph-sample does not export NphSample/,
    );
    assert.throws(
      () =>
        reader.resolveElementParts(
          'nph-sample',
          context(manifestOf(declarationOf()), { 'nph-sample': fires }, { 'nph-sample': 'export declare class NphSample {}' }),
        ),
      /does not export Detail/,
    );
  });
  it('merges the events of the parent and fails when the two fire one event with two details', () => {
    const parent = declarationOf({ name: 'NphParent', tagName: 'nph-parent' });
    const child = declarationOf({ name: 'NphChild', tagName: 'nph-child', superclass: { name: 'NphParent', module: 'dist/nph-parent/nph-parent.js' } });
    const sources = { 'nph-parent': "class P { a() { new CustomEvent<A>('nph-x'); } }", 'nph-child': "class C { a() { new CustomEvent<B>('nph-x'); } }" };
    assert.throws(
      () => reader.resolveElementParts('nph-child', context(manifestOf(child, parent), sources)),
      /"nph-x" is fired with two details, B in nph-child and A in nph-parent/,
    );
  });
});

describe('importedElementTypes and exportedNames', () => {
  it('maps a name to the element whose module it is imported from', () => {
    const imported = importedElementTypes("import type { A, B } from '../nph-one/nph-one'; import { C } from './local'; import D from '../nph-two/nph-two';");
    assert.deepEqual([...imported], [['A', 'nph-one'], ['B', 'nph-one']]);
  });
  it('lists the names a declaration file exports, by class, interface, type, variable and export list', () => {
    const names = exportedNames('export declare class A {}\nexport interface B {}\nexport type C = 1;\nexport declare const D: 1;\ndeclare const E: 1;\nexport { E as F };');
    assert.deepEqual([...names].sort(), ['A', 'B', 'C', 'D', 'F']);
  });
});

describe('readBreakpoints', () => {
  it('reads the px of each breakpoint of design.md', () => {
    const design = "tokens_breakpoint:\n  sm: { valor: 640, css: '--nph-breakpoint-sm' }\n  md: { valor: 768, css: '--nph-breakpoint-md' }\nother:\n";
    assert.deepEqual(reader.readBreakpoints(design), [{ name: 'sm', px: 640 }, { name: 'md', px: 768 }]);
  });
  it('fails when the block is missing or a line does not have the shape', () => {
    assert.throws(() => reader.readBreakpoints('nothing'), /no tokens_breakpoint block/);
    assert.throws(() => reader.readBreakpoints('tokens_breakpoint:\n  sm: 640\n'), /is not `name: \{ valor/);
  });
});

/* The point of sharing the reader: a change to it moves the three generators together, and none of them reads an element differently. */
const repositoryRoot = fileURLToPath(new URL('..', import.meta.url));
const componentsRoot = `${repositoryRoot}packages/web-components`;
describe('the three generators', { skip: !existsSync(`${componentsRoot}/dist/custom-elements.json`) && 'run npm run build:lib first' }, () => {
  it('read every element the same way: the same events, with the same detail and the same module', () => {
    const loaded = loadElementContext({ repositoryRoot, componentsRoot, GenerateError });
    const eventsOf = (resolved) => resolved.events.map(({ name, detail, module }) => [name, detail, module]);
    for (const tag of manifestTags(loaded.manifest)) {
      const angular = eventsOf(resolveAngular(tag, loaded));
      assert.deepEqual(eventsOf(resolveReact(tag, loaded)), angular, `${tag}: React reads other events than Angular`);
      assert.deepEqual(eventsOf(resolveVue(tag, loaded)), angular, `${tag}: Vue reads other events than Angular`);
    }
  });
  it('read every element with the same inputs', () => {
    const loaded = loadElementContext({ repositoryRoot, componentsRoot, GenerateError });
    for (const tag of manifestTags(loaded.manifest)) {
      const angular = resolveAngular(tag, loaded).inputs.map((input) => input.name);
      assert.deepEqual(resolveReact(tag, loaded).inputs, angular, `${tag}: React reads other inputs than Angular`);
      assert.deepEqual(resolveVue(tag, loaded).inputs, angular, `${tag}: Vue reads other inputs than Angular`);
    }
  });
});
