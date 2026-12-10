# Angular example
One small feature, `orders`: it loads a list, shows a loading, an error, an empty and a filled state, and retries on error. It shows the code style of this skill. It is not a screen: for the layout of a real screen use `nephos-screen-recipes`, and for the visible texts and the dictionary of the project use the way the project already does it.
The code on this page was run through `oxfmt --check`, `oxlint` (with `oxlint-tsgolint`) and `ngc` with `strictTemplates` with the configuration in `config/angular/`, and all three passed. If you change the configuration, run the same commands on this code again.

## Layout
```
src/
  features/orders/
    order-status-badge.ts
    order.model.ts
    orders-list.html
    orders-list.ts
    orders.api.ts
  shared/
    format-price.ts
```
## What to notice
- File names are `kebab-case` and match the class: `OrdersList` is `orders-list.ts`, and its template shares the name, `orders-list.html`. There is no `.component` suffix.
- `inject()` comes first in the class, then the signals, then `computed()` values, then the methods. Members that only the template reads are `protected`.
- `@if` and `@else if` handle each state, `@for` has `track row.order.id`, and the template has no method call: the formatted price is computed once in `rows`.
- The handler is named for what it does, `retryLoad()`, not `handleClick()`, as the Angular style guide asks.
- `OnPush` is on, and the state is in signals.
- The request is cancelled with `DestroyRef`. `requestSignal` is not named `signal`, which would hide the `signal` import (the linter rejects it).
- `orders.api.ts` reads the response as `unknown` and checks it with type guards. It never casts it with `as`.
- Named exports only, and each Nephos directive is imported from its own entry point.
## Files
### Shared by the three frameworks
The model, the API function and the formatter have no framework in them, so they are the same in Angular, React and Vue (only the file name of the formatter changes).
`src/features/orders/order.model.ts`
```ts
export type OrderStatus = 'pending' | 'paid' | 'cancelled';

export interface Order {
  id: string;
  customer: string;
  total: number;
  status: OrderStatus;
}
```

`src/features/orders/orders.api.ts`
```ts
import type { Order, OrderStatus } from './order.model';

const ORDERS_URL = '/api/orders';
const ORDER_STATUSES: readonly OrderStatus[] = ['pending', 'paid', 'cancelled'];

function isOrderStatus(value: unknown): value is OrderStatus {
  return ORDER_STATUSES.some((status) => status === value);
}

function isOrder(value: unknown): value is Order {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  return (
    'id' in value &&
    typeof value.id === 'string' &&
    'customer' in value &&
    typeof value.customer === 'string' &&
    'total' in value &&
    typeof value.total === 'number' &&
    'status' in value &&
    isOrderStatus(value.status)
  );
}

export async function loadOrders(signal: AbortSignal): Promise<Order[]> {
  const response = await fetch(ORDERS_URL, { signal });
  if (!response.ok) {
    throw new Error(`Could not load the orders (status ${response.status})`);
  }
  const body: unknown = await response.json();
  if (!Array.isArray(body) || !body.every(isOrder)) {
    throw new Error('The orders response has an unexpected shape');
  }
  return body;
}
```

`src/shared/format-price.ts`
```ts
const PRICE_LOCALE = 'en-US';
const PRICE_CURRENCY = 'USD';
const priceFormat = new Intl.NumberFormat(PRICE_LOCALE, {
  style: 'currency',
  currency: PRICE_CURRENCY,
});

export function formatPrice(value: number): string {
  return priceFormat.format(value);
}
```

### Angular
`src/features/orders/orders-list.ts`
```ts
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';

import { NphButtonDirective } from '@iatec/nephos-angular/nph-button';

import { formatPrice } from '../../shared/format-price';
import { OrderStatusBadge } from './order-status-badge';
import type { Order } from './order.model';
import { loadOrders } from './orders.api';

@Component({
  selector: 'app-orders-list',
  imports: [NphButtonDirective, OrderStatusBadge],
  templateUrl: './orders-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersList {
  private readonly destroyRef = inject(DestroyRef);

  protected readonly orders = signal<Order[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly hasError = signal(false);
  protected readonly isEmpty = computed(() => this.orders().length === 0);
  protected readonly rows = computed(() =>
    this.orders().map((order) => ({ order, totalText: formatPrice(order.total) })),
  );

  private controller = new AbortController();

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.controller.abort();
    });
    void this.loadList();
  }

  protected retryLoad(): void {
    void this.loadList();
  }

  private async loadList(): Promise<void> {
    this.controller.abort();
    this.controller = new AbortController();
    const requestSignal = this.controller.signal;
    this.isLoading.set(true);
    this.hasError.set(false);
    try {
      this.orders.set(await loadOrders(requestSignal));
    } catch (error) {
      if (requestSignal.aborted) {
        return;
      }
      console.error(error);
      this.hasError.set(true);
    } finally {
      if (!requestSignal.aborted) {
        this.isLoading.set(false);
      }
    }
  }
}
```

`src/features/orders/orders-list.html`
```html
@if (isLoading()) {
  <p>Loading orders…</p>
} @else if (hasError()) {
  <div>
    <p>Could not load the orders.</p>
    <nph-button severity="primary" (click)="retryLoad()">Try again</nph-button>
  </div>
} @else if (isEmpty()) {
  <p>No orders yet.</p>
} @else {
  <ul>
    @for (row of rows(); track row.order.id) {
      <li>
        <span>{{ row.order.customer }}</span>
        <span>{{ row.totalText }}</span>
        <app-order-status-badge [status]="row.order.status" />
      </li>
    }
  </ul>
}
```

`src/features/orders/order-status-badge.ts`
```ts
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { NphBadgeDirective } from '@iatec/nephos-angular/nph-badge';
import type { NphBadgeSeverity } from '@iatec/nephos/nph-badge';

import type { OrderStatus } from './order.model';

const STATUS_SEVERITY: Record<OrderStatus, NphBadgeSeverity> = {
  pending: 'warn',
  paid: 'primary',
  cancelled: 'danger',
};

const STATUS_TEXT: Record<OrderStatus, string> = {
  pending: 'Pending',
  paid: 'Paid',
  cancelled: 'Cancelled',
};

@Component({
  selector: 'app-order-status-badge',
  imports: [NphBadgeDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<nph-badge [severity]="severity()" [text]="text()" />`,
})
export class OrderStatusBadge {
  readonly status = input.required<OrderStatus>();

  protected readonly severity = computed(() => STATUS_SEVERITY[this.status()]);
  protected readonly text = computed(() => STATUS_TEXT[this.status()]);
}
```
