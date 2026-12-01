/**
 * The spike of the form controls (DSA-144). Controls written by hand for `nph-input`, `nph-checkbox` and a group of
 * `nph-radio` answer, with a test each, which form of the integration with Angular Forms the generator of DSA-148
 * builds. Nothing here is part of the package: the controls live in this spec, which `ng-packagr` never compiles.
 *
 * The questions are numbered as in `docs/operacao/tarefas/DSA-144.md`, and the table of the answers is in
 * `docs/operacao/evidencias/DSA-144/`.
 */
import { afterNextRender, booleanAttribute, Component, computed, CUSTOM_ELEMENTS_SCHEMA, Directive, effect, ElementRef, forwardRef, inject, input, model, output, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  type ControlValueAccessor,
  FormControl,
  FormGroup,
  FormsModule,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { disabled, form, FormField, required, type FormValueControl } from '@angular/forms/signals';
import '@iatec/nephos/nph-checkbox';
import '@iatec/nephos/nph-field';
import '@iatec/nephos/nph-input';
import '@iatec/nephos/nph-multi-combobox';
import '@iatec/nephos/nph-slider';
import '@iatec/nephos/nph-toggle-group';
import '@iatec/nephos/nph-radio';
import { NphFieldDirective } from '../nph-field/nph-field.directive';
import { NphRadioDirective } from '../nph-radio/nph-radio.directive';
import { NphToggleGroupDirective } from '../nph-toggle-group/nph-toggle-group.directive';
import type { NphCheckbox } from '@iatec/nephos/nph-checkbox';
import type { NphField } from '@iatec/nephos/nph-field';
import type { NphInput } from '@iatec/nephos/nph-input';
import type { NphMultiCombobox } from '@iatec/nephos/nph-multi-combobox';
import type { NphSlider } from '@iatec/nephos/nph-slider';
import type { NphToggleGroup } from '@iatec/nephos/nph-toggle-group';
import type { NphRadio } from '@iatec/nephos/nph-radio';

/* ----- the controls written by hand -------------------------------------------------------------------------------- */

/** A text control: `value` is a model, so `[formField]`, `formControl`, `formControlName` and `ngModel` all find it. */
@Directive({ selector: 'nph-input[spikeValue]' })
class TextControl implements FormValueControl<string> {
  readonly element = inject<ElementRef<NphInput>>(ElementRef).nativeElement;
  readonly value = model('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly touch = output<void>();
  constructor() {
    effect(() => {
      this.element.value = this.value();
    });
    effect(() => {
      this.element.disabled = this.disabled();
    });
    /* The value rises on `input`: nph-input already holds the new text when it fires. */
    this.element.addEventListener('input', () => this.value.set(this.element.value));
    this.element.addEventListener('focusout', () => this.touch.emit());
  }
}

/**
 * A text control that also follows the native reset of its form: the `reset` event fires before the reset happens, and
 * `formResetCallback` runs when it ends, so the control reads the element again after a microtask.
 */
@Directive({ selector: 'nph-input[spikeResetAware]' })
class ResetAwareControl implements FormValueControl<string> {
  readonly element = inject<ElementRef<NphInput>>(ElementRef).nativeElement;
  readonly value = model('');
  constructor() {
    effect(() => {
      this.element.value = this.value();
    });
    this.element.addEventListener('input', () => this.value.set(this.element.value));
    afterNextRender(() => {
      this.element.form?.addEventListener('reset', () => queueMicrotask(() => this.value.set(this.element.value)));
    });
  }
}

/** The same control, with the value rising on `change` only, to measure what waiting for `change` costs. */
@Directive({ selector: 'nph-input[spikeChange]' })
class ChangeOnlyControl implements FormValueControl<string> {
  readonly element = inject<ElementRef<NphInput>>(ElementRef).nativeElement;
  readonly value = model('');
  constructor() {
    effect(() => {
      this.element.value = this.value();
    });
    this.element.addEventListener('change', () => this.value.set(this.element.value));
  }
}

/**
 * A checkbox control: `checked` is the model. The checkbox also has a `value`, which it submits; the contract wants no `value`
 * on a checkbox control, and the compiler refuses the attribute on a `[formField]` host (NG8022), so the directive gives that
 * property another name, `submitValue`.
 */
@Directive({ selector: 'nph-checkbox[spikeChecked]' })
class CheckedControl {
  readonly element = inject<ElementRef<NphCheckbox>>(ElementRef).nativeElement;
  readonly checked = model(false);
  /** The compiler refuses `value` on a `[formField]` host (NG8022), so what the checkbox submits has another name. */
  readonly submitValue = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly touch = output<void>();
  constructor() {
    effect(() => {
      this.element.checked = this.checked();
    });
    effect(() => {
      this.element.disabled = this.disabled();
    });
    effect(() => {
      const value = this.submitValue();
      if (value !== undefined) this.element.value = value;
    });
    this.element.addEventListener('change', () => this.checked.set(this.element.checked));
    this.element.addEventListener('focusout', () => this.touch.emit());
  }
}

/** A group of radios: one value for the group, the value of the checked radio. The group is not an element (P146 item 9). */
@Directive({ selector: '[spikeRadioGroup]' })
class RadioGroupControl implements FormValueControl<string> {
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly value = model('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly touch = output<void>();
  private radios(): NphRadio[] {
    return [...this.element.querySelectorAll<NphRadio>('nph-radio')];
  }
  constructor() {
    effect(() => {
      const value = this.value();
      for (const radio of this.radios()) radio.checked = radio.value === value;
    });
    effect(() => {
      const isDisabled = this.disabled();
      for (const radio of this.radios()) radio.disabled = isDisabled;
    });
    this.element.addEventListener('change', (event) => {
      const radio = event.target as NphRadio;
      if (radio.tagName === 'NPH-RADIO' && radio.checked) this.value.set(radio.value);
    });
    this.element.addEventListener('focusout', () => this.touch.emit());
  }
}

/** The same text control as a `ControlValueAccessor`, the form the rc.2 application wrote by hand (B-19). */
@Directive({
  selector: 'nph-input[spikeAccessor]',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TextAccessor), multi: true }],
})
class TextAccessor implements ControlValueAccessor {
  readonly element = inject<ElementRef<NphInput>>(ElementRef).nativeElement;
  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  constructor() {
    this.element.addEventListener('input', () => this.onChange(this.element.value));
    this.element.addEventListener('focusout', () => this.onTouched());
  }
  writeValue(value: string | null): void {
    this.element.value = value ?? '';
  }
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.element.disabled = isDisabled;
  }
}

