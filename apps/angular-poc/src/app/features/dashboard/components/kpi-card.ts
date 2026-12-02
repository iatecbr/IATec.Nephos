import { CurrencyPipe, DecimalPipe, PercentPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { NphBadgeDirective } from '@iatec/nephos-angular/nph-badge';
import { NphCardDirective } from '@iatec/nephos-angular/nph-card';
import { NphProgressDirective } from '@iatec/nephos-angular/nph-progress';
import type { NphBadgeSeverity } from '@iatec/nephos/nph-badge';
import { injectMessages } from '../../../core/messages/messages';
import type { Kpi } from '../dashboard.model';
/** One indicator: its name, its value, how much it changed and how far it is from the goal. */
@Component({
  selector: 'app-kpi-card',
  imports: [NphBadgeDirective, NphCardDirective, NphProgressDirective],
  providers: [CurrencyPipe, DecimalPipe, PercentPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-card [heading]="title()" [headingLevel]="2" [description]="messages.dashboard.comparison" density="compact">
      <nph-badge slot="status" emphasis="light" [severity]="severity()" [text]="changeText()" />
      <p class="value">{{ valueText() }}</p>
      <nph-progress size="sm" [value]="goalPercent()" [label]="messages.dashboard.goalLabel" [valueText]="goalText()" />
    </nph-card>
  `,
  styles: `
    :host {
      display: block;
    }
    .value {
      margin: 0 0 var(--nph-space-stack);
      font-size: var(--nph-text-heading-lg-font-size);
      line-height: var(--nph-text-heading-lg-line-height);
      font-weight: var(--nph-text-heading-lg-font-weight);
    }
  `,
})
export class KpiCard {
  readonly kpi = input.required<Kpi>();
  protected readonly messages = injectMessages();
  private readonly currency = inject(CurrencyPipe);
  private readonly decimal = inject(DecimalPipe);
  private readonly percent = inject(PercentPipe);
  protected readonly title = computed(() => this.messages.dashboard.kpis[this.kpi().id]);
  protected readonly valueText = computed(() => {
    const { format, value } = this.kpi();
    switch (format) {
      case 'currency':
        return this.currency.transform(value, 'BRL', 'symbol', '1.0-0');
      case 'percent':
        return this.percent.transform(value, '1.1-1');
      case 'number':
        return this.decimal.transform(value);
    }
  });
  /** The change with its sign, so the direction is in the text and not only in the color of the badge. */
  protected readonly changeText = computed(() => {
    const { change } = this.kpi();
    const text = this.percent.transform(change, '1.1-1');
    return change > 0 ? `+${text}` : (text ?? '');
  });
  protected readonly severity = computed<NphBadgeSeverity>(() => {
    const { change } = this.kpi();
    return change > 0 ? 'success' : change < 0 ? 'danger' : 'secondary';
  });
  protected readonly goalPercent = computed(() => Math.round(this.kpi().goal * 100));
  protected readonly goalText = computed(() => this.percent.transform(this.kpi().goal, '1.0-0') ?? '');
}
