/**
 * Tests of the generator of the Angular components (DSA-145): what it reads from the manifest and the source, and
 * every case where it must fail instead of writing a directive.
 *
 * Run with: node --test scripts/ (inside packages/angular), part of npm run test:angular.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  componentPath,
  GenerateError,
  ROUTER_LINK_TAGS,
  checkManifestEvents,
  exportedNames,
  findDeclaration,
  generateElement,
  importedElementTypes,
  manifestTags,
  outputName,
  readEvents,
  readInputs,
  renderComponent,
  renderElementsSpec,
  renderEntryPoints,
  renderPackageJson,
  resolveElement,
  superclassChain,
} from './generate.mjs';

const field = (name, extra = {}) => ({ kind: 'field', name, privacy: 'public', type: { text: 'string' }, ...extra });

const manifestOf = (declaration) => ({
  modules: [{ path: 'dist/nph-sample/nph-sample.js', declarations: [declaration] }],
});

const sample = (members, events) => ({
  kind: 'class',
  name: 'NphSample',
  tagName: 'nph-sample',
  customElement: true,
  members,
  ...(events ? { events } : {}),
});

describe('readInputs', () => {
  it('keeps the public fields that can be written, and no global attribute', () => {
    const inputs = readInputs(
      sample([
        field('text'),
        field('disabled', { type: { text: 'boolean' } }),
        field('styles', { static: true }),
        field('expanded', { readonly: true }),
        { kind: 'field', name: 'valid', privacy: 'private' },
        { kind: 'field', name: 'shadowRootOptions', static: true },
        { kind: 'method', name: 'focus', privacy: 'public' },
        field('title'),
        field('id'),
      ]),
    );
    assert.deepEqual(inputs, [
      { name: 'text', boolean: false },
      { name: 'disabled', boolean: true },
    ]);
  });
});

describe('readEvents', () => {
  it('reads the name from a string or from a constant of the file, with its detail', () => {
    const events = readEvents(
      'nph-sample',
      `export const NPH_SAMPLE_CHANGE_EVENT = 'nph-change';
       export interface NphSampleChangeDetail { readonly value: string }
       class NphSample extends HTMLElement {
         a() { this.dispatchEvent(new CustomEvent<NphSampleChangeDetail>(NPH_SAMPLE_CHANGE_EVENT, { detail: { value: '' } })); }
         b() { this.dispatchEvent(new CustomEvent('nph-retry', { bubbles: true })); }
         c() { this.dispatchEvent(new CustomEvent<NphSampleChangeDetail>(NPH_SAMPLE_CHANGE_EVENT, { detail: { value: 'x' } })); }
       }`,
    );
    assert.deepEqual(events, [
      { name: 'nph-change', detail: 'NphSampleChangeDetail', constant: 'NPH_SAMPLE_CHANGE_EVENT' },
      { name: 'nph-retry', detail: null, constant: null },
    ]);
  });

  it('never makes a native event an output', () => {
    const events = readEvents('nph-sample', `new CustomEvent('change'); new CustomEvent('input');`);
    assert.deepEqual(events, []);
  });

  it('fails on an event named by a variable', () => {
    assert.throws(
      () => readEvents('nph-sample', `function fire(name: string) { new CustomEvent<number>(name); }`),
      (error) => error instanceof GenerateError && /nph-sample: the event at line 1 is not named/.test(error.message),
    );
  });

  it('fails on a detail that is not a named type', () => {
    assert.throws(
      () => readEvents('nph-sample', `new CustomEvent<{ value: string }>('nph-change');`),
      /the detail of "nph-change" at line 1 is not a named type/,
    );
  });

  it('fails on one event with two details', () => {
    assert.throws(
      () => readEvents('nph-sample', `new CustomEvent<A>('nph-change'); new CustomEvent<B>('nph-change');`),
      /"nph-change" is fired with two details, A and B/,
    );
  });
});

describe('checkManifestEvents', () => {
  it('fails on an event of the manifest that the source does not fire', () => {
    assert.throws(
      () =>
        checkManifestEvents('nph-sample', sample([], [{ name: 'NPH_SAMPLE_CLOSE_EVENT' }]), [
          { name: 'nph-change', detail: null, constant: 'NPH_SAMPLE_CHANGE_EVENT' },
        ]),
      /lists the event NPH_SAMPLE_CLOSE_EVENT, which the source does not fire/,
    );
  });

  it('accepts the event named by its constant or by its string', () => {
    const events = [{ name: 'nph-change', detail: null, constant: 'NPH_SAMPLE_CHANGE_EVENT' }];
    checkManifestEvents('nph-sample', sample([], [{ name: 'NPH_SAMPLE_CHANGE_EVENT' }, { name: 'nph-change' }]), events);
  });
});

describe('findDeclaration', () => {
  it('fails on an element that is not in the manifest', () => {
    assert.throws(() => findDeclaration(manifestOf(sample([])), 'nph-missing'), /nph-missing: the element is not in/);
  });
});

describe('exportedNames', () => {
  it('reads the names a declaration file exports', () => {
    const names = exportedNames(
      `export { a as NphSample, b as NPH_SAMPLE_SIZES } from '../shared/x.js';
       export interface NphSampleChangeDetail { value: string }
       export type NphSampleSize = 'a';
       export declare const NPH_SAMPLE_CHANGE_EVENT = "nph-change";
       interface Hidden {}`,
    );
    assert.deepEqual(
      [...names].sort(),
      ['NPH_SAMPLE_CHANGE_EVENT', 'NPH_SAMPLE_SIZES', 'NphSample', 'NphSampleChangeDetail', 'NphSampleSize'],
    );
  });
});

describe('generateElement', () => {
  const context = (source, declarations) => ({
    manifest: manifestOf(sample([field('text'), field('pressed', { type: { text: 'boolean' } })])),
    readSource: () => source,
    readDeclarations: () => declarations,
  });

  it('writes one input per field, one output per event and the notice', () => {
    const text = generateElement(
      'nph-sample',
      context(
        `new CustomEvent<NphSampleChangeDetail>('nph-change');`,
        `export { a as NphSample } from './x.js'; export interface NphSampleChangeDetail {}`,
      ),
    );
    assert.match(text, /^\/\*\n \* Generated by `npm run generate:angular`/);
    assert.match(text, /import '@iatec\/nephos\/nph-sample';/);
    assert.match(text, /@Component\(\{\n  selector: 'nph-sample',\n  exportAs: 'nphSample',\n  template: '<ng-content \/>',\n\}\)/);
    assert.match(text, /export class NphSampleComponent \{/);
    assert.match(text, /@Input\(\)\n  set text\(value: NphSample\['text'\] \| undefined\) \{ if \(value !== undefined\) this\.element\.text = value; \}\n  get text\(\): NphSample\['text'\] \{ return this\.element\.text; \}/);
    assert.match(text, /@Input\(\{ transform: booleanAttribute \}\)\n  set pressed\(value: NphSample\['pressed'\] \| undefined\)/);
    assert.doesNotMatch(text, /\beffect\b|\binput\(|InputSignal|@Directive/);
    assert.match(text, /readonly nphChange: OutputEmitterRef<CustomEvent<NphSampleChangeDetail>> = output<CustomEvent<NphSampleChangeDetail>>\(\);/);
    assert.doesNotMatch(text, /host:/);
  });

  it('fails when the module does not export the detail', () => {
    assert.throws(
      () => generateElement('nph-sample', context(`new CustomEvent<Hidden>('nph-change');`, `export { a as NphSample } from './x.js';`)),
      /@iatec\/nephos\/nph-sample does not export Hidden/,
    );
  });
});

describe('outputName', () => {
  it('writes the event in camelCase', () => {
    assert.equal(outputName('nph-change'), 'nphChange');
    assert.equal(outputName('nph-item-select'), 'nphItemSelect');
  });
});

describe('readEvents with a method that forwards the name', () => {
  const source = `class NphSample {
    private fire<T>(name: string, detail: T): boolean {
      return this.dispatchEvent(new CustomEvent<T>(name, { detail, bubbles: true }));
    }
    a() { this.fire<NphSampleDateDetail>('nph-date-change', { date: '' }); }
    b() { this.fire('nph-filter-click', {}); }
  }`;
  it('reads the name and the detail at each call, not at the CustomEvent of the method', () => {
    assert.deepEqual(readEvents('nph-sample', source), [
      { name: 'nph-date-change', detail: 'NphSampleDateDetail', constant: null },
      { name: 'nph-filter-click', detail: null, constant: null },
    ]);
  });
  it('still fails on a name that is not a string at the call', () => {
    assert.throws(() => readEvents('nph-sample', source.replace("'nph-filter-click'", 'other')), /the event at line 6 is not named/);
  });
  it('keeps a fixed detail of the method', () => {
    const fixed = `class NphSample { private fire(name: string) { this.dispatchEvent(new CustomEvent<NphSampleDetail>(name)); } a() { this.fire('nph-x'); } }`;
    assert.deepEqual(readEvents('nph-sample', fixed), [{ name: 'nph-x', detail: 'NphSampleDetail', constant: null }]);
  });
});
describe('importedElementTypes', () => {
  it('maps a name imported from the module of another element to that element', () => {
    const imported = importedElementTypes(
      `import type { A, B as C } from '../nph-pagination/nph-pagination';
       import { nothing } from 'lit';
       import type { D } from '../shared/x';
       import type { E } from '../nph-table/nph-table.js';`,
    );
    assert.deepEqual([...imported], [['A', 'nph-pagination'], ['C', 'nph-pagination'], ['E', 'nph-table']]);
  });
});
describe('manifestTags and superclassChain', () => {
  const child = { kind: 'class', name: 'NphChild', tagName: 'nph-child', customElement: true, superclass: { name: 'NphParent', module: 'dist/nph-parent/nph-parent.js' } };
  const parent = { kind: 'class', name: 'NphParent', tagName: 'nph-parent', customElement: true, superclass: { name: 'LitElement', package: 'lit' } };
  const manifest = { modules: [{ declarations: [child, parent, { kind: 'class', name: 'Helper' }] }] };
  it('lists every custom element, sorted', () => {
    assert.deepEqual(manifestTags(manifest), ['nph-child', 'nph-parent']);
  });
  it('follows the superclasses that are elements of the library, nearest first', () => {
    assert.deepEqual(superclassChain(manifest, 'nph-child'), ['nph-child', 'nph-parent']);
    assert.deepEqual(superclassChain(manifest, 'nph-parent'), ['nph-parent']);
  });
  it('fails on a superclass module that is not an element', () => {
    const broken = { modules: [{ declarations: [{ ...child, superclass: { name: 'X', module: 'dist/shared/x.js' } }, parent] }] };
    assert.throws(() => superclassChain(broken, 'nph-child'), /is not the module of an element/);
  });
  it('fails on a cycle', () => {
    const cyclic = { modules: [{ declarations: [child, { ...parent, superclass: { name: 'NphChild', module: 'dist/nph-child/nph-child.js' } }] }] };
    assert.throws(() => superclassChain(cyclic, 'nph-child'), /has a cycle at nph-child/);
  });
  it('gives a subclass the events of its parent, typed from the module that exports the detail', () => {
    const sources = {
      'nph-child': `import type { ParentDetail } from '../nph-parent/nph-parent'; class C { a() { new CustomEvent<ParentDetail>('nph-moved'); } }`,
      'nph-parent': `class P { a() { new CustomEvent<ParentDetail>('nph-moved'); new CustomEvent('nph-opened'); } }`,
    };
    const resolved = resolveElement('nph-child', {
      manifest,
      readSource: (tag) => sources[tag],
      readDeclarations: (tag) =>
        tag === 'nph-parent' ? 'export interface ParentDetail {}' : 'export { a as NphChild } from "./x.js";',
    });
    assert.deepEqual(
      resolved.events.map(({ name, detail, module }) => [name, detail, module]),
      [
        ['nph-moved', 'ParentDetail', 'nph-parent'],
        ['nph-opened', null, 'nph-parent'],
      ],
    );
    const text = generateElement('nph-child', {
      manifest,
      readSource: (tag) => sources[tag],
      readDeclarations: (tag) =>
        tag === 'nph-parent' ? 'export interface ParentDetail {}' : 'export { a as NphChild } from "./x.js";',
    });
    assert.match(text, /import type \{ NphChild \} from '@iatec\/nephos\/nph-child';/);
    assert.match(text, /import type \{ ParentDetail \} from '@iatec\/nephos\/nph-parent';/);
    assert.match(text, /readonly nphOpened: OutputEmitterRef<CustomEvent<null>> = output<CustomEvent<null>>\(\);/);
  });
  it('fails when the detail is not exported by the element or by the one it imports it from', () => {
    assert.throws(
      () =>
        resolveElement('nph-parent', {
          manifest,
          readSource: () => `new CustomEvent<Hidden>('nph-moved');`,
          readDeclarations: () => 'export { a as NphParent } from "./x.js";',
        }),
      /@iatec\/nephos\/nph-parent does not export Hidden/,
    );
  });
});
describe('checkManifestEvents with a computed event name', () => {
  it('ignores an event of the manifest that has no name', () => {
    checkManifestEvents('nph-sample', sample([], [{ type: { text: 'Event' } }]), []);
  });
});
describe('renderElementsSpec', () => {
  it('binds every input and every output of every element, with no schema', () => {
    const text = renderElementsSpec([
      { tag: 'nph-sample', inputs: [{ name: 'text', boolean: false }], events: [{ name: 'nph-change', detail: null, constant: null }] },
      { tag: 'nph-plain', inputs: [], events: [] },
    ]);
    assert.match(text, /template: `<nph-sample \[text\]="undefined" \(nphChange\)="record\(\$event\)" \/>`/);
    assert.match(text, /template: `<nph-plain \/>`/);
    assert.match(text, /\['nph-sample', NphSampleHost, NphSampleComponent\],/);
    assert.doesNotMatch(text, /schemas/);
  });
});

describe('the entry points (DSA-149)', () => {
  it('are the primary one and one per element, each with its component as the file', () => {
    assert.deepEqual(renderEntryPoints(['nph-b', 'nph-a']), {
      '.': './src/public-api.ts',
      './dialog': './dialog/dialog.ts',
      './router': './router/router.ts',
      './toast': './toast/toast.ts',
      './nph-b': './nph-b/nph-b.component.ts',
      './nph-a': './nph-a/nph-a.component.ts',
    });
  });

  it('point a block to blocs/<tag>/, under the same entry point name (DSA-163)', () => {
    const blocks = new Set(['nph-a']);
    assert.equal(componentPath('nph-a', blocks), 'blocs/nph-a/nph-a.component.ts');
    assert.equal(componentPath('nph-b', blocks), 'nph-b/nph-b.component.ts');
    const entries = renderEntryPoints(['nph-b', 'nph-a'], blocks);
    assert.equal(entries['./nph-a'], './blocs/nph-a/nph-a.component.ts');
    assert.equal(entries['./nph-b'], './nph-b/nph-b.component.ts');
  });
  it('replace only exports in package.json, and keep every other field and its order', () => {
    const current = `${JSON.stringify({ name: 'x', sideEffects: ['a'], exports: { '.': './old.ts', './gone': './gone.ts' }, scripts: { b: 'c' } }, null, 2)}\n`;
    const next = JSON.parse(renderPackageJson(current, ['nph-a']));
    assert.deepEqual(Object.keys(next), ['name', 'sideEffects', 'exports', 'scripts']);
    assert.deepEqual(next.exports, {
      '.': './src/public-api.ts',
      './dialog': './dialog/dialog.ts',
      './router': './router/router.ts',
      './toast': './toast/toast.ts',
      './nph-a': './nph-a/nph-a.component.ts',
    });
    assert.deepEqual(next.sideEffects, ['a']);
    assert.ok(renderPackageJson(current, ['nph-a']).endsWith('}\n'));
  });
});
describe('the router links (DSA-151)', () => {
  const render = (tag) => renderComponent({ tag, inputs: [], events: [], control: undefined });
  it('are a host directive of the elements that draw links from data, and of no other', () => {
    assert.deepEqual(ROUTER_LINK_TAGS, ['nph-breadcrumb', 'nph-navigation-menu', 'nph-sidebar']);
    for (const tag of ROUTER_LINK_TAGS) {
      const text = render(tag);
      assert.match(text, /import \{ NphRouterLinks \} from '@iatec\/nephos-angular\/router';/, tag);
      assert.match(text, /\n  hostDirectives: \[NphRouterLinks\],\n\}\)/, tag);
    }
    for (const tag of ['nph-table', 'nph-data-table', 'nph-tree-table', 'nph-file-upload-item', 'nph-card', 'nph-button']) {
      assert.doesNotMatch(render(tag), /NphRouterLinks|hostDirectives/, tag);
    }
  });
});
describe('an element with no input and no event (DSA-178)', () => {
  const bare = () => renderComponent({ tag: 'nph-document-upload', inputs: [], events: [], control: undefined });
  it('imports and writes only what it uses, so the strict build has no unused name (TS6133)', () => {
    const text = bare();
    assert.match(text, /import \{ Component, ElementRef, inject \} from '@angular\/core';/);
    assert.doesNotMatch(text, /\beffect\b|\bInput\b|\bconstructor\b|const element = this\.element/);
    assert.match(text, /readonly element: NphDocumentUpload = inject<ElementRef<NphDocumentUpload>>\(ElementRef\)\.nativeElement;/);
  });
  it('imports Input for an element with an input, and keeps the constructor only for an element with an event', () => {
    const withInput = renderComponent({
      tag: 'nph-sample',
      inputs: [{ name: 'label', boolean: false, type: 'string' }],
      events: [],
      control: undefined,
    });
    assert.match(withInput, /import \{ Component, ElementRef, inject, Input \} from '@angular\/core';/);
    assert.doesNotMatch(withInput, /constructor\(\) \{/);
    const withEvent = renderComponent({ tag: 'nph-sample', inputs: [], events: [{ name: 'nph-sample-change', detail: null }], control: undefined });
    assert.match(withEvent, /constructor\(\) \{/);
    assert.match(withEvent, /addEventListener/);
  });
});
