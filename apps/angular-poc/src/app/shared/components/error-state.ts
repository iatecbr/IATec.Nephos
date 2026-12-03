import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NphButtonDirective } from '@iatec/nephos-angular/nph-button';
import { NphEmptyDirective } from '@iatec/nephos-angular/nph-empty';

/** What an area shows when its data could not load, with the way to try again. */
@Component({
  selector: 'app-error-state',
  imports: [NphEmptyDirective, NphButtonDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-empty [heading]="heading()" [description]="description()" />
    <div class="actions">
      <nph-button severity="primary" emphasis="outline" (click)="retry.emit()">{{ retryText() }}</nph-button>
    </div>
  `,
  styles: `
    .actions {
      display: flex;
      justify-content: center;
      margin-block-start: var(--nph-space-stack);
    }
  `,
})
export class ErrorState {
  readonly heading = input.required<string>();
  readonly description = input('');
  readonly retryText = input.required<string>();
  readonly retry = output<void>();
}
