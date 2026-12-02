import type { Order, OrderStatus } from './order.model';

/** What the filters hold. No `null`: an empty text and `all` say "no filter". */
export interface OrderFilter {
  /** Part of the customer or of the number. */
  readonly search: string;
  readonly status: OrderStatus | 'all';
  /** The first day to show, `YYYY-MM-DD`; empty shows every day. */
  readonly from: string;
}

export const EMPTY_ORDER_FILTER: OrderFilter = { search: '', status: 'all', from: '' };

export function hasActiveFilter(filter: OrderFilter): boolean {
  return filter.search.trim() !== '' || filter.status !== 'all' || filter.from !== '';
}

/** The columns that sort. */
export type OrderSortKey = 'number' | 'customer' | 'status' | 'total' | 'createdAt';
export const ORDER_SORT_KEYS: readonly OrderSortKey[] = ['number', 'customer', 'status', 'total', 'createdAt'];

export function isOrderSortKey(value: string): value is OrderSortKey {
  return (ORDER_SORT_KEYS as readonly string[]).includes(value);
}

export type OrderSortDirection = 'ascending' | 'descending';

/** The sort the table shows; both empty means the order the data came in. */
export interface OrderSort {
  readonly key: OrderSortKey | '';
  readonly direction: OrderSortDirection | '';
}

export const NO_ORDER_SORT: OrderSort = { key: '', direction: '' };

/** One request for a page of the list: the filters, the sort and the page. */
export interface OrderQuery {
  readonly filter: OrderFilter;
  readonly sort: OrderSort;
  readonly page: number;
  readonly pageSize: number;
}

/** One page of the list: its rows, and how many orders match the filters in all. */
export interface OrderPage {
  readonly rows: readonly Order[];
  readonly total: number;
}