/** A directive with inputs only, the shape of the directives generated today: it is not a control. */
@Directive({ selector: 'nph-input[spikeInputsOnly]' })
class InputsOnly {
  readonly value = input('');
}

/* ----- helpers ----------------------------------------------------------------------------------------------------- */

function host<T extends Element>(root: HTMLElement, selector: string): T {
  const element = root.querySelector(selector);
  if (element === null) throw new Error(`${selector} was not rendered`);
  return element as T;
}

/** Types in the native input inside the shadow root, the way a person does: `input` fires on it, then on the host. */
function type(element: NphInput, text: string): void {
  const inner = element.shadowRoot?.querySelector('input');
  if (inner == null) throw new Error('nph-input drew no native input');
  inner.value = text;
  inner.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

const settle = (fixture: { whenStable(): Promise<unknown> }) => fixture.whenStable();

/* ----- Q1: what `[formField]` recognizes --------------------------------------------------------------------------- */

@Component({
  imports: [FormField, TextControl],
  template: `<nph-input spikeValue [formField]="profile.name" />`,
})
class SignalText {
  readonly model = signal({ name: 'Ada' });
  readonly profile = form(this.model);
}

@Component({
  imports: [FormField, TextAccessor],
  template: `<nph-input spikeAccessor [formField]="profile.name" />`,
})
class SignalTextAccessor {
  readonly model = signal({ name: 'Ada' });
  readonly profile = form(this.model);
}

@Component({
  imports: [FormField, InputsOnly],
  template: `<nph-input spikeInputsOnly [formField]="profile.name" />`,
})
class SignalInputsOnly {
  readonly model = signal({ name: 'Ada' });
  readonly profile = form(this.model);
}

describe('Q1: what [formField] recognizes on a custom element', () => {
  it('binds a directive whose `value` is a model, in both directions', async () => {
    const fixture = TestBed.createComponent(SignalText);
    await settle(fixture);
    const input = host<NphInput>(fixture.nativeElement, 'nph-input');
    expect(input.value).toBe('Ada');
    fixture.componentInstance.model.set({ name: 'Grace' });
    await settle(fixture);
    expect(input.value).toBe('Grace');
    type(input, 'Linus');
    await settle(fixture);
    expect(fixture.componentInstance.model().name).toBe('Linus');
  });

  it('binds a ControlValueAccessor as well', async () => {
    const fixture = TestBed.createComponent(SignalTextAccessor);
    await settle(fixture);
    const input = host<NphInput>(fixture.nativeElement, 'nph-input');
    expect(input.value).toBe('Ada');
    type(input, 'Linus');
    await settle(fixture);
    expect(fixture.componentInstance.model().name).toBe('Linus');
  });

  it('rejects a directive with inputs only: the generated directive of today is not a control', async () => {
    expect(() => TestBed.createComponent(SignalInputsOnly)).toThrow(/invalid \[formField\] directive host/);
  });
});

/* ----- Q2: the checkbox and the group of radios -------------------------------------------------------------------- */

@Component({
  imports: [FormField, CheckedControl],
  template: `<nph-checkbox spikeChecked submitValue="yes" text="Accept" [formField]="terms.accepted" />`,
})
class SignalCheckbox {
  readonly model = signal({ accepted: false });
  readonly terms = form(this.model);
}

@Component({
  imports: [FormField, RadioGroupControl, NphRadioDirective],
  template: `
    <div spikeRadioGroup role="radiogroup" [formField]="payment.method">
      <nph-radio name="method" value="card" text="Card" />
      <nph-radio name="method" value="pix" text="Pix" />
    </div>
  `,
})
class SignalRadios {
  readonly model = signal({ method: 'pix' });
  readonly payment = form(this.model);
}

describe('Q2: nph-checkbox with value and checked, and a group of nph-radio', () => {
  it('binds `checked` to a boolean field and keeps `value` as what the checkbox submits', async () => {
    const fixture = TestBed.createComponent(SignalCheckbox);
    await settle(fixture);
    const box = host<NphCheckbox>(fixture.nativeElement, 'nph-checkbox');
    expect(box.checked).toBe(false);
    expect(box.value).toBe('yes');
    box.click();
    await settle(fixture);
    expect(box.checked).toBe(true);
    expect(fixture.componentInstance.model().accepted).toBe(true);
    fixture.componentInstance.model.set({ accepted: false });
    await settle(fixture);
    expect(box.checked).toBe(false);
  });

  it('has the input and the change event already carry the new state, so either can carry the value', async () => {
    const fixture = TestBed.createComponent(SignalCheckbox);
    await settle(fixture);
    const box = host<NphCheckbox>(fixture.nativeElement, 'nph-checkbox');
    const seen: string[] = [];
    box.addEventListener('input', () => seen.push(`input:${box.checked}`));
    box.addEventListener('change', () => seen.push(`change:${box.checked}`));
    box.click();
    expect(seen).toEqual(['input:true', 'change:true']);
  });

  it('binds a group of radios to one field through a directive on the container', async () => {
    const fixture = TestBed.createComponent(SignalRadios);
    await settle(fixture);
    const [card, pix] = [...fixture.nativeElement.querySelectorAll('nph-radio')] as NphRadio[];
    expect(card?.checked).toBe(false);
    expect(pix?.checked).toBe(true);
    card?.click();
    await settle(fixture);
    expect(fixture.componentInstance.model().method).toBe('card');
    expect(pix?.checked).toBe(false);
    fixture.componentInstance.model.set({ method: 'pix' });
    await settle(fixture);
    expect(pix?.checked).toBe(true);
    expect(card?.checked).toBe(false);
  });
});

/* ----- Q3: reactive and template-driven forms, with the same class and no accessor --------------------------------- */

@Component({
  imports: [ReactiveFormsModule, TextControl],
  template: `<nph-input spikeValue [formControl]="control" />`,
})
class ReactiveControl {
  readonly control = new FormControl('Ada', { nonNullable: true });
}

@Component({
  imports: [ReactiveFormsModule, TextControl],
  template: `
    <form [formGroup]="group">
      <nph-input spikeValue formControlName="name" />
    </form>
  `,
})
class ReactiveGroup {
  readonly group = new FormGroup({ name: new FormControl('Ada', { nonNullable: true, validators: [Validators.required] }) });
}

@Component({
  imports: [FormsModule, TextControl],
  template: `<nph-input spikeValue name="name" [(ngModel)]="name" />`,
})
class TemplateDriven {
  name = 'Ada';
}

@Component({
  imports: [ReactiveFormsModule, InputsOnly],
  template: `<nph-input spikeInputsOnly [formControl]="control" />`,
})
class ReactiveWithoutControl {
  readonly control = new FormControl('Ada');
}

describe('Q3: formControl, formControlName and ngModel with the same class', () => {
  it('formControl binds the control with no accessor, in both directions', async () => {
    const fixture = TestBed.createComponent(ReactiveControl);
    await settle(fixture);
    const input = host<NphInput>(fixture.nativeElement, 'nph-input');
    expect(input.value).toBe('Ada');
    fixture.componentInstance.control.setValue('Grace');
    await settle(fixture);
    expect(input.value).toBe('Grace');
    type(input, 'Linus');
    await settle(fixture);
    expect(fixture.componentInstance.control.value).toBe('Linus');
    expect(fixture.componentInstance.control.dirty).toBe(true);
  });

  it('formControlName binds the control inside a group, and the validator sees the value', async () => {
    const fixture = TestBed.createComponent(ReactiveGroup);
    await settle(fixture);
    const input = host<NphInput>(fixture.nativeElement, 'nph-input');
    type(input, '');
    await settle(fixture);
    expect(fixture.componentInstance.group.controls.name.valid).toBe(false);
    type(input, 'x');
    await settle(fixture);
    expect(fixture.componentInstance.group.controls.name.valid).toBe(true);
  });

  it('ngModel binds the control with no accessor', async () => {
    const fixture = TestBed.createComponent(TemplateDriven);
    await settle(fixture);
    await settle(fixture);
    const input = host<NphInput>(fixture.nativeElement, 'nph-input');
    expect(input.value).toBe('Ada');
    type(input, 'Linus');
    await settle(fixture);
    expect(fixture.componentInstance.name).toBe('Linus');
  });

  it('fails with NG01203 on a directive that is not a control: the error of the rc.2 validation', async () => {
    const fixture = TestBed.createComponent(ReactiveWithoutControl);
    await expect(fixture.whenStable()).rejects.toThrow(/No value accessor for form control/);
  });
});

/* ----- Q4: disabled, touched and reset ----------------------------------------------------------------------------- */

@Component({
  imports: [FormField, TextControl],
  template: `<nph-input spikeValue [formField]="profile.name" />`,
})
class SignalDisabled {
  readonly off = signal(false);
  readonly model = signal({ name: 'Ada' });
  readonly profile = form(this.model, (path) => {
    disabled(path.name, () => this.off());
  });
}

@Component({
  imports: [FormsModule, TextControl],
  template: `
    <form>
      <nph-input spikeValue name="name" value="Default" [(ngModel)]="name" />
    </form>
  `,
})
class NativeReset {
  name = 'Default';
}

@Component({
  imports: [FormField, TextControl],
  template: `
    <form>
      <nph-input spikeValue [formField]="profile.name" />
    </form>
  `,
})
class SignalInForm {
  readonly model = signal({ name: 'Ada' });
  readonly profile = form(this.model);
}

@Component({
  imports: [FormField, ResetAwareControl],
  template: `
    <form>
      <nph-input spikeResetAware [formField]="profile.name" />
    </form>
  `,
})
class SignalInFormResetAware {
  readonly model = signal({ name: 'Ada' });
  readonly profile = form(this.model);
}

describe('Q4: disabled, touched and reset', () => {
  it('disabled reaches the control from a signal field and from a reactive control', async () => {
    const signalFixture = TestBed.createComponent(SignalDisabled);
    await settle(signalFixture);
    const input = host<NphInput>(signalFixture.nativeElement, 'nph-input');
    expect(input.disabled).toBe(false);
    signalFixture.componentInstance.off.set(true);
    await settle(signalFixture);
    expect(input.disabled).toBe(true);

    const reactive = TestBed.createComponent(ReactiveControl);
    await settle(reactive);
    const other = host<NphInput>(reactive.nativeElement, 'nph-input');
    reactive.componentInstance.control.disable();
    await settle(reactive);
    expect(other.disabled).toBe(true);
    reactive.componentInstance.control.enable();
    await settle(reactive);
    expect(other.disabled).toBe(false);
  });

  it('touched comes from the focusout of the host, through the `touch` output', async () => {
    const signalFixture = TestBed.createComponent(SignalText);
    await settle(signalFixture);
    const input = host<NphInput>(signalFixture.nativeElement, 'nph-input');
    expect(signalFixture.componentInstance.profile.name().touched()).toBe(false);
    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));
    await settle(signalFixture);
    expect(signalFixture.componentInstance.profile.name().touched()).toBe(true);

    const reactive = TestBed.createComponent(ReactiveControl);
    await settle(reactive);
    expect(reactive.componentInstance.control.touched).toBe(false);
    host<NphInput>(reactive.nativeElement, 'nph-input').dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));
    await settle(reactive);
    expect(reactive.componentInstance.control.touched).toBe(true);
  });

  it('the Angular reset writes the control: field.reset() and control.reset()', async () => {
    const signalFixture = TestBed.createComponent(SignalText);
    await settle(signalFixture);
    const input = host<NphInput>(signalFixture.nativeElement, 'nph-input');
    type(input, 'Linus');
    await settle(signalFixture);
    signalFixture.componentInstance.profile.name().reset('Ada');
    await settle(signalFixture);
    expect(input.value).toBe('Ada');

    const reactive = TestBed.createComponent(ReactiveControl);
    await settle(reactive);
    const other = host<NphInput>(reactive.nativeElement, 'nph-input');
    type(other, 'Linus');
    reactive.componentInstance.control.reset();
    await settle(reactive);
    /* A non-nullable control resets to its initial value. */
    expect(other.value).toBe('Ada');
  });

  it('the native reset of a form with ngModel reaches the model, through NgForm, and both end empty', async () => {
    const fixture = TestBed.createComponent(NativeReset);
    await settle(fixture);
    await settle(fixture);
    const input = host<NphInput>(fixture.nativeElement, 'nph-input');
    type(input, 'Linus');
    await settle(fixture);
    expect(fixture.componentInstance.name).toBe('Linus');
    host<HTMLFormElement>(fixture.nativeElement, 'form').reset();
    await settle(fixture);
    await settle(fixture);
    /* NgForm listens to `reset` and clears its controls; the literal attribute `value` is not the default Angular returns to. */
    expect(input.value).toBe('');
    expect(fixture.componentInstance.name).toBeFalsy();
  });

  it('the native reset of a form with [formField] restores the element and leaves the field behind', async () => {
    const fixture = TestBed.createComponent(SignalInForm);
    await settle(fixture);
    const input = host<NphInput>(fixture.nativeElement, 'nph-input');
    type(input, 'Linus');
    await settle(fixture);
    expect(fixture.componentInstance.model().name).toBe('Linus');
    host<HTMLFormElement>(fixture.nativeElement, 'form').reset();
    await settle(fixture);
    /* Nothing tells the field: the element shows its default while the model keeps what was typed. */
    expect(input.value).toBe('');
    expect(fixture.componentInstance.model().name).toBe('Linus');
  });
});

