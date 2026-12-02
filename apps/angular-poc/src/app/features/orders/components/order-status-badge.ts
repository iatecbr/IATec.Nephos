import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NphBadgeDirective } from '@iatec/nephos-angular/nph-badge';
import type { NphBadgeSeverity } from '@iatec/nephos/nph-badge';
import { injectMessages } from '../../../core/messages/messages';
import type { OrderStatus } from '../order.model';

/** The severity of the badge of each state: the shape of the text says it too, so the color is never the only sign. */
export const ORDER_STATUS_SEVERITY: Readonly<Record<OrderStatus, NphBadgeSeverity>> = {
  pending: 'warn',
  paid: 'success',
  shipped: 'info',
  canceled: 'danger',
};

/** The state of an order as a badge, with the word of the dictionary. */
@Component({
  selector: 'app-order-status-badge',
  imports: [NphBadgeDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<nph-badge emphasis="light" [severity]="severity()" [text]="text()" />`,
  styles: `
    :host {
      display: inline-block;
    }
  `,
})
export class OrderStatusBadge {
  readonly status = input.required<OrderStatus>();
  protected readonly messages = injectMessages();
  protected readonly severity = computed(() => ORDER_STATUS_SEVERITY[this.status()]);
  protected readonly text = computed(() => this.messages.orders.statuses[this.status()]);
}
