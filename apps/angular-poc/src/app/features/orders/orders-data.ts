import { computed, inject, Injectable, InjectionToken, linkedSignal, resource, signal } from '@angular/core';
import { answerAfter, SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { EMPTY_ORDER_FILTER, NO_ORDER_SORT, type OrderFilter, type OrderPage, type OrderQuery, type OrderSort } from './order-filter.model';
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

export const ORDERS_SOURCE = new InjectionToken<OrdersSource>('ORDERS_SOURCE', {
  providedIn: 'root',
  factory: () => createInMemoryOrders(inject(SIMULATED_LATENCY)),
});

export const ORDERS_PAGE_SIZES: readonly number[] = [10, 20, 50];

/**
 * What the orders page reads and writes: the filters, the sort, the page and the selection are signals, and the list is a `resource()` of
 * them, so the page asks it for the loading, the error and the value. A change of filter goes back to the first page.
 */
@Injectable()
export class OrdersData {
  private readonly source = inject(ORDERS_SOURCE);
  readonly filter = signal<OrderFilter>(EMPTY_ORDER_FILTER);
  readonly sort = signal<OrderSort>(NO_ORDER_SORT);
  readonly page = signal(1);
  readonly pageSize = signal(ORDERS_PAGE_SIZES[0] ?? 10);
  /** The keys of the selected rows, the ones of other pages too. */
  readonly selected = signal<readonly string[]>([]);
  /** Changes when the list is written to, so the list is read again. */
  private readonly version = signal(0);

  readonly list = resource({
    params: () => ({ filter: this.filter(), sort: this.sort(), page: this.page(), pageSize: this.pageSize(), version: this.version() }),
    loader: ({ params }) => this.source.list(params),
  });

  /** The last page that arrived: it stays on screen while the next one loads, so the table does not blink. */
  readonly current = linkedSignal<OrderPage | undefined, OrderPage | undefined>({
    source: () => (this.list.hasValue() ? this.list.value() : undefined),
    computation: (next, previous) => next ?? previous?.value,
  });

  /** The list has not answered once yet. */
  readonly starting = computed(() => this.current() === undefined && this.list.isLoading());
  /** A page is on its way. */
  readonly refreshing = computed(() => this.list.isLoading());

  setFilter(filter: OrderFilter): void {
    this.filter.set(filter);
    this.page.set(1);
  }

  setSort(sort: OrderSort): void {
    this.sort.set(sort);
    this.page.set(1);
  }

  setPageSize(pageSize: number): void {
    this.pageSize.set(pageSize);
    this.page.set(1);
  }

  /** Creates the order, or edits the one with `id`; the list is read again. It rejects when the data does. */
  async save(draft: OrderDraft, id?: string): Promise<Order> {
    const order = id === undefined ? await this.source.create(draft) : await this.source.update(id, draft);
    this.refresh();
    return order;
  }

  /** Moves the orders to the trash and clears the selection. It rejects when the data does, and then nothing changes. */
  async trash(ids: readonly string[]): Promise<void> {
    await this.source.trash(ids);
    const total = this.current()?.total ?? 0;
    const lastPage = Math.max(1, Math.ceil((total - ids.length) / this.pageSize()));
    this.page.update((page) => Math.min(page, lastPage));
    this.selected.set([]);
    this.refresh();
  }

  /** Reads the list again, with the same filters. */
  refresh(): void {
    this.version.update((value) => value + 1);
  }
}
