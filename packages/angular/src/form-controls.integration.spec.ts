/**
 * The special cases of the form controls (DSA-148), beside the test every control gets from the generator
 * (`form-controls.spec.ts`): the error of `nph-field`, the plain directive that stays out, `nph-checkbox`, the group of
 * `nph-radio`, the range of `nph-slider` and `nph-date-picker`, the list of `nph-multi-combobox`, the two modes of
 * `nph-tree-select`, the editor, the reset of a native form, the outputs the control keeps, and the elements that are not
 * controls.
 */
import { Component, computed, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, max, min, required } from '@angular/forms/signals';
import type { NphCheckbox } from '@iatec/nephos/nph-checkbox';
import type { NphCombobox } from '@iatec/nephos/nph-combobox';
import type { NphDatePicker } from '@iatec/nephos/nph-date-picker';
import type { NphField } from '@iatec/nephos/nph-field';
import type { NphInput } from '@iatec/nephos/nph-input';
import type { NphMultiCombobox } from '@iatec/nephos/nph-multi-combobox';
import type { NphRadio } from '@iatec/nephos/nph-radio';
import type { NphRichTextEditor } from '@iatec/nephos/nph-rich-text-editor';
import type { NphSlider } from '@iatec/nephos/nph-slider';
import type { NphTreeSelect } from '@iatec/nephos/nph-tree-select';
import { NphCheckboxControlDirective } from '../nph-checkbox/nph-checkbox.component';
import { NphComboboxControlDirective } from '../nph-combobox/nph-combobox.component';
import { NphDatePickerControlDirective } from '../nph-date-picker/nph-date-picker.component';
import { NphFieldComponent } from '../nph-field/nph-field.component';
import { NphInputControlDirective, NphInputComponent } from '../nph-input/nph-input.component';
import { NphMultiComboboxControlDirective } from '../nph-multi-combobox/nph-multi-combobox.component';
import { NphRadioComponent, NphRadioGroupDirective } from '../nph-radio/nph-radio.component';
import { NphRichTextEditorControlDirective } from '../nph-rich-text-editor/nph-rich-text-editor.component';
import { NphSliderControlDirective, type NphSliderValue } from '../nph-slider/nph-slider.component';
import { NphTreeSelectControlDirective, type NphTreeSelectValue } from '../nph-tree-select/nph-tree-select.component';
import * as switchModule from '../nph-switch/nph-switch.component';
import * as toggleGroupModule from '../nph-toggle-group/nph-toggle-group.component';
import * as togglebuttonModule from '../nph-togglebutton/nph-togglebutton.component';

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  await fixture.whenStable();
  await Promise.resolve();
  await fixture.whenStable();
}

/** A task later: the reset of a native form ends in the same task, and the control reads the element after it. */
const later = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

function find<T extends Element>(fixture: ComponentFixture<unknown>, selector: string): T {
  const element = (fixture.nativeElement as HTMLElement).querySelector(selector);
  if (element === null) throw new Error(`${selector} was not rendered`);
  return element as T;
}

/** The person types in the native input inside the element: `input` fires there and the host sees it. */
function type(element: Element, text: string): void {
  const inner = element.shadowRoot?.querySelector('input, textarea');
  if (inner == null) throw new Error('the element drew no native control');
  (inner as HTMLInputElement).value = text;
  inner.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

const focusout = (element: Element): boolean =>
  element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));

/* ----- the error of nph-field and the control ---------------------------------------------------------------------- */

const REQUIRED_MESSAGE = 'Required';

@Component({
  imports: [FormField, NphFieldComponent, NphInputControlDirective],
  template: `
    <nph-field label="Name" [error]="message()">
      <nph-input [formField]="profile.name" />
    </nph-field>
  `,
})
class FieldWithError {
  readonly model = signal({ name: '' });
  readonly profile = form(this.model, (path) => {
    required(path.name);
  });
  /** The application ties the message to the state of the field: the library draws it, it never decides it. */
  readonly message = computed(() => (this.profile.name().touched() && this.profile.name().invalid() ? REQUIRED_MESSAGE : ''));
}

