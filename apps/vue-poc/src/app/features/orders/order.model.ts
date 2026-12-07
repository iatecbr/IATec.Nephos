/** The states of an order. The value names the state; the words come from the dictionary. */
export const ORDER_STATUSES = ['pending', 'paid', 'shipped', 'canceled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** One order. `total` is in reais and `createdAt` is a day, `YYYY-MM-DD`. */
export interface Order {
  readonly id: string;
  /** What the person reads, such as `#1042`. */
  readonly number: string;
  readonly customer: string;
  readonly status: OrderStatus;
  readonly total: number;
  readonly createdAt: string;
}

/** What the person fills in to create or edit an order; the number and the id are the data's. */
export interface OrderDraft {
  readonly customer: string;
  readonly status: OrderStatus;
  readonly total: number;
  readonly createdAt: string;
}

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}
