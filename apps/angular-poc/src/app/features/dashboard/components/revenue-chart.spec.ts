/** The revenue chart: the state it takes from what the page tells it, the data as categories and one series, the highlight and the retry. */
import { CurrencyPipe, DatePipe, PercentPipe } from '@angular/common';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type { NphChart } from '@iatec/nephos/nph-chart';
import { appConfig } from '../../../app.config';
import { messagesPtBr } from '../../../core/messages/messages.pt-BR';
import type { Revenue } from '../dashboard.model';
import { RevenueChart } from './revenue-chart';
const WEEK: Revenue = {
  period: '7d',
  granularity: 'day',
  previousTotal: 1_000,
  points: [
    { date: '2026-11-25', amount: 100 },
    { date: '2026-11-26', amount: 200 },
    { date: '2026-11-27', amount: 300 },
  ],
};
async function render(inputs: { revenue?: Revenue; loading?: boolean; failed?: boolean }): Promise<ComponentFixture<RevenueChart>> {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture = TestBed.createComponent(RevenueChart);
  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  await fixture.whenStable();
  return fixture;
}
const chart = (fixture: ComponentFixture<RevenueChart>): NphChart => fixture.nativeElement.querySelector('nph-chart') as NphChart;
describe('the revenue chart', () => {
  it('draws the data as an area with the days as categories and one named series', async () => {
    const element = chart(await render({ revenue: WEEK }));
    expect(element.state).toBe('default');
    expect(element.type).toBe('area');
    expect(element.categories).toEqual(['25/11', '26/11', '27/11']);
    expect(element.series).toEqual([{ name: messagesPtBr.dashboard.revenue.seriesName, values: [100, 200, 300] }]);
  });
  it('names the months of a yearly period', async () => {
    const revenue: Revenue = { ...WEEK, period: '12m', granularity: 'month', points: [{ date: '2026-01-01', amount: 1 }, { date: '2026-02-01', amount: 2 }] };
    const pipe = new DatePipe('pt-BR');
    expect(chart(await render({ revenue })).categories).toEqual([pipe.transform('2026-01-01', 'MMM'), pipe.transform('2026-02-01', 'MMM')]);
  });
  it('says the total and its change above the plot, with the sense declared here', async () => {
    const { highlight } = chart(await render({ revenue: WEEK }));
    expect(highlight?.value).toBe(new CurrencyPipe('pt-BR').transform(600, 'BRL', 'symbol', '1.0-0'));
    expect(highlight?.change).toBe(new PercentPipe('pt-BR').transform(-0.4, '1.1-1'));
    expect(highlight?.direction).toBe('down');
    expect(highlight?.sense).toBe('negative');
    expect(highlight?.changeLabel).toContain(highlight?.change ?? '');
  });
  it('declares a positive sense and a plus sign when the total grew', async () => {
    const { highlight } = chart(await render({ revenue: { ...WEEK, previousTotal: 300 } }));
    expect(highlight?.direction).toBe('up');
    expect(highlight?.sense).toBe('positive');
    expect(highlight?.change.startsWith('+')).toBe(true);
  });
  it('summarizes the data for a person who does not see the chart', async () => {
    const element = chart(await render({ revenue: WEEK }));
    expect(element.summary).toContain(messagesPtBr.dashboard.periods['7d']);
    expect(element.summary).toContain(new CurrencyPipe('pt-BR').transform(600, 'BRL', 'symbol', '1.0-0') ?? '');
    expect(element.summary).not.toMatch(/\{\w+\}/);
  });
  it('is loading while the page says so, with no highlight', async () => {
    const element = chart(await render({ loading: true }));
    expect(element.state).toBe('loading');
    expect(element.highlight).toBeNull();
  });
  it('is empty when the period has no point', async () => {
    const element = chart(await render({ revenue: { ...WEEK, points: [] } }));
    expect(element.state).toBe('empty');
    expect(element.emptyHeading).toBe(messagesPtBr.dashboard.revenue.emptyHeading);
  });
  it('shows the error with its sentence and wins over loading and data', async () => {
    const element = chart(await render({ revenue: WEEK, loading: true, failed: true }));
    expect(element.state).toBe('error');
    expect(element.errorMessage).toBe(messagesPtBr.dashboard.revenue.errorMessage);
  });
  it('sends up the retry of the chart', async () => {
    const fixture = await render({ failed: true });
    let retries = 0;
    fixture.componentInstance.retry.subscribe(() => retries++);
    chart(fixture).dispatchEvent(new CustomEvent('nph-retry'));
    await fixture.whenStable();
    expect(retries).toBe(1);
  });
});
