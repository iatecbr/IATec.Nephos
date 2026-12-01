/**
 * The form controls in a production build (DSA-144, question 3). The page renders one case, chosen by `?case=`:
 *
 * - `control`: `nph-input` with a control directive whose `value` is a model, bound with `formControl`, no accessor;
 * - `missing`: the same element with a directive that is not a control, which in the rc.2 validation failed with
 *   NG01203 in development and with a TypeError in a production build: the error handler logs it, the bootstrap resolves.
 *
 * It publishes what happened on `window.__result`, which `scripts/test-production-forms.mjs` reads.
 */
import { booleanAttribute, Component, CUSTOM_ELEMENTS_SCHEMA, Directive, effect, ElementRef, inject, input, model, output } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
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

interface Result {
  status: 'ready' | 'failed';
  error?: string;
}
const publish = (result: Result): void => {
  (window as unknown as { __result: Result }).__result = result;
};

const which = new URLSearchParams(location.search).get('case') === 'missing' ? WithoutControl : WithControl;
bootstrapApplication(which)
  .then((app) => app.whenStable())
  .then(() => publish({ status: 'ready' }))
  .catch((error: unknown) => publish({ status: 'failed', error: String(error) }));
