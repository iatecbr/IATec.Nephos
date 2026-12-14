/** The component the route `/form` loads: the only place `nph-input` is used. */
import { Component } from '@angular/core';
import { NphInputComponent } from '@iatec/nephos-angular/nph-input';

@Component({
  selector: 'app-form',
  imports: [NphInputComponent],
  template: `<nph-input label="Name" />`,
})
export class Form {}
