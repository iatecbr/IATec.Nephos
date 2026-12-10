# Vue
Source: the Vue style guide (https://vuejs.org/style-guide/). Vue 3.5 or later, Composition API with `<script setup lang="ts">`. Where this file and [general.md](general.md) differ, this file wins.
Config: `config/vue/` (adds the `vue` plugin). Oxlint lints only the `<script>` block of a `.vue` file.
## Files and names
- A component is one `.vue` file in `PascalCase`, with the same name as the component: `OrdersTable.vue`. The Vue guide accepts `PascalCase` or `kebab-case` for single-file components, as long as it is the same everywhere; this skill picks `PascalCase`, the one the guide says works best with editors. Enforced by `filename-case` on `.vue` files.
- A component name has more than one word (`OrdersTable`, never `Orders`), so it cannot collide with an HTML element. No tool checks this; it is by review.
- A base component, one that holds no state of the application and only wraps elements, starts with `Base` (`BaseCard`).
- A child tied to one parent starts with the parent name: `OrdersTable` and `OrdersTableRow`.
- A composable is `useOrders.ts`, exporting `useOrders`. Any other module is `camelCase.ts`. A test is next to the code: `OrdersTable.spec.ts`.
- Order in a single-file component: the guide asks for one consistent order with `<style>` last; this skill picks `<script setup>`, `<template>`, `<style>`, in every file.
## Folders
Group by feature, as in [general.md](general.md).
```
src/
  main.ts
  core/            shell, router, plugins (createNephos)
  shared/          used by two or more features
  features/
    orders/
      OrdersPage.vue
      OrdersTable.vue
      OrdersTable.spec.ts
      useOrders.ts
      orders.api.ts
```
A complete small feature that passes the configuration is in [examples/vue.md](../examples/vue.md). The proof app `apps/vue-poc` of the Nephos repository is not a model for this style: it uses `kebab-case` file names (which the guide accepts), default exports and longer lines.
## Inside a component
- Props are declared by type: `const { names } = defineProps<{ names: string[] }>()`. Destructure them (Vue 3.5 keeps the reactivity). A prop with a default does not also say `required`.
- Emits are declared by type: `const emit = defineEmits<{ save: [order: Order] }>()`. An event name is `camelCase` in the declaration and `kebab-case` in a template listener.
- `ref<T>()` always has its type. Derive with `computed()`, never copy into another `ref`, and never a side effect inside `computed`.
- Use `watch` only for a side effect (a request, storage). Never to derive a value.
- A `v-for` always has a `:key` from the data, never the index, and never sits on the same element as `v-if`.
- Do not use the Options API or mixins; a composable replaces them.
- Template expressions stay simple. When they grow, move them to a `computed()`.
## Handlers and names
- The function inside the component is `handle<Event or Action>`: `handleSave`, `handleToggle`.
- A prop that receives a callback is `on<Event>`. For a child-to-parent message, prefer an emitted event over a callback prop.
- A boolean has its prefix.
## Performance
- Load a route with a dynamic `import()` in the router and a heavy component with `defineAsyncComponent`.
- A large object that is replaced and not mutated deeply goes in `shallowRef`.
- `computed` over `watch`, as above. A long list is virtualized or paginated.
## Checks the linter cannot do
Oxlint does not read Vue templates. In review, check: `:key` on every `v-for`, no `v-if` with `v-for` on one element, and the order `<script>`, `<template>`, `<style>`.
