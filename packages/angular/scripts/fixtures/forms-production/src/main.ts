/**
 * The form controls in a production build (DSA-144, question 3). The page renders one case, chosen by `?case=`:
 *
 * - `control`: `nph-input` with a control directive whose `value` is a model, bound with `formControl`, no accessor;
 * - `missing`: the same element with a directive that is not a control, which in the rc.2 validation failed with
 *   NG01203 in development and with a TypeError in a production build: the error handler logs it, the bootstrap resolves.
 *
 * - `generated-formField`, `generated-formControl`, `generated-formControlName` and `generated-ngModel` (DSA-148): the control the
 *   generator writes for `nph-input`, bound with each of the four forms directives. Each one publishes `window.__api`, which
 *   the runner uses to write, read, disable and touch the form the same way.
 *
 * It publishes what happened on `window.__result`, which `scripts/test-production-forms.mjs` reads.
 */
import { booleanAttribute, Component, CUSTOM_ELEMENTS_SCHEMA, Directive, effect, ElementRef, inject, input, model, output, signal, viewChild, type Type } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormControl, FormGroup, FormsModule, NgModel, ReactiveFormsModule } from '@angular/forms';
import { disabled, form, FormField } from '@angular/forms/signals';
import { NphInputControlDirective } from '../../../../nph-input/nph-input.directive';
import '@iatec/nephos/nph-input';
import type { NphInput } from '@iatec/nephos/nph-input';

@Directive({ selector: 'nph-input[control]' })
class Control {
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
    this.element.addEventListener('input', () => this.value.set(this.element.value));
    this.element.addEventListener('focusout', () => this.touch.emit());
  }
}

@Directive({ selector: 'nph-input[notControl]' })
class NotControl {
  readonly value = input('');
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, Control],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<nph-input control [formControl]="field" />`,
})
class WithControl {
  readonly field = new FormControl('Ada', { nonNullable: true });
  constructor() {
    (window as unknown as { __field: FormControl<string> }).__field = this.field;
  }
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, NotControl],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<nph-input notControl [formControl]="field" />`,
})
class WithoutControl {
  readonly field = new FormControl('Ada');
}

/** What the runner does to a form, whichever forms directive holds the value. */
interface Api {
  read(): string;
  write(value: string): void;
  disable(): void;
  touched(): boolean;
}
const publishApi = (api: Api): void => {
  (window as unknown as { __api: Api }).__api = api;
};

@Component({
  selector: 'app-root',
  imports: [FormField, NphInputControlDirective],
  template: `<nph-input [formField]="profile.name" />`,
})
class GeneratedFormField {
  readonly off = signal(false);
  readonly model = signal({ name: 'Ada' });
  readonly profile = form(this.model, (path) => {
    disabled(path.name, () => this.off());
  });
  constructor() {
    publishApi({
      read: () => this.model().name,
      write: (value) => this.model.set({ name: value }),
      disable: () => this.off.set(true),
      touched: () => this.profile.name().touched(),
    });
  }
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, NphInputControlDirective],
  template: `<nph-input [formControl]="field" />`,
})
class GeneratedFormControl {
  readonly field = new FormControl('Ada', { nonNullable: true });
  constructor() {
    publishApi({
      read: () => this.field.value,
      write: (value) => this.field.setValue(value),
      disable: () => this.field.disable(),
      touched: () => this.field.touched,
    });
  }
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, NphInputControlDirective],
  template: `
    <form [formGroup]="group">
      <nph-input formControlName="name" />
    </form>
  `,
})
class GeneratedFormControlName {
  readonly group = new FormGroup({ name: new FormControl('Ada', { nonNullable: true }) });
  constructor() {
    publishApi({
      read: () => this.group.controls.name.value,
      write: (value) => this.group.controls.name.setValue(value),
      disable: () => this.group.controls.name.disable(),
      touched: () => this.group.controls.name.touched,
    });
  }
}

@Component({
  selector: 'app-root',
  imports: [FormsModule, NphInputControlDirective],
  template: `<nph-input [(ngModel)]="text" />`,
})
class GeneratedNgModel {
  readonly text = signal('Ada');
  readonly ngModel = viewChild.required(NgModel);
  constructor() {
    publishApi({
      read: () => this.ngModel().control.value as string,
      write: (value) => this.text.set(value),
      disable: () => this.ngModel().control.disable(),
      touched: () => this.ngModel().control.touched,
    });
  }
}

const GENERATED: Record<string, Type<unknown>> = {
  'generated-formField': GeneratedFormField,
  'generated-formControl': GeneratedFormControl,
  'generated-formControlName': GeneratedFormControlName,
  'generated-ngModel': GeneratedNgModel,
};

interface Result {
  status: 'ready' | 'failed';
  error?: string;
}
const publish = (result: Result): void => {
  (window as unknown as { __result: Result }).__result = result;
};

const chosen = new URLSearchParams(location.search).get('case') ?? 'control';
const which = GENERATED[chosen] ?? (chosen === 'missing' ? WithoutControl : WithControl);
bootstrapApplication(which)
  .then((app) => app.whenStable())
  .then(() => publish({ status: 'ready' }))
  .catch((error: unknown) => publish({ status: 'failed', error: String(error) }));
