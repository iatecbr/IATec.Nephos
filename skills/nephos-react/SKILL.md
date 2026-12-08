---
name: nephos-react
description: Use when writing or reviewing React 19 code that uses Nephos components: loading the tokens, importing the component of an element, props set as properties, nph- events as on-props such as onNphTabChange, onInput and onChange on form controls, NphProvider and its props, the hooks useNphToast, useNphDialog and useNphCompact, links drawn from data and the router, load on demand, server rendering, or using the elements with no package, including React 18.
---

# Nephos in React

Answer in the language of the person you are talking to. This text is in English; code, tags and names stay as written.

This skill is the binding of `@iatec/nephos-react` to React 19. It copies the README of the package (`packages/react/README.md`) and `docs/consuming.md`, and adds nothing to them. It does not choose a component (use the skill `nephos-choose-component`) and does not choose tokens (use `nephos-design-contract`). [references/elements.md](references/elements.md) maps every tag to its component, its event props and its form props: read it before you write an import, an event prop or a form binding. A name that is not there does not exist.

## Status of the package

The package is a release candidate: it is published as `5.0.0-rc.N` under the npm tag `rc` to the private feed `IATec.Community`, in lockstep with `@iatec/nephos` (the same version, and an exact peer dependency). The API can change between release candidates, so pin the version you tested. Without the package, see the last section.

## Tokens and imports

Load the tokens once, then import the component of each element from its own entry point. Importing it registers the element; there is one entry point per element and no barrel. The primary entry point, `@iatec/nephos-react`, registers no element.

```tsx
import '@iatec/nephos/tokens.css';
import { NphButton } from '@iatec/nephos-react/nph-button';
import { NphTabs } from '@iatec/nephos-react/nph-tabs';

export function Example() {
  return (
    <>
      <NphButton severity="primary" onClick={() => save()}>Save</NphButton>
      <NphTabs onNphTabChange={(event) => console.log(event.detail)} />
    </>
  );
}
```

`data-nph-brand` and `data-nph-color-scheme` on the root element choose the brand and the color scheme (see `nephos-design-contract`).

## Props and events

- A prop is set as a property of the element, typed from its class.
- An `nph-` event is a prop named `on` plus the PascalCase of the event: `nph-tab-change` is `onNphTabChange`, and its argument is a `CustomEvent<Detail>`.
- A native event is a prop too, with an `Event` argument. React 19 does not bind `onInput` or `onChange` on a custom element, so the wrapper does. `onClick`, `onFocus` and `onBlur` are the ones of React.
- A handler runs only for the event of the element itself, not for the same event of one inside it.
- A form control takes `value` or `checked` as a prop and reads what the person typed from `event.target.value`. The form props of each element are in the reference.
- A `ref` gives the element. Its type is exported beside the component: `NphButtonElement`.
- The text of `nph-button` is its content, as the sheet asks. Elsewhere the visible text is a prop, such as `text` or `heading`.

```tsx
import { NphField } from '@iatec/nephos-react/nph-field';
import { NphInput, type NphInputElement } from '@iatec/nephos-react/nph-input';

<NphField label="E-mail" required>
  <NphInput type="email" name="email" value={email} onInput={(event) => setEmail((event.target as NphInputElement).value)} />
</NphField>
```

`nph-field` owns the label, `required` and the message; give the message to it, not to the input.

## Provider

Put `<NphProvider>` once, near the root. A hook outside it throws and names the hook.

| Prop | What it does |
|---|---|
| `labels` | The texts the services write on the elements, already localized. A missing one is reported once on the console |
| `toasts` | Mounts the one `nph-toast-region`; an object sets the `duration` and the `closeLabel` of every toast |
| `dialogs` | The surface every dialog starts with |
| `navigate`, `basePath` | A click on a link an element draws from data (`nph-sidebar`, `nph-breadcrumb`, `nph-navigation-menu`, or any element with `data-nph-router-links`) goes to `navigate`, with the address inside `basePath` |
| `onError` | Receives the error of a handler or a rule that failed inside a service. Defaults to `console.error` |

```tsx
<NphProvider labels={{ closeLabel: 'Close', toastRegionLabel: 'Notifications' }} toasts dialogs={{ size: 'md' }} navigate={(to) => router.navigate(to)}>
  <App />
</NphProvider>
```

## Hooks

| Hook or component | Result |
|---|---|
| `useNphToast()` | The toast controller: `create({ description, severity })`, then `present()`, `dismiss()`, `update()` and `onDidDismiss()` |
| `useNphDialog()` | The dialog controller: `create({ heading, data, render })`, then `present()`, `dismiss(result, role)` and `onDidDismiss()` |
| `useNphDialogOverlay()` | In the content of a dialog: the overlay, with `data` and `dismiss` |
| `useNphDialogState()` | In the content of a dialog: `presented`, `dismissing` and the like, as React state |
| `useNphOpenDialogs()` | The dialogs open now, as state |
| `<NphDialogFooter>` | In the content of a dialog: its children go to the `footer` slot |
| `useNphLabels()` | The labels of the provider |
| `useNphCompact()` | `true` below `md`, where the components switch to their compact layout |
| `useNphAtLeast(breakpoint)` | `true` from the breakpoint up |
| `useNphMediaQuery(query)` | Whether a media query matches, following it while the component is mounted |

```tsx
const dialogs = useNphDialog();
const dialog = await dialogs.create<Order, Order>({ heading: 'Edit order', data: order, render: () => <EditOrder /> });
await dialog.present();
const { data, role } = await dialog.onDidDismiss();
```

`render` is a component, so it can use hooks and the context of the application. `useNphDialog().preload()` and `useNphToast().preload()` load the code of `nph-dialog` and `nph-notification` ahead of `create`: call them on `onPointerEnter` and `onFocus` of the button that opens a dialog, so it opens with no wait.

## Load on demand

A component that imports an element brings it with it, so `lazy` and `Suspense` load the element with the component: put the import in the lazy component, and the element is registered when it loads.

## Server rendering

On the server, and before hydration, the platform hooks (`useNphCompact`, `useNphAtLeast`, `useNphMediaQuery`) answer `false`. The elements are defined in the browser.

## Without the package

React 19 supports custom elements: use the tag directly, and a property that is a string, number or boolean is passed to the element. Import the element once, for example in `src/main.tsx`, with `import '@iatec/nephos/nph-button';`, and load the tokens. TypeScript does not know the tag: declare it once in a `.d.ts`, with the class of the component as the type of its props. For an event, add a listener from a `ref` in `useEffect`, which works in every React version.

**React 18 and earlier** pass every property to a custom element as an attribute string, never as a property, and do not listen to custom events through JSX. A boolean such as `disabled` or `pressed` needs a `ref` and an assignment (`element.pressed = true`), and an event needs the listener. Prefer React 19.
