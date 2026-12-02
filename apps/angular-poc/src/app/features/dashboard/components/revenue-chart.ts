import { CurrencyPipe, DatePipe, PercentPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { NphChartDirective } from '@iatec/nephos-angular/nph-chart';
import type { NphChartHighlight, NphChartSeries, NphChartState } from '@iatec/nephos/nph-chart';
import { fillMessage, injectMessages } from '../../../core/messages/messages';
import type { Revenue } from '../dashboard.model';
/**
 * The revenue of the chosen period as an area chart with the total and its change above it. The page decides whether the data is loading
 * or failed; this component turns that and the data into the state of the chart, and passes the retry of the chart up.
 */
@Component({
  selector: 'app-revenue-chart',
  imports: [NphChartDirective],
  providers: [CurrencyPipe, DatePipe, PercentPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-chart
      type="area"
      locale="pt-BR"
      [state]="state()"
      [categories]="categories()"
      [series]="series()"
      [highlight]="highlight()"
      [summary]="summary()"
      [typeLabel]="labels.typeLabel"
      [totalLabel]="labels.totalLabel"
      [noDataLabel]="labels.noDataLabel"
      [noValueLabel]="labels.noValueLabel"
      [categoryLabel]="labels.categoryLabel"
      [valueLabel]="labels.valueLabel"
      [differenceLabel]="labels.differenceLabel"
      [viewTableLabel]="labels.viewTableLabel"
      [viewChartLabel]="labels.viewChartLabel"
      [retryLabel]="labels.retryLabel"
      [errorMessage]="labels.errorMessage"
      [loadingLabel]="labels.loadingLabel"
      [emptyHeading]="labels.emptyHeading"
      [emptyDescription]="labels.emptyDescription"
      (nphRetry)="retry.emit()"
    />
  `,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class RevenueChart {
  readonly revenue = input<Revenue | undefined>(undefined);
  readonly loading = input(false);
  readonly failed = input(false);
  readonly retry = output<void>();
  protected readonly messages = injectMessages();
  protected readonly labels = this.messages.dashboard.revenue;
  private readonly currency = inject(CurrencyPipe);
  private readonly date = inject(DatePipe);
  private readonly percent = inject(PercentPipe);
  protected readonly state = computed<NphChartState>(() => {
    if (this.failed()) {
      return 'error';
    }
    if (this.loading()) {
      return 'loading';
    }
    return (this.revenue()?.points.length ?? 0) === 0 ? 'empty' : 'default';
  });
  protected readonly categories = computed(() => {
    const revenue = this.revenue();
    const pattern = revenue?.granularity === 'month' ? 'MMM' : 'dd/MM';
    return (revenue?.points ?? []).map((point) => this.date.transform(point.date, pattern) ?? point.date);
  });
  protected readonly series = computed<NphChartSeries[]>(() => [
    { name: this.labels.seriesName, values: (this.revenue()?.points ?? []).map((point) => point.amount) },
  ]);
  private readonly total = computed(() => (this.revenue()?.points ?? []).reduce((sum, point) => sum + point.amount, 0));
  /** The change of the total against the period before, as a fraction. */
  private readonly change = computed(() => {
    const previous = this.revenue()?.previousTotal ?? 0;
    return previous === 0 ? 0 : this.total() / previous - 1;
  });
  private readonly changeText = computed(() => {
    const text = this.percent.transform(this.change(), '1.1-1') ?? '';
    return this.change() > 0 ? `+${text}` : text;
  });
  private readonly totalText = computed(() => this.currency.transform(this.total(), 'BRL', 'symbol', '1.0-0') ?? '');
  protected readonly highlight = computed<NphChartHighlight | null>(() => {
    if (this.state() !== 'default') {
      return null;
    }
    const change = this.change();
    return {
      value: this.totalText(),
      change: this.changeText(),
      changeLabel: fillMessage(this.labels.changeSentence, { change: this.changeText() }),
      direction: change > 0 ? 'up' : change < 0 ? 'down' : 'steady',
      sense: change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral',
      comparison: this.labels.comparison,
    };
  });
  protected readonly summary = computed(() => {
    const revenue = this.revenue();
    return fillMessage(this.labels.summary, {
      period: revenue ? this.messages.dashboard.periods[revenue.period] : '',
      total: this.totalText(),
      change: this.changeText(),
    });
  });
}
