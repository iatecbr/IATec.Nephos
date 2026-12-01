/**
 * Tests of the guards of the table of the form controls (DSA-146): each way the table and the elements can disagree fails
 * with a message that names the element.
 *
 * Run with: node --test scripts/form-controls.test.mjs (inside packages/angular), part of npm run test:angular.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { GenerateError, checkFormControls, firedEvents, sheetApiKeys } from './generate.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const realTable = JSON.parse(readFileSync(join(here, 'form-controls.json'), 'utf8'));

const field = (name) => ({ kind: 'field', name, privacy: 'public', type: { text: 'string' } });
const declaration = (tag, fields) => ({ kind: 'class', customElement: true, tagName: tag, name: tag, members: fields.map(field) });
const sheet = (keys, body) => `---\npiece: x\napi:\n${keys.map((key) => `  ${key}: { type: string }`).join('\n')}\n---\n${body}\n`;

/** Two elements: a text field that takes part in a form, and a toggle that does not. */
function world() {
  return {
    manifest: {
      modules: [
        { declarations: [declaration('nph-field-x', ['value', 'name', 'disabled'])] },
        { declarations: [declaration('nph-toggle-x', ['pressed'])] },
      ],
    },
    tags: ['nph-field-x', 'nph-toggle-x'],
    sources: {
      'nph-field-x': `class X { static formAssociated = true; f() { this.dispatchEvent(new Event('change', { bubbles: true })); } r() { return html\`<input class="native" />\`; } }`,
      'nph-toggle-x': `export const NPH_X_CHANGE_EVENT = 'nph-change'; class Y { f() { this.dispatchEvent(new CustomEvent(NPH_X_CHANGE_EVENT)); } }`,
    },
    sheets: {
      'nph-field-x': sheet(['value', 'name', 'input', 'change'], 'The host is form-associated.'),
      'nph-toggle-x': sheet(['pressed'], 'Do not use it in a form.'),
    },
    table: {
      controls: {
        'nph-field-x': {
          kind: 'value',
          properties: ['value'],
          events: ['input', 'change'],
          native: ['input'],
          sheet: 'The host is form-associated.',
        },
        'nph-toggle-x': { kind: 'none', sheet: 'Do not use it in a form.', reason: 'A toolbar button.' },
      },
    },
  };
}

function check(w) {
  checkFormControls(w.table, {
    manifest: w.manifest,
    tags: w.tags,
    readSource: (tag) => w.sources[tag],
    readSheet: (tag) => w.sheets[tag],
  });
}

const fails = (w, pattern) => assert.throws(() => check(w), (error) => error instanceof GenerateError && pattern.test(error.message));

