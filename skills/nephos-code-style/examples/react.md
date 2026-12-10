# React example
One small feature, `orders`: it loads a list, shows a loading, an error, an empty and a filled state, and retries on error. It shows the code style of this skill. It is not a screen: for the layout of a real screen use `nephos-screen-recipes`, and for the visible texts and the dictionary of the project use the way the project already does it.
The code on this page was run through `oxfmt --check`, `oxlint` (with `oxlint-tsgolint`) and `tsc` with the configuration in `config/react/`, and all three passed. If you change the configuration, run the same commands on this code again.

## Layout
```
src/
  features/orders/
    OrderStatusBadge.tsx
    OrdersPage.tsx
    order.model.ts
    orders.api.ts
    useOrders.ts
  shared/
    formatPrice.ts
```
## What to notice
- Components are `PascalCase.tsx`, the hook is `useOrders.ts`, the rest is `camelCase`.
- `OrdersPage` leaves each state with an early return, so the main path is not nested.
- Booleans start with `is` and `has`. The handler is `handleRetry`.
- `orders.api.ts` reads the response as `unknown` and checks it with type guards. It never casts it with `as`. The error from a bad status carries a clear message.
- The effect cancels the request on cleanup and ignores the error of an aborted request. The `void` before `load()` marks that the promise is not awaited on purpose.
- There is no `memo`, `useMemo` or `useCallback`: nothing here is measured as slow.
- `reloadCount` only exists to run the effect again. The rule `react/exhaustive-effect-dependencies` is off in the configuration for this reason; `react/exhaustive-deps` stays on.
- Named exports only, and each Nephos element is imported from its own entry point.
- The type `NphBadgeSeverity` comes from `@iatec/nephos/nph-badge`, so a wrong severity fails the type check.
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

`src/shared/formatPrice.ts`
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

### React
`src/features/orders/useOrders.ts`
```ts
import { useEffect, useState } from 'react';

import type { Order } from './order.model';
import { loadOrders } from './orders.api';

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setIsLoading(true);
      setHasError(false);
      try {
        setOrders(await loadOrders(controller.signal));
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        console.error(error);
        setHasError(true);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void load();
    return () => {
      controller.abort();
    };
  }, [reloadCount]);

  const reload = () => {
    setReloadCount((count) => count + 1);
  };

  return { orders, isLoading, hasError, reload };
}
```

`src/features/orders/OrderStatusBadge.tsx`
```tsx
import { NphBadge } from '@iatec/nephos-react/nph-badge';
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

interface OrderStatusBadgeProps {
  status: OrderStatus;
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return <NphBadge severity={STATUS_SEVERITY[status]} text={STATUS_TEXT[status]} />;
}
```

`src/features/orders/OrdersPage.tsx`
```tsx
import { NphButton } from '@iatec/nephos-react/nph-button';

import { formatPrice } from '../../shared/formatPrice';
import { OrderStatusBadge } from './OrderStatusBadge';
import { useOrders } from './useOrders';

export function OrdersPage() {
  const { orders, isLoading, hasError, reload } = useOrders();

  const handleRetry = () => {
    reload();
  };

  if (isLoading) {
    return <p>Loading orders…</p>;
  }
  if (hasError) {
    return (
      <div>
        <p>Could not load the orders.</p>
        <NphButton severity="primary" onClick={handleRetry}>
          Try again
        </NphButton>
      </div>
    );
  }
  if (orders.length === 0) {
    return <p>No orders yet.</p>;
  }
  return (
    <ul>
      {orders.map((order) => (
        <li key={order.id}>
          <span>{order.customer}</span>
          <span>{formatPrice(order.total)}</span>
          <OrderStatusBadge status={order.status} />
        </li>
      ))}
    </ul>
  );
}
```