describe('the error of nph-field and the control', () => {
  it('agree: the control is marked only when nph-field has a message, and the control never marks itself', async () => {
    const fixture = TestBed.createComponent(FieldWithError);
    await settle(fixture);
    const input = find<NphInput>(fixture, 'nph-input');
    const field = find<NphField>(fixture, 'nph-field');
    /* Invalid for the form, and no message: nothing marks the control, and nothing sets `required` either. */
    expect(fixture.componentInstance.profile.name().invalid()).toBe(true);
    expect(input.invalid).toBe(false);
    expect(input.required).toBe(false);
    expect(field.error).toBe('');
    focusout(input);
    await settle(fixture);
    expect(field.error).toBe(REQUIRED_MESSAGE);
    expect(input.invalid).toBe(true);
    type(input, 'Ada');
    await settle(fixture);
    expect(field.error).toBe('');
    expect(input.invalid).toBe(false);
  });
});

@Component({
  imports: [FormField, NphInputControlDirective],
  template: `<nph-input [formField]="profile.name" />`,
})
class RequiredWithoutField {
  readonly model = signal({ name: '' });
  readonly profile = form(this.model, (path) => {
    required(path.name);
  });
}

describe('what the control leaves to nph-field', () => {
  it('sets neither `required`, `invalid`, `label` nor `description`, even when the field is required and invalid', async () => {
    const fixture = TestBed.createComponent(RequiredWithoutField);
    await settle(fixture);
    const input = find<NphInput>(fixture, 'nph-input');
    focusout(input);
    await settle(fixture);
    expect(fixture.componentInstance.profile.name().required()).toBe(true);
    expect(fixture.componentInstance.profile.name().invalid()).toBe(true);
    expect([input.required, input.invalid, input.label, input.description]).toEqual([false, false, '', '']);
  });
});

@Component({
  imports: [FormField, NphInputControlDirective],
  template: `<nph-input [formField]="profile.name" [placeholder]="hint()" type="email" />`,
})
class ControlWithPlainInputs {
  readonly hint = signal('Your name');
  readonly model = signal({ name: 'Ada' });
  readonly profile = form(this.model);
}
describe('the inputs of a control that the form does not write', () => {
  it('reach the element when Angular binds them, as in the plain component, and the value still follows the form', async () => {
    const fixture = TestBed.createComponent(ControlWithPlainInputs);
    await settle(fixture);
    const input = find<NphInput>(fixture, 'nph-input');
    expect(input.placeholder).toBe('Your name');
    expect(input.type).toBe('email');
    expect(input.value).toBe('Ada');
    fixture.componentInstance.hint.set('Full name');
    await settle(fixture);
    expect(input.placeholder).toBe('Full name');
  });
});
/* ----- one directive per element ----------------------------------------------------------------------------------- */

@Component({
  imports: [FormsModule, NphInputComponent, NphInputControlDirective],
  template: `
    <nph-input id="plain" name="plain" />
    <nph-input id="bound" name="bound" [(ngModel)]="text" />
  `,
})
class PlainAndBound {
  readonly text = signal('Ada');
}

describe('one directive per element', () => {
  it('keeps the plain directive off an element with a forms directive, and the control off an element without one', async () => {
    const fixture = TestBed.createComponent(PlainAndBound);
    await settle(fixture);
    const plain = fixture.debugElement.children.find((node) => node.nativeElement.id === 'plain');
    const bound = fixture.debugElement.children.find((node) => node.nativeElement.id === 'bound');
    expect(plain?.injector.get(NphInputComponent, null)).not.toBeNull();
    expect(plain?.injector.get(NphInputControlDirective, null)).toBeNull();
    expect(bound?.injector.get(NphInputComponent, null)).toBeNull();
    expect(bound?.injector.get(NphInputControlDirective, null)).not.toBeNull();
  });

  it('does not make a control of an element that is not one', () => {
    for (const module of [toggleGroupModule, togglebuttonModule, switchModule]) {
      expect(Object.keys(module).filter((name) => /(Control|Group)Directive$/.test(name))).toEqual([]);
    }
    expect(Object.keys(toggleGroupModule)).toEqual(['NphToggleGroupComponent']);
    expect(Object.keys(togglebuttonModule)).toEqual(['NphTogglebuttonComponent']);
    expect(Object.keys(switchModule)).toEqual(['NphSwitchComponent']);
  });
});

