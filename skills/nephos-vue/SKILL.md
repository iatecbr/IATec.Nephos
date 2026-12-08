---
name: nephos-vue
description: Use when writing or reviewing Vue 3.5 or later code that uses Nephos components: loading the tokens, importing the component of an element, props, nph- events as listeners such as @nph-tab-change, v-model on form controls including radios, date range and multiple tree select, createNephos and its options, NphOverlayHost, the composables useNphToast, useNphDialog and useNphCompact, links drawn from data and the router, the isCustomElement setting, or using the elements with no package.
---

# Nephos in Vue

Answer in the language of the person you are talking to. This text is in English; code, tags and names stay as written.

This skill is the binding of `@iatec/nephos-vue` to Vue 3.5 and above. It copies the README of the package (`packages/vue/README.md`) and `docs/consuming.md`, and adds nothing to them. It does not choose a component (use the skill `nephos-choose-component`) and does not choose tokens (use `nephos-design-contract`). [references/elements.md](references/elements.md) maps every tag to its component, its listeners and its `v-model`: read it before you write an import, a listener or a model. A name that is not there does not exist.

## Status of the package

The package is a release candidate: it is published as `5.0.0-rc.N` under the npm tag `rc` to the private feed `IATec.Community`, in lockstep with `@iatec/nephos` (the same version, and an exact peer dependency). The API can change between release candidates, so pin the version you tested. Without the package, see the last section.

## Tokens and imports

Load the tokens once, then import the component of each element from its own entry point. Importing it registers the element; there is one entry point and one component per element, and no barrel. The primary entry point, `@iatec/nephos-vue`, registers no element.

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

`data-nph-brand` and `data-nph-color-scheme` on the root element choose the brand and the color scheme (see `nephos-design-contract`).

## Props, events and slots

- A prop is set as a property of the element, typed from its class. `icon-start` and `iconStart` are the same prop, and a bare `<nph-button disabled>` is `true`. A prop that goes back to `undefined` gives the element its default again.
- An `nph-` event is a listener: `nph-tab-change` is `@nph-tab-change`, and its argument is a `CustomEvent<Detail>`. A native event the element fires is a listener too (`@input`, `@change`). A listener runs only for the event of the element itself, not for the same event of one inside it.
- A template ref gives the component; its `$el` is the element, and its type is exported beside the component: `NphButtonElement`.
- A named slot is written as a native one, `slot="footer"` on the child.
- The text of `nph-button` is its content, as the sheet asks. Elsewhere the visible text is a prop, such as `text` or `heading`.
- **Never set `isCustomElement` for `nph-*` when the wrappers are used.** The wrappers render the element, and a tag the compiler leaves alone gets neither types nor `v-model`.

## `v-model`

Every form control takes `v-model`, from the table of the package (`scripts/v-model.json`); the reference says what each element holds. A control that changes with each keystroke, or while a handle is dragged, updates on `input`. A control that changes by a choice updates on `change`.

- `nph-input` and `nph-select` bind `value`; `nph-checkbox` and `nph-switch` hold a boolean (`v-model="on"`).
- The radios of one `name` share one model, which holds the value of the one checked.
- `nph-date-picker` and `nph-slider` in range mode take `v-model:start` and `v-model:end`.
- `nph-tree-select` in multiple mode takes `v-model:values`.
- `nph-field` owns the label, `required` and the message; give the message to it, not to the input.

```vue
<NphField label="E-mail" required>
  <NphInput v-model="email" type="email" name="email" />
</NphField>
<NphCheckbox v-model="terms" text="I accept the terms" />
```

## Plugin and host

`createNephos` takes `labels`, `toasts`, `dialogs`, `navigate` and `basePath`; the first three and the last may be refs or getters. `navigate` makes a link drawn from data (`nph-sidebar`, `nph-breadcrumb`, `nph-navigation-menu`, or any element with `data-nph-router-links`) go through the router with no reload. `nephos.toasts` and `nephos.dialogs` are the controllers for code outside a component. Place `<NphOverlayHost />` once, near the root: it renders the content of the dialogs inside the application, so the content keeps its context.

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
<template>
  <RouterView />
  <NphOverlayHost />
</template>
```

## Composables

- `useNphToast()` and `useNphDialog()` give the controllers: `create`, `present`, `dismiss`, `update` and `onDidDismiss`.
- `useNphDialogOverlay()` gives `data` and `dismiss` inside the content of a dialog, `useNphDialogState()` gives the state as a ref, and `<NphDialogFooter>` puts its content in the `footer` slot.
- `useNphCompact()`, `useNphAtLeast('md')` and `useNphMediaQuery(query)` return a readonly ref.

```ts
const dialogs = useNphDialog();
const dialog = await dialogs.create({ heading: 'Edit user', data: user, component: EditUser, props: { dense: true } });
await dialog.present();
const { data, role } = await dialog.onDidDismiss();
```

The content is a Vue component, or `render: (overlay) => vnodes`.

## Load on demand

A component that imports an element brings it with it, so `defineAsyncComponent(() => import('./Notes.vue'))` loads the element with the component: put the import in the lazy component.

## Without the package

Tell the template compiler that `nph-*` are custom elements, in `vite.config.ts`, with `vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('nph-') } } })`. This is the only case where `isCustomElement` is set. Then import the tokens and each element once, for example in `src/main.ts` with `import '@iatec/nephos/nph-button';`, and use the tag: `<nph-togglebutton text="Bold" :pressed="bold" @nph-change="bold = $event.detail.pressed" />`. This way has no types and no `v-model`.
