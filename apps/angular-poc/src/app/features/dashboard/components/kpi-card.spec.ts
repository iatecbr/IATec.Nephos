/** The indicator card: the name and the value from the dictionary and the pipes, the badge with the sign and the severity, and the goal. */
import { CurrencyPipe, DecimalPipe, PercentPipe } from '@angular/common';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type { NphBadge } from '@iatec/nephos/nph-badge';
import type { NphCard } from '@iatec/nephos/nph-card';
import type { NphProgress } from '@iatec/nephos/nph-progress';
import { appConfig } from '../../../app.config';
import { messagesPtBr } from '../../../core/messages/messages.pt-BR';
import type { Kpi } from '../dashboard.model';
import { KpiCard } from './kpi-card';
const REVENUE: Kpi = { id: 'revenue', format: 'currency', value: 184_320, change: 0.124, goal: 0.72 };
async function render(kpi: Kpi): Promise<ComponentFixture<KpiCard>> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture = TestBed.createComponent(KpiCard);
  fixture.componentRef.setInput('kpi', kpi);
  await fixture.whenStable();
  return fixture;
}
const part = <T extends Element>(fixture: ComponentFixture<KpiCard>, selector: string): T => fixture.nativeElement.querySelector(selector) as T;
describe('the indicator card', () => {
  it('names the card after the indicator, as a level 2 heading', async () => {
    const fixture = await render(REVENUE);
    const card = part<NphCard>(fixture, 'nph-card');
    expect(card.heading).toBe(messagesPtBr.dashboard.kpis.revenue);
    expect(card.headingLevel).toBe(2);
    expect(card.description).toBe(messagesPtBr.dashboard.comparison);
  });
  it('writes the value in the format of the indicator', async () => {
    const currency = await render(REVENUE);
    expect(part(currency, '.value').textContent).toBe(new CurrencyPipe('pt-BR').transform(184_320, 'BRL', 'symbol', '1.0-0'));
    const count = await render({ id: 'orders', format: 'number', value: 1_284, change: 0.057, goal: 0.86 });
    expect(part(count, '.value').textContent).toBe(new DecimalPipe('pt-BR').transform(1_284));
    const share = await render({ id: 'conversion', format: 'percent', value: 0.032, change: -0.018, goal: 0.4 });
    expect(part(share, '.value').textContent).toBe(new PercentPipe('pt-BR').transform(0.032, '1.1-1'));
  });
  it('shows a rise as a success badge with a plus sign', async () => {
    const badge = part<NphBadge>(await render(REVENUE), 'nph-badge');
    expect(badge.severity).toBe('success');
    expect(badge.text).toBe(`+${new PercentPipe('pt-BR').transform(0.124, '1.1-1')}`);
  });
  it('shows a fall as a danger badge with the minus sign of the number', async () => {
    const badge = part<NphBadge>(await render({ ...REVENUE, change: -0.018 }), 'nph-badge');
    expect(badge.severity).toBe('danger');
    expect(badge.text).toBe(new PercentPipe('pt-BR').transform(-0.018, '1.1-1'));
    expect(badge.text.startsWith('-')).toBe(true);
  });
  it('shows no change as a secondary badge with no sign', async () => {
    const badge = part<NphBadge>(await render({ ...REVENUE, change: 0 }), 'nph-badge');
    expect(badge.severity).toBe('secondary');
    expect(badge.text).toBe(new PercentPipe('pt-BR').transform(0, '1.1-1'));
  });
  it('draws the progress to the goal with its label and its text', async () => {
    const progress = part<NphProgress>(await render(REVENUE), 'nph-progress');
    expect(progress.value).toBe(72);
    expect(progress.label).toBe(messagesPtBr.dashboard.goalLabel);
    expect(progress.valueText).toBe(new PercentPipe('pt-BR').transform(0.72, '1.0-0'));
  });
});