describe('Q4: the reset of the form, followed by the control', () => {
  it('reading the element after the `reset` event of its form brings the field back in line', async () => {
    const fixture = TestBed.createComponent(SignalInFormResetAware);
    await settle(fixture);
    const input = host<NphInput>(fixture.nativeElement, 'nph-input');
    type(input, 'Linus');
    await settle(fixture);
    expect(fixture.componentInstance.model().name).toBe('Linus');
    host<HTMLFormElement>(fixture.nativeElement, 'form').reset();
    await Promise.resolve();
    await settle(fixture);
    expect(input.value).toBe('');
    expect(fixture.componentInstance.model().name).toBe('');
  });
});

/* ----- Q5: where the value rises ----------------------------------------------------------------------------------- */

@Component({
  imports: [FormField, ChangeOnlyControl],
  template: `<nph-input spikeChange [formField]="profile.name" />`,
})
class SignalChangeOnly {
  readonly model = signal({ name: '' });
  readonly profile = form(this.model, (path) => {
    required(path.name);
  });
}

describe('Q5: input or change', () => {
  it('nph-input holds the new text when `input` fires, and `change` comes later, on commit', async () => {
    const fixture = TestBed.createComponent(SignalText);
    await settle(fixture);
    const input = host<NphInput>(fixture.nativeElement, 'nph-input');
    const seen: string[] = [];
    input.addEventListener('input', () => seen.push(`input:${input.value}`));
    input.addEventListener('change', () => seen.push(`change:${input.value}`));
    type(input, 'Linus');
    expect(seen).toEqual(['input:Linus']);
    expect(fixture.componentInstance.model().name).toBe('Linus');
    input.shadowRoot?.querySelector('input')?.dispatchEvent(new Event('change', { bubbles: true }));
    expect(seen).toEqual(['input:Linus', 'change:Linus']);
  });

  it('a control that waits for `change` leaves the field stale and valid while the person types', async () => {
    const fixture = TestBed.createComponent(SignalChangeOnly);
    await settle(fixture);
    const input = host<NphInput>(fixture.nativeElement, 'nph-input');
    expect(fixture.componentInstance.profile.name().invalid()).toBe(true);
    type(input, 'Linus');
    await settle(fixture);
    expect(fixture.componentInstance.model().name).toBe('');
    expect(fixture.componentInstance.profile.name().invalid()).toBe(true);
    input.shadowRoot?.querySelector('input')?.dispatchEvent(new Event('change', { bubbles: true }));
    await settle(fixture);
    expect(fixture.componentInstance.model().name).toBe('Linus');
    expect(fixture.componentInstance.profile.name().invalid()).toBe(false);
  });
});

