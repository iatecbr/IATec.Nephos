/*
 * Templates that must not compile with strictTemplates: `scripts/test-types.mjs` runs the Angular compiler on this
 * file and checks that each line marked `expect:` fails with the message it names, and that nothing else fails.
 */
import { Component } from '@angular/core';
import type { NphTogglebuttonChangeDetail } from '@iatec/nephos/nph-togglebutton';
import { NphButtonDirective } from '../../../nph-button/nph-button.directive';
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
