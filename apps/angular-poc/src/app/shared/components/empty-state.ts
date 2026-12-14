import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NphEmptyComponent } from '@iatec/nephos-angular/nph-empty';

/** What an area shows when it has nothing to show: `nph-empty` with the texts of the page. */
@Component({
  selector: 'app-empty-state',
  imports: [NphEmptyComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<nph-empty [heading]="heading()" [description]="description()" />`,
})
export class EmptyState {
  readonly heading = input.required<string>();
  readonly description = input('');
}
