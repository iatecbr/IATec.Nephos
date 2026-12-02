import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { NphTabsDirective } from '@iatec/nephos-angular/nph-tabs';
import type { NphTab } from '@iatec/nephos/nph-tabs';
import { injectMessages } from '../../../core/messages/messages';
import { DASHBOARD_PERIODS, type DashboardPeriod } from '../dashboard.model';
/** The switch of the period of the revenue. It only says which period the person chose: what to load is the page's. */
@Component({
  selector: 'app-period-tabs',
  imports: [NphTabsDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<nph-tabs [tabs]="tabs()" [value]="period()" [label]="messages.dashboard.periods.label" (nphTabChange)="choose($event.detail.value)" />`,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class PeriodTabs {
  readonly period = input.required<DashboardPeriod>();
  readonly periodChange = output<DashboardPeriod>();
  protected readonly messages = injectMessages();
  protected readonly tabs = computed<NphTab[]>(() => DASHBOARD_PERIODS.map((value) => ({ value, text: this.messages.dashboard.periods[value] })));
  protected choose(value: string): void {
    const period = DASHBOARD_PERIODS.find((candidate) => candidate === value);
    if (period) {
      this.periodChange.emit(period);
    }
  }
}
