import { NphBadge } from '@iatec/nephos-react/nph-badge';
import type { NphBadgeSeverity } from '@iatec/nephos/nph-badge';
import { useMessages } from '../../core/messages/use-messages';
import type { OrderStatus } from './order.model';

/** The severity of the badge of each state: the shape of the text says it too, so the color is never the only sign. */
export const ORDER_STATUS_SEVERITY: Readonly<Record<OrderStatus, NphBadgeSeverity>> = {
  pending: 'warn',
  paid: 'success',
  shipped: 'info',
  canceled: 'danger',
};

/** The state of an order as a badge, with the word of the dictionary. */
export function OrderStatusBadge({ status }: { readonly status: OrderStatus }) {
  const messages = useMessages();
  return <NphBadge emphasis="light" severity={ORDER_STATUS_SEVERITY[status]} text={messages.orders.statuses[status]} />;
}
