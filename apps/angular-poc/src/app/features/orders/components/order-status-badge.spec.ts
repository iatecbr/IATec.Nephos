/** The badge of the state of an order: the word of the dictionary and the severity of each state. */
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type { NphBadge } from '@iatec/nephos/nph-badge';
import { appConfig } from '../../../app.config';
import { messagesPtBr } from '../../../core/messages/messages.pt-BR';
import { ORDER_STATUSES, type OrderStatus } from '../order.model';
import { ORDER_STATUS_SEVERITY, OrderStatusBadge } from './order-status-badge';

async function render(status: OrderStatus): Promise<ComponentFixture<OrderStatusBadge>> {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture = TestBed.createComponent(OrderStatusBadge);
  fixture.componentRef.setInput('status', status);
  await fixture.whenStable();
  return fixture;
}

describe('the badge of the state of an order', () => {
  it.each(ORDER_STATUSES)('writes the word and the severity of the state %s', async (status) => {
    const fixture = await render(status);
    const badge = fixture.nativeElement.querySelector('nph-badge') as NphBadge;
    expect(badge.text).toBe(messagesPtBr.orders.statuses[status]);
    expect(badge.severity).toBe(ORDER_STATUS_SEVERITY[status]);
    expect(badge.emphasis).toBe('light');
  });

  it('gives each state a severity of its own, so the states do not look alike', () => {
    expect(new Set(Object.values(ORDER_STATUS_SEVERITY)).size).toBe(ORDER_STATUSES.length);
  });

  it('follows the state when it changes', async () => {
    const fixture = await render('pending');
    fixture.componentRef.setInput('status', 'paid');
    await fixture.whenStable();
    expect((fixture.nativeElement.querySelector('nph-badge') as NphBadge).text).toBe(messagesPtBr.orders.statuses.paid);
  });
});
