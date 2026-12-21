import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NphCardComponent } from '@iatec/nephos-angular/nph-card';
import { NphEmptyAndLoadingStatesComponent } from '@iatec/nephos-angular/nph-empty-and-loading-states';
import { NphNotificationComponent } from '@iatec/nephos-angular/nph-notification';
import { NphPageHeaderComponent } from '@iatec/nephos-angular/nph-page-header';
import { NphSkeletonComponent } from '@iatec/nephos-angular/nph-skeleton';
import { injectMessages } from '../../core/messages/messages';
import { ActivityTimeline } from './components/activity-timeline';
import { KpiCard } from './components/kpi-card';
import { PeriodTabs } from './components/period-tabs';
import { RevenueChart } from './components/revenue-chart';
import { DashboardData } from './dashboard-data';
/** What the page shows: the skeleton while the summary loads, the error, the empty state or the data. */
type DashboardView = 'loading' | 'error' | 'empty' | 'ready';
/**
 * The dashboard: the indicators, the revenue with the switch of period and the recent activity. The chart is a deferred block, so its code
 * is a chunk of its own that loads when the block comes into view.
 */
@Component({
  selector: 'app-dashboard',
  imports: [
    ActivityTimeline,
    KpiCard,
    NphCardComponent,
    NphEmptyAndLoadingStatesComponent,
    NphNotificationComponent,
    NphPageHeaderComponent,
    NphSkeletonComponent,
    PeriodTabs,
    RevenueChart,
  ],
  providers: [DashboardData],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-page-header>
      {{ messages.navigation.dashboard }}
      <span slot="subtitle">{{ messages.pages.dashboardDescription }}</span>
    </nph-page-header>
    @switch (view()) {
      @case ('loading') {
        <section class="skeleton" aria-busy="true" [attr.aria-label]="messages.dashboard.loading">
          <div class="kpis">
            @for (placeholder of placeholders; track placeholder) {
              <nph-skeleton shape="block" class="kpi-skeleton" />
            }
          </div>
          <div class="panels">
            <nph-skeleton shape="block" class="panel-skeleton" />
            <nph-skeleton shape="block" class="panel-skeleton" />
          </div>
        </section>
      }
      @case ('error') {
        <nph-empty-and-loading-states
          state="error"
          [errorText]="errorText"
          [retryLabel]="messages.states.retry"
          (nph-action)="data.summary.reload()"
        />
      }
      @case ('empty') {
        <nph-empty-and-loading-states state="empty" [heading]="messages.dashboard.emptyHeading" [description]="messages.dashboard.emptyDescription" />
      }
      @case ('ready') {
        <div class="kpis">
          @for (kpi of kpis(); track kpi.id) {
            <app-kpi-card [kpi]="kpi" />
          }
        </div>
        <div class="panels">
          <nph-card [heading]="messages.dashboard.revenue.heading" [headingLevel]="2" [description]="messages.dashboard.revenue.description">
            <app-period-tabs slot="action" [period]="data.period()" (periodChange)="data.period.set($event)" />
            @if (revenueFailed()) {
              <nph-notification
                class="failure"
                severity="error"
                hideClose
                [heading]="messages.dashboard.revenue.failedHeading"
                [description]="messages.dashboard.revenue.failedDescription"
              />
            }
            @defer (on viewport; prefetch on idle) {
              <app-revenue-chart
                [revenue]="revenue()"
                [loading]="data.revenue.isLoading()"
                [failed]="revenueFailed()"
                (retry)="data.revenue.reload()"
              />
            } @placeholder {
              <nph-skeleton shape="block" class="chart-skeleton" />
            }
          </nph-card>
          <nph-card [heading]="messages.dashboard.activity.heading" [headingLevel]="2" [description]="messages.dashboard.activity.description">
            <app-activity-timeline [activities]="activities()" />
          </nph-card>
        </div>
      }
    }
  `,
  styles: `
    :host {
      display: block;
    }
    .skeleton {
      display: flex;
      flex-direction: column;
      gap: var(--nph-space-section);
    }
    .kpis {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
      gap: var(--nph-space-stack);
      margin-block-end: var(--nph-space-section);
    }
    .skeleton .kpis {
      margin-block-end: 0;
    }
    .panels {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
      gap: var(--nph-space-stack);
    }
    .kpi-skeleton {
      block-size: var(--nph-chart-sparkline-height);
    }
    .panel-skeleton,
    .chart-skeleton {
      block-size: var(--nph-chart-plot-height);
    }
    .failure {
      display: block;
      margin-block-end: var(--nph-space-stack);
    }
  `,
})
export class Dashboard {
  protected readonly messages = injectMessages();
  protected readonly data = inject(DashboardData, { self: true });
  protected readonly placeholders = [0, 1, 2, 3];
  protected readonly errorText = `${this.messages.states.errorHeading}. ${this.messages.states.errorDescription}`;
  protected readonly view = computed<DashboardView>(() => {
    const { summary } = this.data;
    if (summary.isLoading()) {
      return 'loading';
    }
    if (summary.error()) {
      return 'error';
    }
    const value = summary.hasValue() ? summary.value() : undefined;
    return !value || (value.kpis.length === 0 && value.activities.length === 0) ? 'empty' : 'ready';
  });
  protected readonly kpis = computed(() => (this.data.summary.hasValue() ? this.data.summary.value().kpis : []));
  protected readonly activities = computed(() => (this.data.summary.hasValue() ? this.data.summary.value().activities : []));
  protected readonly revenue = computed(() => (this.data.revenue.hasValue() ? this.data.revenue.value() : undefined));
  protected readonly revenueFailed = computed(() => this.data.revenue.error() !== undefined);
}
