# @iatec/nephos-vue
The custom elements of `@iatec/nephos`, wrapped for Vue 3.5 and above as typed components with `v-model`, and the plugin, the services and
the composables that read the platform. The decision is P151 in `docs/decisoes-tecnicas.md`. The package is published to the Azure Artifacts feed `IATec.Community`, in lockstep with `@iatec/nephos`.
## Use
Load the tokens once, then import the component of each element from its own entry point. Importing it registers the element.
```vue
<script setup lang="ts">
import '@iatec/nephos/tokens.css';
import { NphButton } from '@iatec/nephos-vue/nph-button';
import { NphInput } from '@iatec/nephos-vue/nph-input';
import { NphTabs } from '@iatec/nephos-vue/nph-tabs';
import { ref } from 'vue';

const name = ref('Ada');
</script>

<template>
  <NphInput v-model="name" label="Name" />
  <NphButton severity="primary" @click="save()">Save</NphButton>
  <NphTabs @nph-tab-change="console.log($event.detail)" />
</template>
```
- A prop is set as a **property** of the element, typed from its class; `icon-start` and `iconStart` are the same prop, and a bare
  `<nph-button disabled>` is `true`. A prop that goes back to `undefined` gives the element its default again.
- An `nph-` event is a listener: `nph-tab-change` is `@nph-tab-change`, and its argument is a `CustomEvent<Detail>`. A native event the element fires
  is one too (`@input`, `@change`). A listener runs only for the event of the element itself, not for the same event of one inside it.
- `v-model` is on every form control, from `scripts/v-model.json`. A control that changes with each keystroke or while a handle is dragged updates on
  `input`; a control that changes by a choice updates on `change`. `nph-checkbox` and `nph-switch` hold a boolean (`v-model="on"`), the radios of one
  `name` share one model that holds the value of the one checked, `nph-date-picker` and `nph-slider` in range mode take `v-model:start` and
  `v-model:end`, and `nph-tree-select` in multiple mode takes `v-model:values`.
- A template ref gives the component; its `$el` is the element, and its type is exported beside the component: `NphButtonElement`.
- Do not set `isCustomElement` for `nph-*`: the wrappers render the element, and a tag the compiler leaves alone gets neither types nor `v-model`.
- A named slot is written as a native one, `slot="footer"` on the child.
## Plugin, services and composables
The primary entry point, `@iatec/nephos-vue`, registers no element. Install the plugin once, and place the host of the dialogs near the root:
```ts
import { createNephos } from '@iatec/nephos-vue';

const nephos = createNephos({
  labels: { closeLabel: 'Close', toastRegionLabel: 'Notifications' },
  toasts: true,
  navigate: (to) => router.push(to),
});
createApp(App).use(router).use(nephos).mount('#app');
```
```vue
<!-- App.vue -->
<template>
  <RouterView />
  <NphOverlayHost />
</template>
```
- `labels`, `toasts`, `dialogs` and `basePath` may be refs or getters. `navigate` makes a link drawn from data (`nph-sidebar`, `nph-breadcrumb`,
  `nph-navigation-menu`, and any element with `data-nph-router-links`) go through the router with no reload.
- `useNphCompact()`, `useNphAtLeast('md')` and `useNphMediaQuery(query)` return a readonly ref.
- `useNphToast()` and `useNphDialog()` give the controllers, in the format of the ones of Ionic: `create`, `present`, `dismiss`, `update`,
  `onDidDismiss`. `nephos.toasts` and `nephos.dialogs` are the same objects, for code outside a component.
```ts
const dialogs = useNphDialog();
const dialog = await dialogs.create({ heading: 'Edit user', data: user, component: EditUser, props: { dense: true } });
await dialog.present();
const { data, role } = await dialog.onDidDismiss();
```
  The content is a Vue component (or `render: (overlay) => vnodes`), rendered by `<NphOverlayHost />` inside the application, so it keeps the
  context of the application. Inside it, `useNphDialogOverlay()` gives `data` and `dismiss`, `useNphDialogState()` the state as a ref, and
  `<NphDialogFooter>` puts its content in the `footer` slot.
## Generated files
`src/elements/`, `src/blocs/`, `src/testing/elements-table.ts` and `src/platform/breakpoints.ts` are written by `npm run generate:vue` after
`npm run build:lib`; never edit them by hand. `npm run generate:wrappers` runs the three generators of the repository. A form element also gets
its line in `scripts/v-model.json`.
## Tests
`npm run test:vue` runs the test of the generator and the parity test with `node --test`, the type check, and the tests of the wrappers, the
composables and the services in Chromium. It needs `npm run build:lib` first. `apps/vue-poc` is the proof application.
