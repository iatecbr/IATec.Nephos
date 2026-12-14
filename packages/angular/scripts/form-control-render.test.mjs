/**
 * Tests of the generator of the form controls (DSA-148): the shape of each control, the selectors that keep the plain
 * directive and the control apart, the names the control never declares, and every case where the generator must fail
 * instead of writing a control.
 *
 * Run with: node --test scripts/form-control-render.test.mjs (inside packages/angular), part of npm run test:angular.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { GenerateError, outputName, renderComponent } from './generate.mjs';
import {
  CASE_PROFILES,
  controlInputs,
  controlSelector,
  controlShape,
  FIELD_NAMES,
  FORM_DIRECTIVES,
  plainSelector,
  renderControlClass,
  renderFormControlsSpec,
  riseEvent,
} from './form-control-render.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const table = JSON.parse(readFileSync(join(here, 'form-controls.json'), 'utf8')).controls;
const controls = Object.entries(table).filter(([, entry]) => entry.kind !== 'none');

const field = (name, type = 'string') => ({ kind: 'field', name, privacy: 'public', type: { text: type } });
const declaration = (members) => ({ kind: 'class', members });
const inputsOf = (names) => names.map((name) => ({ name, boolean: ['disabled', 'invalid', 'required'].includes(name) }));

describe('the selectors', () => {
  it('make the control answer to the four forms directives, and the plain directive to none of them', () => {
    assert.deepEqual(FORM_DIRECTIVES, ['formField', 'formControl', 'formControlName', 'ngModel']);
    assert.equal(
      controlSelector('nph-input'),
      'nph-input[formField], nph-input[formControl], nph-input[formControlName], nph-input[ngModel]',
    );
    assert.equal(
      plainSelector('nph-input'),
      'nph-input:not([formField]):not([formControl]):not([formControlName]):not([ngModel])',
    );
  });
});

describe('controlShape', () => {
  it('reads the shape from the kind, the properties and the type of the value', () => {
    assert.equal(controlShape('nph-x', { kind: 'group', properties: ['checked', 'value'] }, declaration([])), 'group');
    assert.equal(controlShape('nph-x', { kind: 'checked', properties: ['checked', 'value'] }, declaration([])), 'checked');
    assert.equal(controlShape('nph-x', { kind: 'value', properties: ['value'] }, declaration([field('value')])), 'text');
    assert.equal(controlShape('nph-x', { kind: 'value', properties: ['value'] }, declaration([field('value', 'string[]')])), 'list');
    assert.equal(
      controlShape('nph-x', { kind: 'value', properties: ['value', 'start', 'end'] }, declaration([field('value', 'number')])),
      'range',
    );
    assert.equal(controlShape('nph-x', { kind: 'value', properties: ['value', 'values'] }, declaration([field('value')])), 'tree');
  });

  it('fails, naming the element, on a control it has no binding for', () => {
    assert.throws(
      () => controlShape('nph-x', { kind: 'value', properties: ['value'] }, declaration([field('value', 'Date')])),
      (error) => error instanceof GenerateError && /nph-x: scripts\/form-controls\.json has no binding for kind value with the properties value/.test(error.message),
    );
    assert.throws(
      () => controlShape('nph-x', { kind: 'value', properties: ['text'] }, declaration([])),
      (error) => error instanceof GenerateError && /nph-x:/.test(error.message),
    );
  });

  it('finds a shape for every control of the table', () => {
    const manifest = JSON.parse(readFileSync(join(here, '..', '..', 'web-components', 'dist', 'custom-elements.json'), 'utf8'));
    const found = new Map();
    for (const module of manifest.modules) for (const item of module.declarations ?? []) if (item.tagName) found.set(item.tagName, item);
    for (const [tag, entry] of controls) {
      assert.doesNotThrow(() => controlShape(tag, entry, found.get(tag)), tag);
    }
  });
});

describe('riseEvent', () => {
  it('is input when the element fires it, and change otherwise', () => {
    assert.equal(riseEvent({ events: ['input', 'change'] }), 'input');
    assert.equal(riseEvent({ events: ['change'] }), 'change');
    assert.equal(riseEvent(table['nph-date-picker']), 'change');
    assert.equal(riseEvent(table['nph-input']), 'input');
  });
});

describe('controlInputs', () => {
  const all = inputsOf(['type', 'name', 'required', 'disabled', 'invalid', 'label', 'min', 'max', 'value', 'start', 'end', 'values', 'checked']);
  const names = (shape) => controlInputs(all, shape).map((input) => input.name);

  it('never keeps invalid or required: nph-field owns them', () => {
    for (const shape of ['text', 'list', 'checked', 'range', 'tree']) {
      assert.ok(!names(shape).includes('invalid'), shape);
      assert.ok(!names(shape).includes('required'), shape);
    }
  });

  it('keeps disabled, name, min and max, the only names of the field a control receives', () => {
    assert.deepEqual(names('text'), ['type', 'name', 'disabled', 'label', 'min', 'max', 'start', 'end', 'values']);
  });

  it('drops what the model replaces', () => {
    assert.ok(!names('text').includes('value'));
    assert.ok(!names('checked').includes('checked') && !names('checked').includes('value'));
    assert.ok(!['value', 'start', 'end'].some((name) => names('range').includes(name)));
    assert.ok(!['value', 'values'].some((name) => names('tree').includes(name)));
  });

  it('drops every other name the field owns', () => {
    const owned = inputsOf([...FIELD_NAMES]);
    assert.deepEqual(
      controlInputs(owned, 'group')
        .map((input) => input.name)
        .sort(),
      ['checked', 'disabled', 'max', 'min', 'name', 'value'].filter((name) => !['checked', 'value'].includes(name)),
    );
  });
});

/** What `generateAll` gives `renderComponent` for one control of the table. */
function render(tag, extra = {}) {
  const entry = table[tag];
  const shape = extra.shape ?? 'text';
  const inputs = (extra.inputs ?? ['value', 'name', 'disabled', 'invalid', 'required', 'label']).map((name) => ({
    name,
    boolean: ['disabled', 'invalid', 'required'].includes(name),
  }));
  return renderComponent({ tag, inputs, events: [], control: { entry, shape, valueType: 'string' } });
}

