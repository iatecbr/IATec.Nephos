/**
 * Tests of the generator of the Angular directives (DSA-145): what it reads from the manifest and the source, and
 * every case where it must fail instead of writing a directive.
 *
 * Run with: node --test scripts/ (inside packages/angular), part of npm run test:angular.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  GenerateError,
  checkManifestEvents,
  exportedNames,
  findDeclaration,
  generateElement,
  outputName,
  readEvents,
  readInputs,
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
    assert.match(text, /@Directive\(\{ selector: 'nph-sample', exportAs: 'nphSample' \}\)/);
    assert.match(text, /export class NphSampleDirective \{/);
    assert.match(text, /readonly text = input<NphSample\['text'\]>\(\);/);
    assert.match(text, /readonly pressed = input<NphSample\['pressed'\] \| undefined, unknown>\(undefined, \{ transform: booleanAttribute \}\);/);
    assert.match(text, /readonly nphChange = output<CustomEvent<NphSampleChangeDetail>>\(\);/);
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
