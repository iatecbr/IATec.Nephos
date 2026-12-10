# Vue example
One small feature, `orders`: it loads a list, shows a loading, an error, an empty and a filled state, and retries on error. It shows the code style of this skill. It is not a screen: for the layout of a real screen use `nephos-screen-recipes`, and for the visible texts and the dictionary of the project use the way the project already does it.
The code on this page was run through `oxfmt --check`, `oxlint` (with `oxlint-tsgolint`) and `vue-tsc` with the configuration in `config/vue/`, and all three passed. If you change the configuration, run the same commands on this code again.

## Layout
```
src/
  features/orders/
    OrderStatusBadge.vue
    OrdersPage.vue
    order.model.ts
    orders.api.ts
    useOrders.ts
  shared/
    formatPrice.ts
```
## What to notice
- Components are `PascalCase.vue` with more than one word, the composable is `useOrders.ts`.
- Each `.vue` file orders `<script setup>`, then `<template>`, with the types declared by `defineProps<...>()` and destructured.
- The template reads like early returns: a `v-if`, `v-else-if` chain, one state per branch. The `v-for` has a `:key` from the data.
- Booleans start with `is` and `has`. The handler is `handleRetry`.
- The composable cancels the request when its scope is disposed (`onScopeDispose`), and starts it in `onMounted`.
- `orders.api.ts` reads the response as `unknown` and checks it with type guards. It never casts it with `as`.
- Named exports only, and each Nephos element is imported from its own entry point.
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

### Vue
`src/features/orders/useOrders.ts`
```ts
import { onMounted, onScopeDispose, ref } from 'vue';

import type { Order } from './order.model';
import { loadOrders } from './orders.api';

export function useOrders() {
  const orders = ref<Order[]>([]);
  const isLoading = ref(true);
  const hasError = ref(false);
  let controller = new AbortController();

  async function reload() {
    controller.abort();
    controller = new AbortController();
    const { signal: requestSignal } = controller;
    isLoading.value = true;
    hasError.value = false;
    try {
      orders.value = await loadOrders(requestSignal);
    } catch (error) {
      if (requestSignal.aborted) {
        return;
      }
      console.error(error);
      hasError.value = true;
    } finally {
      if (!requestSignal.aborted) {
        isLoading.value = false;
      }
    }
  }

  onMounted(() => {
    void reload();
  });
  onScopeDispose(() => {
    controller.abort();
  });

  return { orders, isLoading, hasError, reload };
}
```

`src/features/orders/OrderStatusBadge.vue`
```vue
<script setup lang="ts">
import { NphBadge } from '@iatec/nephos-vue/nph-badge';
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

const { status } = defineProps<{ status: OrderStatus }>();
</script>

<template>
  <NphBadge :severity="STATUS_SEVERITY[status]" :text="STATUS_TEXT[status]" />
</template>
```

`src/features/orders/OrdersPage.vue`
```vue
<script setup lang="ts">
import { NphButton } from '@iatec/nephos-vue/nph-button';

import { formatPrice } from '../../shared/formatPrice';
import OrderStatusBadge from './OrderStatusBadge.vue';
import { useOrders } from './useOrders';

const { orders, isLoading, hasError, reload } = useOrders();

function handleRetry() {
  void reload();
}
</script>

<template>
  <p v-if="isLoading">Loading orders…</p>
  <div v-else-if="hasError">
    <p>Could not load the orders.</p>
    <NphButton severity="primary" @click="handleRetry">Try again</NphButton>
  </div>
  <p v-else-if="orders.length === 0">No orders yet.</p>
  <ul v-else>
    <li v-for="order in orders" :key="order.id">
      <span>{{ order.customer }}</span>
      <span>{{ formatPrice(order.total) }}</span>
      <OrderStatusBadge :status="order.status" />
    </li>
  </ul>
</template>
```