describe('the component and the control of a control element', () => {
  const text = render('nph-input');
  const controlText = text.slice(text.indexOf('export class NphInputControlDirective'));

  it('keeps the plain component off an element with a forms directive', () => {
    assert.match(text, /@Component\(\{\n  selector: 'nph-input:not\(\[formField\]\):not\(\[formControl\]\):not\(\[formControlName\]\):not\(\[ngModel\]\)',\n  exportAs: 'nphInput',/);
    assert.match(text, /selector: 'nph-input\[formField\], nph-input\[formControl\], nph-input\[formControlName\], nph-input\[ngModel\]'/);
  });

  it('makes the control a model with a touch output, and no accessor', () => {
    assert.match(controlText, /readonly value: ModelSignal<NphInput\['value'\]> = model<NphInput\['value'\]>\(''\);/);
    assert.match(controlText, /readonly touch: OutputEmitterRef<void> = output<void>\(\);/);
    assert.doesNotMatch(text, /ControlValueAccessor|NG_VALUE_ACCESSOR/);
  });

  it('declares no invalid and no required in the control, and still has them in the plain component', () => {
    assert.doesNotMatch(controlText, /readonly invalid\b/);
    assert.doesNotMatch(controlText, /readonly required\b/);
    assert.doesNotMatch(controlText, /element\.invalid = /);
    assert.match(text.slice(0, text.indexOf('export class NphInputControlDirective')), /@Input\(\{ transform: booleanAttribute \}\)\n  set invalid\(/);
  });
  it('keeps as signals only the inputs the form writes, and writes every other input of the control with a setter', () => {
    assert.match(controlText, /readonly name: InputSignal<NphInput\['name'\] \| undefined> = input<NphInput\['name'\]>\(\);/);
    assert.match(controlText, /readonly disabled: InputSignalWithTransform</);
    assert.match(controlText, /@Input\(\)\n  set label\(value: NphInput\['label'\] \| undefined\) \{ if \(value !== undefined\) this\.element\.label = value; \}/);
    assert.doesNotMatch(controlText, /readonly label\b|element\.label = value;\n/);
    assert.match(text, /import \{ afterNextRender, booleanAttribute, Component, DestroyRef, Directive, effect, ElementRef, inject, Input, input, type InputSignal, type InputSignalWithTransform, model, type ModelSignal, output, type OutputEmitterRef \} from '@angular\/core';/);
  });

  it('rises the value on input, and on focusout marks the element touched', () => {
    assert.match(controlText, /element\.addEventListener\('input', \(event\) => \{\s*if \(event\.target === element\) read\(\);/);
    assert.match(controlText, /element\.addEventListener\('focusout', \(\) => this\.touch\.emit\(\)\);/);
  });

  it('follows the native reset of a form only for [formField]', () => {
    assert.match(controlText, /inject\(FormField, \{ optional: true, self: true \}\) !== null/);
    assert.match(controlText, /owner\.addEventListener\('reset', onReset\)/);
  });

  it('writes the value last, so the mode and the bounds are in place before it', () => {
    const rangeText = render('nph-slider', { shape: 'range', inputs: ['mode', 'min', 'max', 'name', 'disabled'] });
    const body = rangeText.slice(rangeText.indexOf('export class NphSliderControlDirective'));
    assert.ok(body.indexOf('element.max = value') < body.indexOf('const next = this.value();'));
    assert.ok(body.indexOf('element.mode = value') < body.indexOf('const next = this.value();'));
  });

  it('is self-contained: it imports its own element, Angular and the forms of Angular, and nothing else of the library', () => {
    const imports = [...text.matchAll(/^import .* from '([^']+)';$/gm)].map((match) => match[1]);
    assert.deepEqual(imports, ['@angular/core', '@angular/forms/signals', '@iatec/nephos/nph-input']);
  });

  it('gives the checkbox a submitValue for the value it submits, and keeps checked as the model', () => {
    const checkbox = render('nph-checkbox', { shape: 'checked', inputs: ['checked', 'value', 'name', 'disabled', 'invalid', 'text'] });
    const body = checkbox.slice(checkbox.indexOf('export class NphCheckboxControlDirective'));
    assert.match(body, /readonly checked: ModelSignal<NphCheckbox\['checked'\]> = model<NphCheckbox\['checked'\]>\(false\);/);
    assert.match(body, /readonly submitValue: InputSignal<NphCheckbox\['value'\] \| undefined> = input<NphCheckbox\['value'\]>\(\);/);
    assert.doesNotMatch(body, /readonly value\b/);
    assert.match(body, /element\.value = value;/);
  });

  it('gives the radios a group directive on the container, and the radio itself no control', () => {
    const radio = render('nph-radio', { shape: 'group' });
    assert.match(radio, /export class NphRadioGroupDirective/);
    assert.match(radio, /\[nphRadioGroup\]\[formField\], \[nphRadioGroup\]\[formControl\], \[nphRadioGroup\]\[formControlName\], \[nphRadioGroup\]\[ngModel\]/);
    assert.match(radio, /@Component\(\{\n  selector: 'nph-radio',\n  exportAs: 'nphRadio',/);
    assert.doesNotMatch(radio, /NphRadioControlDirective/);
  });

  it('types the min and max of a range control as unknown, so a field of { start, end } still compiles', () => {
    const rangeText = render('nph-slider', { shape: 'range', inputs: ['min', 'max'] });
    assert.match(rangeText, /readonly min: InputSignalWithTransform<NphSlider\['min'\] \| undefined, unknown> = input<NphSlider\['min'\] \| undefined, unknown>\(undefined, \{/);
  });
});

describe('renderControlClass', () => {
  it('writes the outputs of the events of the element in the control as well', () => {
    const lines = renderControlClass({
      tag: 'nph-input',
      inputs: inputsOf(['name']),
      events: [{ name: 'nph-clear', detail: null }],
      entry: table['nph-input'],
      shape: 'text',
      valueType: 'string',
      outputName,
    });
    assert.ok(lines.some((line) => line.includes('readonly nphClear: OutputEmitterRef<CustomEvent<null>> = output<CustomEvent<null>>();')));
  });
});

describe('renderFormControlsSpec', () => {
  const entries = controls.map(([tag, entry]) => ({ tag, entry }));

  it('has a profile for every control of the table, and none for an element that is not one', () => {
    for (const [tag] of controls) assert.ok(tag in CASE_PROFILES, tag);
    for (const tag of Object.keys(CASE_PROFILES)) assert.ok(tag in table && table[tag].kind !== 'none', tag);
  });

  it('writes one case per control, with the three forms APIs', () => {
    const text = renderFormControlsSpec(entries, '/* notice */');
    for (const [tag] of controls) {
      assert.ok(text.includes(`tag: '${tag}',`), tag);
    }
    assert.equal((text.match(/^\s+tag: 'nph-/gm) ?? []).length, controls.length);
    assert.match(text, /\[formField\]="profile\.value"/);
    assert.match(text, /\[formControl\]="control"/);
    assert.match(text, /\[\(ngModel\)\]="bound"/);
  });

  it('fails, naming the element, when a control has no profile', () => {
    assert.throws(
      () => renderFormControlsSpec([...entries, { tag: 'nph-ghost', entry: table['nph-input'] }], '/* notice */'),
      (error) => error instanceof GenerateError && /nph-ghost: the generator has no test profile/.test(error.message),
    );
  });
});
