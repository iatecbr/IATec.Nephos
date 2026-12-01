/*
 * Templates that must not compile with strictTemplates: `scripts/test-types.mjs` runs the Angular compiler on this
 * file and checks that each line marked `expect:` fails with the message it names, and that nothing else fails.
 */
import { Component, CUSTOM_ELEMENTS_SCHEMA, Directive, model, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import type { NphTogglebuttonChangeDetail } from '@iatec/nephos/nph-togglebutton';
import { NphButtonDirective } from '../../../nph-button/nph-button.directive';
import { NphChipDirective } from '../../../nph-chip/nph-chip.directive';
import { NphInputControlDirective } from '../../../nph-input/nph-input.directive';
import { NphLabelDirective } from '../../../nph-label/nph-label.directive';
import { NphTogglebuttonDirective } from '../../../nph-togglebutton/nph-togglebutton.directive';

@Component({
  selector: 'wrong-severity',
  imports: [NphButtonDirective],
  // expect: Type '"loud"' is not assignable
  template: `<nph-button text="Save" severity="loud" />`,
})
export class WrongSeverity {}

@Component({
  selector: 'wrong-size',
  imports: [NphButtonDirective],
  // expect: Type '7' is not assignable
  template: `<nph-button text="Save" [size]="7" />`,
})
export class WrongSize {}

@Component({
  selector: 'wrong-detail',
  imports: [NphTogglebuttonDirective],
  // expect: is not assignable to parameter of type 'string'
  template: `<nph-togglebutton label="Bold" (nphChange)="takesText($event)" />`,
})
export class WrongDetail {
  takesText(value: string): string {
    return value;
  }
}

@Component({
  selector: 'wrong-detail-field',
  imports: [NphTogglebuttonDirective],
  // expect: Property 'value' does not exist on type 'NphTogglebuttonChangeDetail'
  template: `<nph-togglebutton label="Bold" (nphChange)="last = $event.detail.value" />`,
})
export class WrongDetailField {
  last: unknown;
  readonly typed: NphTogglebuttonChangeDetail | null = null;
}

@Component({
  selector: 'unknown-binding',
  imports: [NphButtonDirective],
  // expect: Can't bind to 'tone' since it isn't a known property of 'nph-button'
  template: `<nph-button text="Save" [tone]="'red'" />`,
})
export class UnknownBinding {}

@Component({
  selector: 'wrong-for',
  imports: [NphLabelDirective],
  // expect: Type 'number' is not assignable to type 'string'
  template: `<nph-label text="Name" [for]="7" />`,
})
export class WrongFor {}

@Component({
  selector: 'html-for',
  imports: [NphLabelDirective],
  // expect: Can't bind to 'htmlFor' since it isn't a known property of 'nph-label'
  template: `<nph-label text="Name" [htmlFor]="'name'" />`,
})
export class HtmlFor {}

@Component({
  selector: 'wrong-readonly',
  imports: [NphChipDirective],
  // expect: Can't bind to 'readOnly' since it isn't a known property of 'nph-chip'
  template: `<nph-chip text="Tag" [readOnly]="true" />`,
})
export class WrongReadonly {}

/* A form control of Angular 22.3 (DSA-144): the compiler keeps the names the field owns off its host. */
@Directive({ selector: 'nph-input[control]' })
export class Control {
  readonly value = model('');
}

@Component({
  selector: 'field-with-value',
  imports: [Control, FormField],
  // expect: Setting the 'value' attribute is not allowed on nodes using the '[formField]' directive
  template: `<nph-input control value="Ada" [formField]="profile.name" />`,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FieldWithValue {
  readonly profile = form(signal({ name: '' }));
}

@Component({
  selector: 'field-with-required',
  imports: [Control, FormField],
  // expect: Setting the 'required' attribute is not allowed on nodes using the '[formField]' directive
  template: `<nph-input control required [formField]="profile.name" />`,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FieldWithRequired {
  readonly profile = form(signal({ name: '' }));
}

/* The control the generator writes (DSA-148) declares no `invalid` and no `required`: `nph-field` owns them. */
@Component({
  selector: 'control-with-invalid',
  imports: [NphInputControlDirective, FormField],
  // expect: Binding to '[invalid]' is not allowed on nodes using the '[formField]' directive
  // expect: Can't bind to 'invalid' since it isn't a known property of 'nph-input'
  template: `<nph-input [formField]="profile.name" [invalid]="true" />`,
})
export class ControlWithInvalid {
  readonly profile = form(signal({ name: '' }));
}
@Component({
  selector: 'control-with-required',
  imports: [NphInputControlDirective, FormField],
  // expect: Setting the 'required' attribute is not allowed on nodes using the '[formField]' directive
  template: `<nph-input [formField]="profile.name" required />`,
})
export class ControlWithRequired {
  readonly profile = form(signal({ name: '' }));
}