/* ----- Q6: the error of nph-field -------------------------------------------------------------------------------- */

const REQUIRED_MESSAGE = 'Required';

@Component({
  imports: [FormField, TextControl, NphFieldDirective],
  template: `
    <nph-field label="Name" [error]="message()">
      <nph-input spikeValue [formField]="profile.name" />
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

/**
 * A directive beside the control that declares `invalid` and `required`: the shape of the plain directive of nph-input, which
 * the spike found beside the control. The generated control (DSA-148) replaces it and declares neither.
 */
@Directive({ selector: 'nph-input[spikeBeside]' })
class BesideTheControl {
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  constructor() {
    const element = inject<ElementRef<NphInput>>(ElementRef).nativeElement;
    effect(() => {
      element.invalid = this.invalid();
      element.required = this.required();
    });
  }
}

/** The same field, with a directive beside the control that declares `invalid` and `required`. */
@Component({
  imports: [FormField, TextControl, BesideTheControl],
  template: `<nph-input spikeValue spikeBeside [formField]="profile.name" />`,
})
class ControlWithGeneratedInputs {
  readonly model = signal({ name: '' });
  readonly profile = form(this.model, (path) => {
    required(path.name);
  });
}

describe('Q6: the error of nph-field and the state of the field', () => {
  it('ties the message to the field in the app, and never writes `invalid` on the control itself', async () => {
    const fixture = TestBed.createComponent(FieldWithError);
    await settle(fixture);
    const input = host<NphInput>(fixture.nativeElement, 'nph-input');
    const field = host<NphField>(fixture.nativeElement, 'nph-field');
    /* The field is invalid and has no message: the control is not marked. */
    expect(fixture.componentInstance.profile.name().invalid()).toBe(true);
    expect(input.invalid).toBe(false);
    expect(field.error).toBe('');
    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));
    await settle(fixture);
    expect(field.error).toBe(REQUIRED_MESSAGE);
    expect(input.invalid).toBe(true);
    type(input, 'Ada');
    await settle(fixture);
    expect(field.error).toBe('');
    expect(input.invalid).toBe(false);
  });

  it('writes `invalid` and `required` on the control when a directive beside it declares those inputs', async () => {
    const fixture = TestBed.createComponent(ControlWithGeneratedInputs);
    await settle(fixture);
    const input = host<NphInput>(fixture.nativeElement, 'nph-input');
    /* No message was given, and Angular Forms marked the control: this is what the generator must not allow. */
    expect(input.invalid).toBe(true);
    expect(input.required).toBe(true);
  });
});

/* ----- Q7: the special cases --------------------------------------------------------------------------------------- */

interface Range {
  readonly start: number;
  readonly end: number;
}

@Directive({ selector: 'nph-slider[spikeRange]' })
class RangeControl implements FormValueControl<Range> {
  readonly element = inject<ElementRef<NphSlider>>(ElementRef).nativeElement;
  readonly value = model<Range>({ start: 0, end: 100 });
  readonly disabled = input(false, { transform: booleanAttribute });
  constructor() {
    effect(() => {
      const { start, end } = this.value();
      this.element.start = start;
      this.element.end = end;
    });
    this.element.addEventListener('input', () => this.value.set({ start: this.element.start, end: this.element.end }));
  }
}

@Directive({ selector: 'nph-multi-combobox[spikeList]' })
class ListControl implements FormValueControl<string[]> {
  readonly element = inject<ElementRef<NphMultiCombobox>>(ElementRef).nativeElement;
  readonly value = model<string[]>([]);
  writes = 0;
  constructor() {
    effect(() => {
      this.writes += 1;
      this.element.value = this.value();
    });
    /* Every read of the element returns a new copy of the list. */
    this.element.addEventListener('input', () => this.value.set(this.element.value));
  }
}

/*
 * These two components use CUSTOM_ELEMENTS_SCHEMA on purpose: the generated directive of each element declares `value` with
 * the type of the element, which conflicts with the model of the control (Q7), so the control stands alone in the spike.
 */
@Component({
  imports: [FormField, RangeControl],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<nph-slider spikeRange mode="range" [formField]="filter.price" />`,
})
class SignalRange {
  readonly model = signal({ price: { start: 10, end: 50 } });
  readonly filter = form(this.model);
}