describe('checkFormControls', () => {
  it('accepts a table that agrees with the elements', () => {
    check(world());
  });

  it('fails on a form-associated element missing from the table', () => {
    const w = world();
    delete w.table.controls['nph-field-x'];
    fails(w, /nph-field-x: the element is form-associated and is not in scripts\/form-controls\.json/);
  });

  it('fails on an entry for an element that does not exist', () => {
    const w = world();
    w.table.controls['nph-ghost'] = { kind: 'none', sheet: 'x', reason: 'x' };
    fails(w, /nph-ghost: the element is not in the Custom Elements Manifest/);
  });

  it('fails on a property the element does not have', () => {
    const w = world();
    w.table.controls['nph-field-x'].properties = ['values'];
    fails(w, /nph-field-x: the property values is not a public field of the element/);
  });

  it('fails on a property the sheet does not list in its api', () => {
    const w = world();
    w.manifest.modules[0].declarations[0].members.push(field('defaultValue'));
    w.table.controls['nph-field-x'].properties = ['value', 'defaultValue'];
    fails(w, /nph-field-x: the property defaultValue is not in the api of [\w/]*nph-field-x\.md/);
  });

  it('fails on an event the source does not fire', () => {
    const w = world();
    w.table.controls['nph-field-x'].events = ['input', 'change', 'nph-commit'];
    fails(w, /nph-field-x: the event nph-commit is not fired by the source/);
  });

  it('fails on a native event with no native control inside', () => {
    const w = world();
    w.sources['nph-field-x'] = w.sources['nph-field-x'].replace('<input class="native" />', '<div></div>');
    fails(w, /nph-field-x: the event input is marked native, and the source draws no native input or textarea/);
  });

  it('fails on a control kind for an element that is not form-associated', () => {
    const w = world();
    w.table.controls['nph-toggle-x'] = { kind: 'checked', properties: ['pressed'], events: ['nph-change'], sheet: 'Do not use it in a form.' };
    fails(w, /nph-toggle-x: the kind is checked, and the element is not form-associated/);
  });

  it('fails on the kind none for a form-associated element', () => {
    const w = world();
    w.table.controls['nph-field-x'] = { kind: 'none', sheet: 'The host is form-associated.', reason: 'x' };
    fails(w, /nph-field-x: the kind is none, and the element is form-associated/);
  });

  it('fails when the sentence of the sheet is not in the sheet', () => {
    const w = world();
    w.table.controls['nph-toggle-x'].sheet = 'The piece is not associated with a form';
    fails(w, /nph-toggle-x: [\w/]*nph-toggle-x\.md does not say "The piece is not associated with a form"/);
  });

  it('fails when the kind disagrees with the name in the api of the sheet', () => {
    const w = world();
    w.sheets['nph-toggle-x'] = sheet(['pressed', 'name'], 'Do not use it in a form.');
    fails(w, /nph-toggle-x: the kind is none, and the api of [\w/]*nph-toggle-x\.md has name/);
    const v = world();
    v.sheets['nph-field-x'] = sheet(['value', 'input', 'change'], 'The host is form-associated.');
    fails(v, /nph-field-x: the kind is value, and the api of [\w/]*nph-field-x\.md has no name/);
  });

  it('fails on an entry with an unknown kind, a missing field or an unknown key', () => {
    const a = world();
    a.table.controls['nph-field-x'].kind = 'text';
    fails(a, /nph-field-x: kind "text" is not one of value, checked, group, none/);
    const b = world();
    delete b.table.controls['nph-field-x'].events;
    fails(b, /nph-field-x: a control needs properties, events and sheet/);
    const c = world();
    c.table.controls['nph-toggle-x'].events = ['nph-change'];
    fails(c, /nph-toggle-x: an entry of kind none has sheet and reason only/);
    const d = world();
    d.table.controls['nph-field-x'].binding = 'model';
    fails(d, /nph-field-x: unknown key binding/);
  });
});

describe('firedEvents', () => {
  it('reads Event and CustomEvent, by string and by constant', () => {
    assert.deepEqual(
      [...firedEvents(`const A = 'nph-a'; new Event('input'); new CustomEvent<X>(A); new CustomEvent('change', {});`)].sort(),
      ['change', 'input', 'nph-a'],
    );
  });
});

describe('sheetApiKeys', () => {
  it('reads the keys of the api map of the front matter', () => {
    assert.deepEqual(sheetApiKeys(sheet(['value', 'name', 'nph-search'], 'x')), ['value', 'name', 'nph-search']);
  });
});

describe('the table of the repository', () => {
  it('lists every candidate of DSA-146', () => {
    assert.deepEqual(Object.keys(realTable.controls).sort(), [
      'nph-checkbox',
      'nph-combobox',
      'nph-date-picker',
      'nph-input',
      'nph-input-otp',
      'nph-multi-combobox',
      'nph-radio',
      'nph-rich-option',
      'nph-rich-text-editor',
      'nph-select',
      'nph-slider',
      'nph-switch',
      'nph-textarea',
      'nph-toggle-group',
      'nph-togglebutton',
      'nph-tree-select',
    ]);
  });
});
