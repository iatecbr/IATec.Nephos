# @iatec/nephos-react

The custom elements of `@iatec/nephos`, wrapped for React 19 with [`@lit/react`](https://lit.dev/docs/frameworks/react/), and the hooks
the services and the hooks. The decision is P147 in `docs/decisoes-tecnicas.md`. The package is published to the Azure Artifacts feed `IATec.Community`, in lockstep with `@iatec/nephos`.

## Use

Load the tokens once, then import the component of each element from its own entry point. Importing it registers the element.

```tsx
import '@iatec/nephos/tokens.css';
import { NphButton } from '@iatec/nephos-react/nph-button';
import { NphTabs } from '@iatec/nephos-react/nph-tabs';

export function Example() {
  return (
    <>
      <NphButton text="Save" severity="primary" onClick={() => save()} />
      <NphTabs onNphTabChange={(event) => console.log(event.detail)} />
    </>
  );
}
```

- A prop is set as a **property** of the element, typed from its class.
- An `nph-` event is a prop named `on` and the PascalCase of the event: `nph-tab-change` is `onNphTabChange`, and its argument is a
  `CustomEvent<Detail>`.
- A native event the element fires is a prop too, with an `Event` argument: `onInput` and `onChange` on every element, and `onCancel`,
  `onError`, `onScroll` and the like where the element fires them. React 19 does not bind `onInput` or `onChange` on a custom
  element, so the wrapper does. `onClick`, `onFocus` and `onBlur` are the ones of React. A form control takes `value` or `checked`
  as a prop and reads what the person typed from `event.target.value`.
- A handler runs only for the event of the element itself, not for the same event of one inside it.
- A `ref` gives the element. Its type is exported beside the component: `NphButtonElement`.

## Provider, services and hooks

The primary entry point, `@iatec/nephos-react`, registers no element. Put `<NphProvider>` once, near the root:

```tsx
import { NphProvider } from '@iatec/nephos-react';

<NphProvider
  labels={{ closeLabel: 'Close', toastRegionLabel: 'Notifications' }}
  toasts
  dialogs={{ size: 'md' }}
  navigate={(to) => router.navigate(to)}
>
  <App />
</NphProvider>
```

| Prop | What it does |
|---|---|
| `labels` | The texts the services write on the elements, already localized. A missing one is reported once on the console |
| `toasts` | Mounts the one `nph-toast-region`; an object sets the `duration` and the `closeLabel` of every toast |
| `dialogs` | The surface every dialog starts with |
| `navigate`, `basePath` | A click on a link an element draws from data (`nph-sidebar`, `nph-breadcrumb`, `nph-navigation-menu`, or any element with `data-nph-router-links`) goes to `navigate`, with the address inside `basePath` |
| `onError` | Receives the error of a handler or a rule that failed inside a service. Defaults to `console.error` |

| Hook or component | Result |
|---|---|
| `useNphToast()` | The toast controller: `create({ description, severity })`, then `present()`, `dismiss()`, `update()` and `onDidDismiss()` |
| `useNphDialog()` | The dialog controller: `create({ heading, data, render })`, then `present()`, `dismiss(result, role)` and `onDidDismiss()` |
| `useNphDialogOverlay()` | In the content of a dialog: the overlay, with `data` and `dismiss` |
| `useNphDialogState()` | In the content of a dialog: `presented`, `dismissing`... as React state |
| `useNphOpenDialogs()` | The dialogs open now, as state |
| `<NphDialogFooter>` | In the content of a dialog: its children go to the `footer` slot |
| `useNphLabels()` | The labels of the provider |
| `useNphCompact()` | `true` below `md`, where the components switch to their compact layout |
| `useNphAtLeast(breakpoint)` | `true` from the breakpoint up (`'md'`, `'lg'`, …) |
| `useNphMediaQuery(query)` | Whether a media query matches, following it while the component is mounted |

```tsx
const dialogs = useNphDialog();
const dialog = await dialogs.create<Order, Order>({
  heading: 'Edit order',
  data: order,
  render: () => <EditOrder />, // a component: it can use hooks and the context of the application
});
await dialog.present();
const { data, role } = await dialog.onDidDismiss();
```

`useNphDialog().preload()` and `useNphToast().preload()` load the code of `nph-dialog` and `nph-notification` ahead of `create`: call them on
`onPointerEnter` and `onFocus` of the button that opens a dialog, so it opens with no wait.

A hook outside `<NphProvider>` throws and names the hook. On the server, and before hydration, the platform hooks answer `false`.
`apps/react-poc` uses all of this.

## Develop

The wrappers are generated from the manifest and the source of the components. Never edit `src/elements/` by hand.

```bash
npm run build:lib          # the manifest and the elements
npm run generate:react     # writes src/elements/<tag>/<tag>.ts, package.json#exports and the breakpoints
npm run build:react
npm run test:react
```
