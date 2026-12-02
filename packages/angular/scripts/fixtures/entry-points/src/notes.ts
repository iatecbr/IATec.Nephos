/** The component of the `@defer` block: the only place `nph-textarea` is used. It is in its own file so the block can split it. */
import { Component } from '@angular/core';
import { NphTextareaDirective } from '@iatec/nephos-angular/nph-textarea';

@Component({
  selector: 'app-notes',
  imports: [NphTextareaDirective],
  template: `<nph-textarea label="Notes" />`,
})
export class Notes {}