/* ----- nph-checkbox: checked is the model, value is what it submits ------------------------------------------------ */

@Component({
  imports: [FormField, NphCheckboxControlDirective],
  template: `<nph-checkbox text="Accept" submitValue="yes" [formField]="terms.accepted" />`,
})
class SignalCheckbox {
  readonly model = signal({ accepted: false });
  readonly terms = form(this.model);
}

@Component({
  imports: [ReactiveFormsModule, NphCheckboxControlDirective],
  template: `<nph-checkbox text="Accept" [formControl]="control" />`,
})
class ReactiveCheckbox {
  readonly control = new FormControl(true, { nonNullable: true });
}

describe('nph-checkbox', () => {
  it('binds `checked` to a boolean and keeps `value` as what it submits', async () => {
    const fixture = TestBed.createComponent(SignalCheckbox);
    await settle(fixture);
    const box = find<NphCheckbox>(fixture, 'nph-checkbox');
    expect(box.checked).toBe(false);
    expect(box.value).toBe('yes');
    box.click();
    await settle(fixture);
    expect(box.checked).toBe(true);
    expect(fixture.componentInstance.model().accepted).toBe(true);
    expect(box.value).toBe('yes');
  });

  it('keeps the default `value` when nothing is bound to it', async () => {
    const fixture = TestBed.createComponent(ReactiveCheckbox);
    await settle(fixture);
    const box = find<NphCheckbox>(fixture, 'nph-checkbox');
    expect(box.checked).toBe(true);
    expect(box.value).toBe('on');
    fixture.componentInstance.control.setValue(false);
    await settle(fixture);
    expect(box.checked).toBe(false);
  });
});

/* ----- the group of nph-radio -------------------------------------------------------------------------------------- */

@Component({
  imports: [FormField, NphRadioGroupDirective, NphRadioComponent],
  template: `
    <div nphRadioGroup role="radiogroup" [formField]="payment.method">
      <nph-radio name="method" value="card" text="Card" />
      <nph-radio name="method" value="pix" text="Pix" />
      @if (more()) {
        <nph-radio name="method" value="cash" text="Cash" />
      }
    </div>
  `,
})
class SignalRadios {
  readonly more = signal(false);
  readonly model = signal({ method: 'cash' });
  readonly payment = form(this.model);
}

describe('the group of nph-radio', () => {
  it('follows the value of the form, and the form takes the value of the radio the person picks', async () => {
    const fixture = TestBed.createComponent(SignalRadios);
    await settle(fixture);
    const [card, pix] = [...(fixture.nativeElement as HTMLElement).querySelectorAll<NphRadio>('nph-radio')];
    /* The value is "cash", and no radio has it yet: nothing is checked. */
    expect([card?.checked, pix?.checked]).toEqual([false, false]);
    pix?.click();
    await settle(fixture);
    expect(fixture.componentInstance.model().method).toBe('pix');
    fixture.componentInstance.model.set({ method: 'card' });
    await settle(fixture);
    expect([card?.checked, pix?.checked]).toEqual([true, false]);
  });

  it('checks a radio added later when it has the value of the form', async () => {
    const fixture = TestBed.createComponent(SignalRadios);
    await settle(fixture);
    fixture.componentInstance.more.set(true);
    await settle(fixture);
    await later();
    const cash = find<NphRadio>(fixture, 'nph-radio[value="cash"]');
    expect(cash.checked).toBe(true);
  });
});

/* ----- the range of nph-slider and of nph-date-picker -------------------------------------------------------------- */