@Component({
  imports: [FormField, ListControl],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<nph-multi-combobox spikeList [options]="options" [formField]="picks.tags" />`,
})
class SignalList {
  readonly options = [
    { value: 'a', text: 'A' },
    { value: 'b', text: 'B' },
    { value: 'c', text: 'C' },
  ];
  readonly model = signal({ tags: ['a'] });
  readonly picks = form(this.model);
}

@Component({
  imports: [NphToggleGroupDirective],
  template: `<nph-toggle-group label="View" />`,
})
class PlainToggleGroup {}

describe('Q7: the special cases', () => {
  it('nph-slider in range mode holds { start, end } in one model', async () => {
    const fixture = TestBed.createComponent(SignalRange);
    await settle(fixture);
    const slider = host<NphSlider>(fixture.nativeElement, 'nph-slider');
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

  it('nph-multi-combobox returns a new copy of the list on every read, and the control does not loop on it', async () => {
    const fixture = TestBed.createComponent(SignalList);
    await settle(fixture);
    const combobox = host<NphMultiCombobox>(fixture.nativeElement, 'nph-multi-combobox');
    expect(combobox.value).toEqual(['a']);
    expect(combobox.value).not.toBe(combobox.value);
    const directive = fixture.debugElement.children[0]?.injector.get(ListControl);
    const before = directive?.writes ?? 0;
    combobox.value = ['a', 'b'];
    combobox.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await settle(fixture);
    expect(fixture.componentInstance.model().tags).toEqual(['a', 'b']);
    await settle(fixture);
    expect(directive?.writes).toBe(before + 1);
  });

  it('nph-toggle-group has no `disabled`, so a disabled field cannot reach it', async () => {
    const fixture = TestBed.createComponent(PlainToggleGroup);
    await settle(fixture);
    const group = host<NphToggleGroup>(fixture.nativeElement, 'nph-toggle-group');
    expect('disabled' in group).toBe(false);
  });
});
