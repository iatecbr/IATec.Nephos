import type { NphBadgeSeverity } from '@iatec/nephos/nph-badge';
import type { OrderStatus } from './order.model';
/** The severity of the badge of each state: the shape of the text says it too, so the color is never the only sign. */
export const ORDER_STATUS_SEVERITY: Readonly<Record<OrderStatus, NphBadgeSeverity>> = {
  pending: 'warn',
  paid: 'success',
  shipped: 'info',
  canceled: 'danger',
};