@Component({
  imports: [FormField, NphSliderControlDirective],
  template: `<nph-slider mode="range" [formField]="filter.price" />`,
})
class SignalRange {
  readonly model = signal({ price: { start: 10, end: 50 } as NphSliderValue });
  readonly filter = form(this.model);
}

@Component({
  imports: [FormField, NphSliderControlDirective],
  template: `<nph-slider [formField]="filter.volume" />`,
})
class SignalBounds {
  readonly model = signal({ volume: 30 });
  readonly filter = form(this.model, (path) => {
    min(path.volume, 10);
    max(path.volume, 80);
  });
}

@Component({
  imports: [ReactiveFormsModule, NphSliderControlDirective],
  template: `<nph-slider [min]="0" [max]="200" [formControl]="control" />`,
})
class ReactiveBounds {
  readonly control = new FormControl(150, { nonNullable: true });
}

describe('nph-slider', () => {
  it('holds { start, end } in range mode, and the number in single mode', async () => {
    const fixture = TestBed.createComponent(SignalRange);
    await settle(fixture);
    const slider = find<NphSlider>(fixture, 'nph-slider');
    expect([slider.start, slider.end]).toEqual([10, 50]);
    fixture.componentInstance.model.set({ price: { start: 20, end: 80 } });
    await settle(fixture);
    expect([slider.start, slider.end]).toEqual([20, 80]);
    slider.start = 30;
    slider.end = 60;
    slider.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await settle(fixture);
    expect(fixture.componentInstance.model().price).toEqual({ start: 30, end: 60 });
  });

  it('takes its bounds from the rules of the field, and from `min` and `max` of a reactive control', async () => {
    const signals = TestBed.createComponent(SignalBounds);
    await settle(signals);
    const bounded = find<NphSlider>(signals, 'nph-slider');
    expect([bounded.min, bounded.max]).toEqual([10, 80]);
    const reactive = TestBed.createComponent(ReactiveBounds);
    await settle(reactive);
    const wide = find<NphSlider>(reactive, 'nph-slider');
    expect([wide.min, wide.max, wide.value]).toEqual([0, 200, 150]);
  });
});

@Component({
  imports: [ReactiveFormsModule, NphDatePickerControlDirective],
  template: `<nph-date-picker mode="range" [formControl]="control" />`,
})
class ReactiveDateRange {
  readonly control = new FormControl<{ start: string; end: string }>({ start: '2026-10-20', end: '2026-10-25' }, { nonNullable: true });
}

@Component({
  imports: [ReactiveFormsModule, NphDatePickerControlDirective],
  template: `<nph-date-picker [formControl]="control" />`,
})
class ReactiveDate {
  readonly control = new FormControl<string | null>('2026-10-20');
}

describe('nph-date-picker', () => {
  it('holds { start, end } in range mode', async () => {
    const fixture = TestBed.createComponent(ReactiveDateRange);
    await settle(fixture);
    const picker = find<NphDatePicker>(fixture, 'nph-date-picker');
    expect([picker.start, picker.end]).toEqual(['2026-10-20', '2026-10-25']);
    fixture.componentInstance.control.setValue({ start: '2026-11-01', end: '2026-11-09' });
    await settle(fixture);
    expect([picker.start, picker.end]).toEqual(['2026-11-01', '2026-11-09']);
    picker.start = '2026-12-01';
    picker.end = '2026-12-05';
    picker.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    await settle(fixture);
    expect(fixture.componentInstance.control.value).toEqual({ start: '2026-12-01', end: '2026-12-05' });
  });

  it('clears the element when the control is reset to null', async () => {
    const fixture = TestBed.createComponent(ReactiveDate);
    await settle(fixture);
    const picker = find<NphDatePicker>(fixture, 'nph-date-picker');
    expect(picker.value).toBe('2026-10-20');
    fixture.componentInstance.control.reset();
    await settle(fixture);
    expect(picker.value).toBe('');
  });
});

/* ----- the list of nph-multi-combobox ------------------------------------------------------------------------------ */

const FRUITS = [
  { value: 'a', text: 'A' },
  { value: 'b', text: 'B' },
  { value: 'c', text: 'C' },
];

