/**
 * The dashboard page with no latency: the four states (loading, empty, error, success), the retry, the change of period and the chart that
 * waits for its block. The data comes from a source the test gives, so each state is a source that answers that way. The deferred block is
 * rendered by hand, since no viewport observer fires in a test.
 */
import { DeferBlockBehavior, DeferBlockState, TestBed, type ComponentFixture } from '@angular/core/testing';
import type { NphChart } from '@iatec/nephos/nph-chart';
import type { NphNotification } from '@iatec/nephos/nph-notification';
import type { NphTabs } from '@iatec/nephos/nph-tabs';
import { appConfig } from '../../app.config';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { messagesPtBr } from '../../core/messages/messages.pt-BR';
import { routes } from '../../app.routes';
import { createInMemorySource, DASHBOARD_SOURCE, type DashboardSource } from './dashboard-data';
import { Dashboard } from './dashboard';
import type { DashboardSummary } from './dashboard.model';
const memory = createInMemorySource(0);
const EMPTY_SUMMARY: DashboardSummary = { kpis: [], activities: [] };
function create(source: Partial<DashboardSource> = {}): ComponentFixture<Dashboard> {
  TestBed.configureTestingModule({
    deferBlockBehavior: DeferBlockBehavior.Manual,
    providers: [...appConfig.providers, { provide: SIMULATED_LATENCY, useValue: 0 }, { provide: DASHBOARD_SOURCE, useValue: { ...memory, ...source } }],
  });
  return TestBed.createComponent(Dashboard);
}
async function start(source: Partial<DashboardSource> = {}): Promise<ComponentFixture<Dashboard>> {
  const fixture = create(source);
  await fixture.whenStable();
  return fixture;
}
/** The page as the first render leaves it, before any answer arrives. */
function first(fixture: ComponentFixture<Dashboard>): ComponentFixture<Dashboard> {
  fixture.detectChanges();
  return fixture;
}
/** Renders the block of the chart, as the browser does when it comes into view. */
async function showChart(fixture: ComponentFixture<Dashboard>): Promise<void> {
  const [block] = await fixture.getDeferBlocks();
  await block?.render(DeferBlockState.Complete);
  await fixture.whenStable();
}
const root = (fixture: ComponentFixture<Dashboard>): HTMLElement => fixture.nativeElement as HTMLElement;
const chart = (fixture: ComponentFixture<Dashboard>): NphChart => root(fixture).querySelector('nph-chart') as NphChart;
const tabs = (fixture: ComponentFixture<Dashboard>): NphTabs => root(fixture).querySelector('nph-tabs') as NphTabs;
/** Activates a period tab. It does not wait: the test looks at the chart while it loads, then waits. */
function choose(fixture: ComponentFixture<Dashboard>, period: string): void {
  tabs(fixture).dispatchEvent(new CustomEvent('nph-tab-change', { detail: { value: period } }));
  fixture.detectChanges();
}
describe('the dashboard page', () => {
  describe('loading', () => {
    it('shows the skeleton, named and busy, until the summary arrives', async () => {
      const fixture = first(create());
      const area = root(fixture).querySelector('section[aria-busy="true"]');
      expect(area?.getAttribute('aria-label')).toBe(messagesPtBr.dashboard.loading);
      expect(root(fixture).querySelectorAll('nph-skeleton').length).toBeGreaterThan(0);
      expect(root(fixture).querySelector('app-kpi-card')).toBeNull();
      await fixture.whenStable();
      expect(root(fixture).querySelector('[aria-busy="true"]')).toBeNull();
      expect(root(fixture).querySelectorAll('app-kpi-card').length).toBe(4);
    });
  });
  describe('empty', () => {
    it('shows the empty state and nothing of the data when there is neither indicator nor activity', async () => {
      const fixture = await start({ summary: () => Promise.resolve(EMPTY_SUMMARY) });
      const empty = root(fixture).querySelector('nph-empty-and-loading-states') as unknown as { state: string; heading: string; description: string };
      expect([empty.state, empty.heading, empty.description]).toEqual(['empty', messagesPtBr.dashboard.emptyHeading, messagesPtBr.dashboard.emptyDescription]);
      expect(root(fixture).querySelector('app-kpi-card')).toBeNull();
      expect(root(fixture).querySelector('nph-skeleton')).toBeNull();
    });
  });
  describe('error', () => {
    it('shows the error with a retry that asks again and shows the data when it works', async () => {
      let attempts = 0;
      const fixture = await start({
        summary: () => (++attempts === 1 ? Promise.reject(new Error('offline')) : memory.summary()),
      });
      const failure = root(fixture).querySelector('nph-empty-and-loading-states') as unknown as { state: string; errorText: string; retryLabel: string };
      expect([failure.state, failure.errorText, failure.retryLabel]).toEqual([
        'error',
        `${messagesPtBr.states.errorHeading}. ${messagesPtBr.states.errorDescription}`,
        messagesPtBr.states.retry,
      ]);
      expect(root(fixture).querySelector('app-kpi-card')).toBeNull();
      root(fixture).querySelector('nph-empty-and-loading-states')?.dispatchEvent(new CustomEvent('nph-action', { detail: {}, bubbles: true }));
      await fixture.whenStable();
      expect(attempts).toBe(2);
      expect(root(fixture).querySelector('nph-empty-and-loading-states')).toBeNull();
      expect(root(fixture).querySelectorAll('app-kpi-card').length).toBe(4);
    });
  });
  describe('success', () => {
    it('shows the four indicators, the revenue card and the activity history', async () => {
      const fixture = await start();
      expect(root(fixture).querySelector('nph-page-header')?.firstChild?.textContent?.trim()).toBe(messagesPtBr.navigation.dashboard);
      expect(root(fixture).querySelectorAll('app-kpi-card').length).toBe(4);
      expect(root(fixture).querySelector('app-activity-timeline nph-timeline')).not.toBeNull();
      expect(root(fixture).querySelector('app-period-tabs nph-tabs')).not.toBeNull();
      expect(root(fixture).querySelector('nph-empty-and-loading-states')).toBeNull();
    });
    it('keeps the chart out until its block is reached, then draws the default period', async () => {
      const fixture = await start();
      expect(root(fixture).querySelector('app-revenue-chart')).toBeNull();
      expect(root(fixture).querySelector('nph-skeleton.chart-skeleton')).not.toBeNull();
      await showChart(fixture);
      expect(root(fixture).querySelector('nph-skeleton.chart-skeleton')).toBeNull();
      expect(chart(fixture).state).toBe('default');
      expect(chart(fixture).categories.length).toBe(30);
      expect(tabs(fixture).value).toBe('30d');
    });
  });
  describe('the change of period', () => {
    it('loads the revenue of the new period, with the chart loading in between', async () => {
      const asked: string[] = [];
      const fixture = await start({
        revenue: (period) => {
          asked.push(period);
          return memory.revenue(period);
        },
      });
      await showChart(fixture);
      choose(fixture, '7d');
      expect(tabs(fixture).value).toBe('7d');
      expect(chart(fixture).state).toBe('loading');
      await fixture.whenStable();
      expect(asked).toEqual(['30d', '7d']);
      expect(chart(fixture).state).toBe('default');
      expect(chart(fixture).categories.length).toBe(7);
    });
    it('shows the empty state of the chart for a period with no revenue', async () => {
      const fixture = await start({ revenue: async (period) => ({ ...(await memory.revenue(period)), points: [] }) });
      await showChart(fixture);
      expect(chart(fixture).state).toBe('empty');
    });
  });
  describe('a revenue that fails', () => {
    it('keeps the page, shows an inline notification and the retry of the chart, and recovers', async () => {
      let attempts = 0;
      const fixture = await start({ revenue: (period) => (++attempts === 1 ? Promise.reject(new Error('offline')) : memory.revenue(period)) });
      await showChart(fixture);
      const notification = root(fixture).querySelector('nph-notification') as NphNotification;
      expect(notification.severity).toBe('error');
      expect(notification.heading).toBe(messagesPtBr.dashboard.revenue.failedHeading);
      expect(chart(fixture).state).toBe('error');
      expect(root(fixture).querySelectorAll('app-kpi-card').length).toBe(4);
      chart(fixture).dispatchEvent(new CustomEvent('nph-retry'));
      await fixture.whenStable();
      expect(attempts).toBe(2);
      expect(root(fixture).querySelector('nph-notification')).toBeNull();
      expect(chart(fixture).state).toBe('default');
    });
  });
  describe('the route', () => {
    it('loads the page on demand', () => {
      const route = routes.find((candidate) => candidate.path === 'dashboard');
      expect(route?.loadChildren).toBeTypeOf('function');
      expect(route?.component).toBeUndefined();
    });
  });
});
