/** The period switch: one tab per period with the words of the dictionary, the current one active, and the choice sent up. */
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type { NphTabs } from '@iatec/nephos/nph-tabs';
import { appConfig } from '../../../app.config';
import { messagesPtBr } from '../../../core/messages/messages.pt-BR';
import { DASHBOARD_PERIODS, type DashboardPeriod } from '../dashboard.model';
import { PeriodTabs } from './period-tabs';
async function render(period: DashboardPeriod): Promise<ComponentFixture<PeriodTabs>> {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture = TestBed.createComponent(PeriodTabs);
  fixture.componentRef.setInput('period', period);
  await fixture.whenStable();
  return fixture;
}
const tabs = (fixture: ComponentFixture<PeriodTabs>): NphTabs => fixture.nativeElement.querySelector('nph-tabs') as NphTabs;
describe('the period switch', () => {
  it('names the list and has a tab for each period, in order', async () => {
    const fixture = await render('30d');
    expect(tabs(fixture).label).toBe(messagesPtBr.dashboard.periods.label);
    expect(tabs(fixture).tabs.map((tab) => tab.value)).toEqual([...DASHBOARD_PERIODS]);
    expect(tabs(fixture).tabs.map((tab) => tab.text)).toEqual(DASHBOARD_PERIODS.map((period) => messagesPtBr.dashboard.periods[period]));
  });
  it('marks the period it was given as the active tab', async () => {
    const fixture = await render('12m');
    await tabs(fixture).updateComplete;
    expect(tabs(fixture).value).toBe('12m');
    const selected = tabs(fixture).shadowRoot?.querySelector('[role="tab"][aria-selected="true"]');
    expect(selected?.textContent).toContain(messagesPtBr.dashboard.periods['12m']);
  });
  it('sends up the period of the tab the person activates', async () => {
    const fixture = await render('30d');
    const chosen: DashboardPeriod[] = [];
    fixture.componentInstance.periodChange.subscribe((period) => chosen.push(period));
    await tabs(fixture).updateComplete;
    const button = tabs(fixture).shadowRoot?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[0];
    button?.click();
    await fixture.whenStable();
    expect(chosen).toEqual(['7d']);
  });
  it('ignores a value that is not a period', async () => {
    const fixture = await render('30d');
    const chosen: DashboardPeriod[] = [];
    fixture.componentInstance.periodChange.subscribe((period) => chosen.push(period));
    tabs(fixture).dispatchEvent(new CustomEvent('nph-tab-change', { detail: { value: 'forever' } }));
    await fixture.whenStable();
    expect(chosen).toEqual([]);
  });
});