@Component({
  imports: [FormField, NphMultiComboboxControlDirective],
  template: `<nph-multi-combobox [options]="options" [formField]="picks.tags" />`,
})
class SignalList {
  readonly options = FRUITS;
  readonly model = signal({ tags: ['a'] });
  readonly picks = form(this.model);
}

describe('nph-multi-combobox', () => {
  it('returns a new copy of the list on every read, and the control writes once per change and does not loop', async () => {
    const fixture = TestBed.createComponent(SignalList);
    await settle(fixture);
    const combobox = find<NphMultiCombobox>(fixture, 'nph-multi-combobox');
    expect(combobox.value).toEqual(['a']);
    expect(combobox.value).not.toBe(combobox.value);
    const proto = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(combobox) as object, 'value');
    expect(proto?.set).toBeDefined();
    let writes = 0;
    Object.defineProperty(combobox, 'value', {
      configurable: true,
      get: () => proto?.get?.call(combobox) as string[],
      set: (next: string[]) => {
        writes += 1;
        proto?.set?.call(combobox, next);
      },
    });
    fixture.componentInstance.model.set({ tags: ['a', 'b'] });
    await settle(fixture);
    expect(combobox.value).toEqual(['a', 'b']);
    expect(writes).toBe(1);
    /* The person picks: the element holds the list, the form takes it, and the element is not written again. */
    proto?.set?.call(combobox, ['a', 'b', 'c']);
    combobox.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await settle(fixture);
    await settle(fixture);
    expect(fixture.componentInstance.model().tags).toEqual(['a', 'b', 'c']);
    expect(writes).toBe(1);
  });
});

/* ----- the two modes of nph-tree-select ---------------------------------------------------------------------------- */

const ITEMS: NphTreeSelect['items'] = [
  { id: 'a', label: 'A' },
  { id: 'b', label: 'B' },
  { id: 'c', label: 'C' },
];

@Component({
  imports: [FormField, NphTreeSelectControlDirective],
  template: `<nph-tree-select mode="multiple" [items]="items" [formField]="picks.ids" />`,
})
class SignalTreeMultiple {
  readonly items = ITEMS;
  readonly model = signal({ ids: ['a'] as string[] });
  readonly picks = form(this.model);
}

@Component({
  imports: [ReactiveFormsModule, NphTreeSelectControlDirective],
  template: `<nph-tree-select [items]="items" [formControl]="control" />`,
})
class ReactiveTreeSingle {
  readonly items = ITEMS;
  readonly control = new FormControl<NphTreeSelectValue>('b', { nonNullable: true });
}

describe('nph-tree-select', () => {
  it('holds the ids in multiple mode', async () => {
    const fixture = TestBed.createComponent(SignalTreeMultiple);
    await settle(fixture);
    const tree = find<NphTreeSelect>(fixture, 'nph-tree-select');
    expect(tree.values).toEqual(['a']);
    fixture.componentInstance.model.set({ ids: ['a', 'c'] });
    await settle(fixture);
    expect(tree.values).toEqual(['a', 'c']);
    tree.values = ['b'];
    tree.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await settle(fixture);
    expect(fixture.componentInstance.model().ids).toEqual(['b']);
  });

  it('holds one id in single mode', async () => {
    const fixture = TestBed.createComponent(ReactiveTreeSingle);
    await settle(fixture);
    const tree = find<NphTreeSelect>(fixture, 'nph-tree-select');
    expect(tree.value).toBe('b');
    tree.value = 'c';
    tree.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await settle(fixture);
    expect(fixture.componentInstance.control.value).toBe('c');
  });
});

/* ----- the editor --------------------------------------------------------------------------------------------------- */

@Component({
  imports: [ReactiveFormsModule, NphRichTextEditorControlDirective],
  template: `<nph-rich-text-editor label="Notes" [formControl]="control" />`,
})
class ReactiveEditor {
  readonly control = new FormControl('<p>Ada</p>', { nonNullable: true });
}

