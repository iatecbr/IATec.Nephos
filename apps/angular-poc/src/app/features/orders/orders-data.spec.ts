/** The data of the orders: the list in memory (filter, sort, page, create, edit, trash) and the page state built on it, with no latency. */
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { EMPTY_ORDER_FILTER, type OrderQuery } from './order-filter.model';
import { createInMemoryOrders, ORDERS_SOURCE, OrdersData } from './orders-data';
import type { OrderDraft } from './order.model';

const query = (overrides: Partial<OrderQuery> = {}): OrderQuery => ({
  filter: EMPTY_ORDER_FILTER,
  sort: { key: '', direction: '' },
  page: 1,
  pageSize: 10,
  ...overrides,
});

const DRAFT: OrderDraft = { customer: 'New Customer', status: 'paid', total: 50, createdAt: '2026-12-02' };

describe('the orders in memory', () => {
  it('starts with 27 orders, the newest first, and cuts the list to the page', async () => {
    const source = createInMemoryOrders(0);
    const first = await source.list(query());
    expect(first.total).toBe(27);
    expect(first.rows.map((order) => order.number)).toEqual(['#1027', '#1026', '#1025', '#1024', '#1023', '#1022', '#1021', '#1020', '#1019', '#1018']);
    const last = await source.list(query({ page: 3 }));
    expect(last.rows.length).toBe(7);
    expect((await source.list(query({ page: 4 }))).rows).toEqual([]);
  });

  it('answers the same on every run', async () => {
    expect(await createInMemoryOrders(0).list(query())).toEqual(await createInMemoryOrders(0).list(query()));
  });

  it('filters by part of the customer or of the number, ignoring case and spaces at the ends', async () => {
    const source = createInMemoryOrders(0);
    const byName = await source.list(query({ filter: { ...EMPTY_ORDER_FILTER, search: '  ADA ' } }));
    expect(byName.total).toBe(3);
    expect(byName.rows.every((order) => order.customer === 'Ada Lovelace')).toBe(true);
    const byNumber = await source.list(query({ filter: { ...EMPTY_ORDER_FILTER, search: '#1027' } }));
    expect(byNumber.rows.map((order) => order.number)).toEqual(['#1027']);
  });

  it('filters by state and by the first day, and both together', async () => {
    const source = createInMemoryOrders(0);
    const canceled = await source.list(query({ filter: { ...EMPTY_ORDER_FILTER, status: 'canceled' } }));
    expect(canceled.rows.every((order) => order.status === 'canceled')).toBe(true);
    const recent = await source.list(query({ filter: { ...EMPTY_ORDER_FILTER, from: '2026-11-30' } }));
    expect(recent.rows.map((order) => order.createdAt)).toEqual(['2026-12-01', '2026-11-30']);
    const both = await source.list(query({ filter: { search: '', status: 'canceled', from: '2026-11-30' } }));
    expect(both.rows.every((order) => order.status === 'canceled' && order.createdAt >= '2026-11-30')).toBe(true);
  });

  it('sorts numbers as numbers, text in the language and dates as dates, in both directions', async () => {
    const source = createInMemoryOrders(0);
    const all = { pageSize: 50 };
    const byTotal = (await source.list(query({ ...all, sort: { key: 'total', direction: 'ascending' } }))).rows.map((order) => order.total);
    expect(byTotal).toEqual([...byTotal].sort((a, b) => a - b));
    const byNumber = (await source.list(query({ ...all, sort: { key: 'number', direction: 'ascending' } }))).rows.map((order) => order.number);
    expect(byNumber[0]).toBe('#1001');
    const byDate = (await source.list(query({ ...all, sort: { key: 'createdAt', direction: 'descending' } }))).rows.map((order) => order.createdAt);
    expect(byDate).toEqual([...byDate].sort().reverse());
    const byCustomer = (await source.list(query({ ...all, sort: { key: 'customer', direction: 'ascending' } }))).rows.map((order) => order.customer);
    expect(byCustomer[0]).toBe('Ada Lovelace');
  });

  it('creates an order with the next number, at the top of the list', async () => {
    const source = createInMemoryOrders(0);
    const created = await source.create(DRAFT);
    expect(created).toMatchObject({ ...DRAFT, number: '#1028' });
    const page = await source.list(query());
    expect(page.total).toBe(28);
    expect(page.rows[0]).toEqual(created);
  });

  it('edits an order and keeps its number, and rejects an order that does not exist', async () => {
    const source = createInMemoryOrders(0);
    const [first] = (await source.list(query())).rows;
    const updated = await source.update(first?.id ?? '', { ...DRAFT, customer: 'Another Person' });
    expect(updated).toMatchObject({ id: first?.id, number: first?.number, customer: 'Another Person' });
    expect((await source.list(query())).rows[0]).toEqual(updated);
    await expect(source.update('order-0', DRAFT)).rejects.toThrow('order-0');
  });

  it('moves orders to the trash, so they leave the list', async () => {
    const source = createInMemoryOrders(0);
    await source.trash(['order-1027', 'order-1026']);
    const page = await source.list(query());
    expect(page.total).toBe(25);
    expect(page.rows[0]?.number).toBe('#1025');
  });

  it('makes a list of its own on each call', async () => {
    const one = createInMemoryOrders(0);
    await one.trash(['order-1027']);
    expect((await createInMemoryOrders(0).list(query())).total).toBe(27);
  });
});

