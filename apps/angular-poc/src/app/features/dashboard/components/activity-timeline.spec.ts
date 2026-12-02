/** The activity history: one item per event with its sentence, who and when, in the order it was given, and the empty list. */
import { DatePipe } from '@angular/common';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type { NphTimeline } from '@iatec/nephos/nph-timeline';
import { appConfig } from '../../../app.config';
import { fillMessage } from '../../../core/messages/messages';
import { messagesPtBr } from '../../../core/messages/messages.pt-BR';
import type { Activity } from '../dashboard.model';
import { ActivityTimeline } from './activity-timeline';
const ACTIVITIES: readonly Activity[] = [
  { id: 'a1', kind: 'order-paid', reference: '#1042', actor: 'system', at: '2026-12-01T14:20:00Z' },
  { id: 'a2', kind: 'order-canceled', reference: '#1029', actor: 'ada', at: '2026-11-29T10:30:00Z' },
  { id: 'a3', kind: 'order-shipped', reference: '#1038', actor: 'grace', at: '2026-11-30T18:15:00Z' },
];
async function render(activities: readonly Activity[]): Promise<ComponentFixture<ActivityTimeline>> {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture = TestBed.createComponent(ActivityTimeline);
  fixture.componentRef.setInput('activities', activities);
  await fixture.whenStable();
  return fixture;
}
const timeline = (fixture: ComponentFixture<ActivityTimeline>): NphTimeline => fixture.nativeElement.querySelector('nph-timeline') as NphTimeline;
describe('the activity history', () => {
  it('is a history named by the dictionary', async () => {
    const element = timeline(await render(ACTIVITIES));
    expect(element.type).toBe('history');
    expect(element.label).toBe(messagesPtBr.dashboard.activity.label);
  });
  it('has one item per event, in the order given, with the sentence and who did it', async () => {
    const { items } = timeline(await render(ACTIVITIES));
    const { kinds, actors } = messagesPtBr.dashboard.activity;
    expect(items.map((item) => item.title)).toEqual([
      fillMessage(kinds['order-paid'], { reference: '#1042' }),
      fillMessage(kinds['order-canceled'], { reference: '#1029' }),
      fillMessage(kinds['order-shipped'], { reference: '#1038' }),
    ]);
    expect(items.map((item) => item.who)).toEqual([actors.system, actors.ada, actors.grace]);
  });
  it('writes the time in UTC-3 and keeps the instant as the machine value', async () => {
    const [first] = timeline(await render(ACTIVITIES)).items;
    expect(first?.when).toBe(new DatePipe('pt-BR').transform('2026-12-01T14:20:00Z', 'dd/MM/yyyy HH:mm', '-0300'));
    expect(first?.when).toBe('01/12/2026 11:20');
    expect(first?.datetime).toBe('2026-12-01T14:20:00Z');
  });
  it('gives the circle of each kind a status and, when neutral, an icon', async () => {
    const { items } = timeline(await render(ACTIVITIES));
    expect(items.map((item) => item.status)).toEqual(['completed', 'error', 'neutral']);
    expect(items.map((item) => item.icon)).toEqual([undefined, undefined, 'paper-plane']);
  });
  it('shows the empty state of the list when there is no event', async () => {
    const element = timeline(await render([]));
    expect(element.items).toEqual([]);
    expect(element.emptyHeading).toBe(messagesPtBr.dashboard.activity.emptyHeading);
  });
});
