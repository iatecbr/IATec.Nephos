import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** The title of a page and, optionally, a line that says what it is for. */
@Component({
  selector: 'app-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>{{ heading() }}</h1>
    @if (description()) {
      <p>{{ description() }}</p>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    h1 {
      margin: 0;
      font-size: var(--nph-text-heading-lg-font-size);
      line-height: var(--nph-text-heading-lg-line-height);
      font-weight: var(--nph-text-heading-lg-font-weight);
    }
    p {
      margin: var(--nph-space-stack-tight) 0 0;
      color: var(--nph-color-muted-foreground);
      font-size: var(--nph-text-body-md-font-size);
      line-height: var(--nph-text-body-md-line-height);
    }
  `,
})
export class PageHeader {
  readonly heading = input.required<string>();
  readonly description = input('');
}