describe('nph-rich-text-editor', () => {
  it('shows the value written before the editor is ready, and the last one when it is written twice at once', async () => {
    const fixture = TestBed.createComponent(ReactiveEditor);
    fixture.componentInstance.control.setValue('<p>Grace</p>');
    fixture.componentInstance.control.setValue('<p>Linus</p>');
    await settle(fixture);
    const editor = find<NphRichTextEditor>(fixture, 'nph-rich-text-editor');
    expect(editor.value).toBe('<p>Linus</p>');
  });
});

/* ----- the reset of a native form ---------------------------------------------------------------------------------- */

@Component({
  imports: [FormField, NphInputControlDirective],
  template: `
    <form>
      <nph-input [formField]="profile.name" />
    </form>
  `,
})
class SignalInForm {
  readonly model = signal({ name: 'Ada' });
  readonly profile = form(this.model);
}

@Component({
  imports: [FormsModule, NphInputControlDirective],
  template: `
    <form>
      <nph-input name="name" value="Default" [(ngModel)]="name" />
    </form>
  `,
})
class TemplateInForm {
  name = 'Default';
}

@Component({
  imports: [ReactiveFormsModule, NphInputControlDirective],
  template: `
    <form [formGroup]="group">
      <nph-input formControlName="name" />
    </form>
  `,
})
class GroupInForm {
  readonly group = new FormGroup({ name: new FormControl('Ada', { nonNullable: true }) });
}

describe('the reset of a native form', () => {
  it('brings a [formField] field back in line with the element, in the task after the reset', async () => {
    const fixture = TestBed.createComponent(SignalInForm);
    await settle(fixture);
    const input = find<NphInput>(fixture, 'nph-input');
    type(input, 'Linus');
    await settle(fixture);
    expect(fixture.componentInstance.model().name).toBe('Linus');
    find<HTMLFormElement>(fixture, 'form').reset();
    /* The element is read once the reset has ended; before that the field still holds what was typed. */
    expect(fixture.componentInstance.model().name).toBe('Linus');
    await later();
    await settle(fixture);
    expect(input.value).toBe('');
    expect(fixture.componentInstance.model().name).toBe('');
  });

  it('leaves ngModel and formGroup to NgForm and FormGroupDirective, and both end empty', async () => {
    const template = TestBed.createComponent(TemplateInForm);
    await settle(template);
    const first = find<NphInput>(template, 'nph-input');
    type(first, 'Linus');
    await settle(template);
    expect(template.componentInstance.name).toBe('Linus');
    find<HTMLFormElement>(template, 'form').reset();
    await later();
    await settle(template);
    expect(first.value).toBe('');
    expect(template.componentInstance.name).toBeFalsy();

    const reactive = TestBed.createComponent(GroupInForm);
    await settle(reactive);
    const second = find<NphInput>(reactive, 'nph-input');
    type(second, 'Linus');
    await settle(reactive);
    expect(reactive.componentInstance.group.controls.name.value).toBe('Linus');
    find<HTMLFormElement>(reactive, 'form').reset();
    await later();
    await settle(reactive);
    expect(second.value).toBe('Ada');
    expect(reactive.componentInstance.group.controls.name.value).toBe('Ada');
  });
});

/* ----- the outputs the control keeps ------------------------------------------------------------------------------- */

@Component({
  imports: [ReactiveFormsModule, NphComboboxControlDirective],
  template: `<nph-combobox [formControl]="control" (nphSearch)="queries.push($event.detail.query)" />`,
})
class ComboboxWithOutput {
  readonly control = new FormControl('', { nonNullable: true });
  readonly queries: string[] = [];
}

describe('the outputs of an element with a control', () => {
  it('keeps the events of the element as outputs', async () => {
    const fixture = TestBed.createComponent(ComboboxWithOutput);
    await settle(fixture);
    const combobox = find<NphCombobox>(fixture, 'nph-combobox');
    combobox.dispatchEvent(new CustomEvent('nph-search', { detail: { query: 'ad' }, bubbles: true, composed: true }));
    expect(fixture.componentInstance.queries).toEqual(['ad']);
  });
});
