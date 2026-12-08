import { answerAfter } from '../../core/data/simulated-latency';
import { type OrderFilter, type OrderPage, type OrderQuery, type OrderSort } from './order-filter.model';
import type { Order, OrderDraft, OrderStatus } from './order.model';

/** Where the orders come from. The application answers from memory; a test gives its own answers. */
export interface OrdersSource {
  list(query: OrderQuery): Promise<OrderPage>;
  create(draft: OrderDraft): Promise<Order>;
  update(id: string, draft: OrderDraft): Promise<Order>;
  /** Moves the orders to the trash: they leave the list and nothing is deleted for good. */
  trash(ids: readonly string[]): Promise<void>;
}

/** The last day of the data. A fixed day keeps the data the same on every run. */
const LAST_DAY = Date.UTC(2026, 11, 1);
const DAY = 86_400_000;
const CUSTOMERS = [
  'Ada Lovelace',
  'Grace Hopper',
  'Linus Torvalds',
  'Alan Turing',
  'Margaret Hamilton',
  'Dennis Ritchie',
  'Barbara Liskov',
  'Ken Thompson',
  'Katherine Johnson',
] as const;
const STATUS_CYCLE: readonly OrderStatus[] = ['paid', 'pending', 'shipped', 'paid', 'canceled', 'shipped', 'pending'];
const SEED_COUNT = 27;
const FIRST_NUMBER = 1001;

const isoDay = (time: number): string => new Date(time).toISOString().slice(0, 10);

/** The orders the application starts with, the newest first: fixed values, no random number. */
function seedOrders(): Order[] {
  return Array.from({ length: SEED_COUNT }, (_, index) => {
    const position = SEED_COUNT - 1 - index;
    return {
      id: `order-${FIRST_NUMBER + position}`,
      number: `#${FIRST_NUMBER + position}`,
      customer: CUSTOMERS[position % CUSTOMERS.length] ?? CUSTOMERS[0],
      status: STATUS_CYCLE[position % STATUS_CYCLE.length] ?? 'pending',
      total: 120 + ((position * 37) % 23) * 45,
      createdAt: isoDay(LAST_DAY - (SEED_COUNT - 1 - position) * DAY),
    };
  });
}

function compare(a: Order, b: Order, key: Exclude<OrderSort['key'], ''>): number {
  switch (key) {
    case 'total':
      return a.total - b.total;
    case 'number':
      return a.number.localeCompare(b.number, 'en', { numeric: true });
    default:
      return a[key].localeCompare(b[key], 'pt-BR');
  }
}

function matches(order: Order, filter: OrderFilter): boolean {
  const search = filter.search.trim().toLocaleLowerCase('pt-BR');
  if (search !== '' && !`${order.customer} ${order.number}`.toLocaleLowerCase('pt-BR').includes(search)) {
    return false;
  }
  if (filter.status !== 'all' && order.status !== filter.status) {
    return false;
  }
  return filter.from === '' || order.createdAt >= filter.from;
}

/** The orders of the proof application: a list in memory that answers after `latency` milliseconds. Each call makes a list of its own. */
export function createInMemoryOrders(latency: number): OrdersSource {
  let orders = seedOrders();
  let lastNumber = FIRST_NUMBER + SEED_COUNT - 1;
  return {
    list: (query) =>
      answerAfter(latency, () => {
        const found = orders.filter((order) => matches(order, query.filter));
        const { key, direction } = query.sort;
        if (key !== '' && direction !== '') {
          const sign = direction === 'ascending' ? 1 : -1;
          found.sort((a, b) => sign * compare(a, b, key));
        }
        const start = (query.page - 1) * query.pageSize;
        return { rows: found.slice(start, start + query.pageSize), total: found.length };
      }),
    create: (draft) =>
      answerAfter(latency, () => {
        lastNumber += 1;
        const order: Order = { id: `order-${lastNumber}`, number: `#${lastNumber}`, ...draft };
        orders = [order, ...orders];
        return order;
      }),
    update: (id, draft) =>
      answerAfter(latency, () => {
        const current = orders.find((order) => order.id === id);
        if (!current) {
          throw new Error(`order ${id} does not exist`);
        }
        const updated: Order = { ...current, ...draft };
        orders = orders.map((order) => (order.id === id ? updated : order));
        return updated;
      }),
    trash: (ids) =>
      answerAfter(latency, () => {
        orders = orders.filter((order) => !ids.includes(order.id));
      }),
  };
}

export const ORDERS_PAGE_SIZES: readonly number[] = [10, 20, 50];