function createData(source = createInMemoryOrders(0)): OrdersData {
  TestBed.configureTestingModule({
    providers: [OrdersData, { provide: SIMULATED_LATENCY, useValue: 0 }, { provide: ORDERS_SOURCE, useValue: source }],
  });
  return TestBed.inject(OrdersData);
}

/** Lets the resource of the list read and answer. */
const settled = (): Promise<void> => TestBed.inject(ApplicationRef).whenStable();

describe('the state of the orders page', () => {
  it('reads the first page, and says it is starting until it arrives', async () => {
    const data = createData();
    TestBed.tick();
    expect(data.starting()).toBe(true);
    expect(data.current()).toBeUndefined();
    await settled();
    expect(data.starting()).toBe(false);
    expect(data.current()?.total).toBe(27);
    expect(data.current()?.rows.length).toBe(10);
  });

  it('goes back to the first page when the filter, the sort or the page size changes', async () => {
    const data = createData();
    await settled();
    data.page.set(2);
    data.setFilter({ ...EMPTY_ORDER_FILTER, search: 'ada' });
    expect(data.page()).toBe(1);
    data.page.set(2);
    data.setSort({ key: 'total', direction: 'ascending' });
    expect(data.page()).toBe(1);
    data.page.set(2);
    data.setPageSize(20);
    expect(data.page()).toBe(1);
    expect(data.pageSize()).toBe(20);
  });

  it('keeps the last page on screen while the next one loads', async () => {
    const data = createData();
    await settled();
    const before = data.current();
    data.page.set(2);
    TestBed.tick();
    expect(data.refreshing()).toBe(true);
    expect(data.starting()).toBe(false);
    expect(data.current()).toBe(before);
    await settled();
    expect(data.current()?.rows[0]?.number).toBe('#1017');
  });

  it('reads the list again after a save, and returns the order', async () => {
    const data = createData();
    await settled();
    const order = await data.save(DRAFT);
    expect(order.number).toBe('#1028');
    await settled();
    expect(data.current()?.total).toBe(28);
    const edited = await data.save({ ...DRAFT, customer: 'Another Person' }, order.id);
    expect(edited.id).toBe(order.id);
    await settled();
    expect(data.current()?.rows[0]?.customer).toBe('Another Person');
  });

  it('clears the selection and steps back to the last page that still exists after the trash', async () => {
    const data = createData();
    await settled();
    data.page.set(3);
    await settled();
    expect(data.current()?.rows.length).toBe(7);
    const ids = data.current()?.rows.map((order) => order.id) ?? [];
    data.selected.set(ids);
    await data.trash(ids);
    expect(data.selected()).toEqual([]);
    expect(data.page()).toBe(2);
    await settled();
    expect(data.current()?.total).toBe(20);
  });

  it('leaves everything as it was when the data fails to trash', async () => {
    const source = { ...createInMemoryOrders(0), trash: () => Promise.reject(new Error('offline')) };
    const data = createData(source);
    await settled();
    data.selected.set(['order-1027']);
    await expect(data.trash(['order-1027'])).rejects.toThrow('offline');
    expect(data.selected()).toEqual(['order-1027']);
    expect(data.page()).toBe(1);
  });

  it('reports a failure of the list in its error, and the retry reads it again', async () => {
    let attempts = 0;
    const memory = createInMemoryOrders(0);
    const data = createData({ ...memory, list: (request) => (++attempts === 1 ? Promise.reject(new Error('offline')) : memory.list(request)) });
    await settled();
    expect(data.list.error()).toBeDefined();
    data.list.reload();
    await settled();
    expect(data.list.error()).toBeUndefined();
    expect(data.current()?.total).toBe(27);
  });
});
