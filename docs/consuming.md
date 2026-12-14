# Consuming Nephos

**English** · [Português (BR)](consuming.pt-BR.md) · [Español](consuming.es.md)

How an application installs and uses `@iatec/nephos`, the package of the Nephos
Web Components, and `@iatec/nephos-angular`, its Angular package. The decisions
behind them are **P75** and **P146** in [`decisoes-tecnicas.md`](decisoes-tecnicas.md),
which exists in English only.

> **Release candidate.** The package is published as `5.0.0-rc.N` under the npm
> tag `rc` to a private feed; the pipeline never publishes it under `latest`.
> Install it by its exact version or with `@rc`, never without a tag. It is for
> products that will try Nephos before a stable release; the API can still
> change between release candidates.

## What the package is

Custom elements, written in Lit, with the `nph-` prefix. Blazor uses the element
directly. Angular, React and Vue have their own packages, `@iatec/nephos-angular`,
`@iatec/nephos-react` and `@iatec/nephos-vue`, which adapt the elements to the
framework (typed props, events, forms, routes, toasts and dialogs) and have no
markup or CSS of their own; see [Angular](#angular), [React](#react) and [Vue 3](#vue-3).
The package ships the JavaScript of each component, TypeScript declarations, a
Custom Elements Manifest (`custom-elements.json`), the token stylesheet and the
native scrollbar stylesheet.

| Import | What it gives |
|---|---|
| `@iatec/nephos/nph-<name>` | The component, registered. One line is enough: the component brings its own CSS, and the components it renders. |
| `@iatec/nephos/tokens.css` | The design tokens, as CSS custom properties. |
| `@iatec/nephos/scrollbar.css` | The color of the native scrollbar. Load it right after `tokens.css`. |
| `@iatec/nephos/custom-elements.json` | The manifest that editors and documentation tools read. |

Available in `5.0.0-rc.4`: every `nph-*` entry point the package exports. The
list of components, with their properties, is in `custom-elements.json`. The
variants and states of each one are in Storybook (`npm run storybook`) and in
its sheet, `fichas/<name>.md`.

## Install

The package and its peers come from two registries, and each needs a token:

- `@iatec/nephos`, `@iatec/nephos-angular`, `@iatec/nephos-react` and
  `@iatec/nephos-vue` are in the Azure DevOps Artifacts
  feed `IATec.Community`. Ask the team for access to the feed.
- `@fortawesome/pro-*` is **Font Awesome Pro**. **Every consumer, and every CI
  that installs the package, needs a Font Awesome Pro npm token.** The license
  stays with whoever installs it.

Put the registry lines in the `.npmrc` of your **user** (`~/.npmrc`), or in your
CI secret store. Never commit a token, and never commit an `.npmrc` that has one.

```ini
@iatec:registry=https://sda-iatec.pkgs.visualstudio.com/_packaging/IATec.Community/npm/registry/
//sda-iatec.pkgs.visualstudio.com/_packaging/IATec.Community/npm/registry/:_authToken=<AZURE_ARTIFACTS_TOKEN>

@fortawesome:registry=https://npm.fontawesome.com/
//npm.fontawesome.com/:_authToken=<FONT_AWESOME_PRO_TOKEN>
```

Then install the release candidate, with the peers:

```bash
npm install @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons
```

`lit` and the two Font Awesome packages are **peer dependencies**: your
application owns their versions. The ranges are `lit ^3.3.3` and
`@fortawesome/pro-light-svg-icons` and `pro-solid-svg-icons` `^6.7.2`. Each
release candidate has its own version (`rc.1`, `rc.2`, ...): a published version
is never replaced, so pin the one you tested.

## Tokens, brand and color scheme

Components read `--nph-*` custom properties from outside their Shadow DOM, so the
tokens have to be loaded once, for the whole page:

```js
import '@iatec/nephos/tokens.css';
import '@iatec/nephos/scrollbar.css';
```

Brand and color scheme are two independent attributes on the root element:

```html
<html data-nph-brand="educacao" data-nph-color-scheme="dark">
```

`data-nph-brand` takes `sistemas`, `gerencial`, `educacao`, `comercial`,
`financeiro`, `igrejas` or `rh` (default `sistemas`). `data-nph-color-scheme` takes
`light` or `dark` (default `light`). Omitting both gives Sistemas in light mode.
The tokens declare the font families only: load Noto Sans (400, 500, 600) and IBM
Plex Mono (400) in your application.

## Using a component

```ts
import '@iatec/nephos/nph-button';
```

```html
<nph-button severity="primary">Save</nph-button>
```

The text of a button is its content, `<nph-button>Save</nph-button>`; it is the accessible name. Elsewhere the visible text is an attribute, such as `text` in `nph-togglebutton` or `heading` in `nph-dialog`.
`import '@iatec/nephos/nph-label'` needs no second line either: its stylesheet,
which cannot live in a Shadow DOM (P62.1), is adopted on the document by the
module itself.

To use a component as a type:

```ts
import { NphButton } from '@iatec/nephos/nph-button';

const button: NphButton = document.createElement('nph-button');
button.text = 'Save';
```

Every tag is declared in `HTMLElementTagNameMap`, so `createElement` and
`querySelector` are typed. A component with an event, such as `nph-togglebutton`
(`nph-change`, `detail: { pressed }`), declares it in `HTMLElementEventMap`.

## Angular

Use `@iatec/nephos-angular`, which needs Angular 22.3 or later. It adapts the custom elements of `@iatec/nephos` to Angular and is published
to the same feed and under the same `rc` tag, **in lockstep**: both packages have the same version, and the Angular package has an exact peer dependency
on `@iatec/nephos`. The full reference is the README of the package, [`packages/angular/README.md`](../packages/angular/README.md); this
section is the way in.

### Install

Set up the registries and the tokens as in [Install](#install), then install the two packages at the same release candidate, with the peers:

```bash
npm install @iatec/nephos-angular@rc @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons @angular/cdk rxjs
```

`@angular/core`, `common`, `forms` and `router`, `@angular/cdk` and `rxjs` are peer dependencies too. Load the tokens in `angular.json`,
under `projects.<app>.architect.build.options`. Font Awesome publishes each icon as a CommonJS file, and the build warns about every one of them
(P75, "Known limit"): list the two packages in `allowedCommonJsDependencies` to silence it.

```json
"allowedCommonJsDependencies": ["@fortawesome/pro-light-svg-icons", "@fortawesome/pro-solid-svg-icons"],
"styles": [
  "node_modules/@iatec/nephos/dist/tokens.css",
  "node_modules/@iatec/nephos/dist/scrollbar.css",
  "src/styles.css"
]
```

### Configure

`provideNephos` takes its features the way `provideRouter` does. The components write no word of their own, so the application gives the texts the services need.

```ts
// src/app/app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideNephos, withLabels } from '@iatec/nephos-angular';
import { withDialogDefaults } from '@iatec/nephos-angular/dialog';
import { withRouterIntegration } from '@iatec/nephos-angular/router';
import { withToasts } from '@iatec/nephos-angular/toast';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideNephos(
      withLabels({ closeLabel: 'Close', toastRegionLabel: 'Notifications' }),
      withDialogDefaults({ size: 'md' }),
      withToasts(),
      withRouterIntegration(),
    ),
  ],
};
```

A feature given twice throws, and a service called without its feature fails in development with a message that names what is missing.

### Elements

Each element has its own entry point, `@iatec/nephos-angular/<tag>`. Import its component in the component that uses the element: it gives
typed inputs and outputs and registers the element, and the component needs no `CUSTOM_ELEMENTS_SCHEMA`. The primary entry point registers no element, and
there is no barrel, so an application loads only what it imports.

```ts
import { Component, signal } from '@angular/core';
import { NphButtonComponent } from '@iatec/nephos-angular/nph-button';
import { NphTogglebuttonComponent } from '@iatec/nephos-angular/nph-togglebutton';

@Component({
  selector: 'app-example',
  imports: [NphButtonComponent, NphTogglebuttonComponent],
  template: `
    <nph-button severity="primary">Save</nph-button>
    <nph-togglebutton text="Bold" [pressed]="bold()" (nphChange)="bold.set($event.detail.pressed)" />
  `,
})
export class ExampleComponent {
  readonly bold = signal(false);
}
```

An input is a property of the element, with its type, so `strictTemplates` rejects a value the element does not take. An output is an `nph-` event in
camelCase (`nph-change` is `(nphChange)`) with its `detail` typed; a native event such as `click` stays a native event. An input that is not bound writes
nothing, so the default of the element stays. With `addEventListener` on the element, only the events its component declares in
`HTMLElementEventMap` are typed, so use the output.

### Forms

An element that takes part in a form has a control directive, `Nph<Element>ControlDirective`, that answers to `[formField]` (Signal Forms), `formControl`,
`formControlName` and `ngModel`:

```ts
import { Component, computed, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { NphFieldComponent } from '@iatec/nephos-angular/nph-field';
import { NphInputControlDirective } from '@iatec/nephos-angular/nph-input';

@Component({
  selector: 'app-profile',
  imports: [FormField, NphFieldComponent, NphInputControlDirective],
  template: `
    <nph-field label="E-mail" required [error]="message()">
      <nph-input type="email" [formField]="profile.email" />
    </nph-field>
  `,
})
export class ProfileComponent {
  readonly model = signal({ email: '' });
  readonly profile = form(this.model, (path) => required(path.email, { message: 'Enter an e-mail' }));
  readonly message = computed(() => (this.profile.email().touched() ? (this.profile.email().errors()[0]?.message ?? '') : ''));
}
```

`<nph-input formControlName="email" />` and `<nph-input [(ngModel)]="email" name="email" />` use the same control directive. `nph-field` owns `required`, the label and the
message: the control never writes `invalid`, so give the message to `nph-field` from the state of the field. `nph-switch`, `nph-toggle-group` and
`nph-togglebutton` are not form controls: bind them by hand, or use `nph-checkbox` for a choice that goes with a submission. The README of the package lists every control, the
range and group cases and the reset.

### Routes

The native `routerLink`, `routerLinkActive` and `isActive()` are the way to use routes. `nph-card` and `nph-hover-card` take a `routerLink`. `nph-sidebar`, `nph-breadcrumb`
and `nph-navigation-menu` draw their links from data, so turn on `withRouterIntegration()` (above): a click then goes through `router.navigateByUrl`, with guards and resolvers, and the page
does not reload. Add the `nphRouterLinks` attribute to a table for its link cells. Import the component of an element before a `routerLink` on it is created, or the link is
not drawn as a link; the README explains why.

### Toasts and dialogs

```ts
import { inject } from '@angular/core';
import { NphDialogController } from '@iatec/nephos-angular/dialog';
import { NphToastController } from '@iatec/nephos-angular/toast';

const dialog = await inject(NphDialogController).create({ component: EditUser, heading: 'Edit user', data: user });
await dialog.present();
const { data, role } = await dialog.onDidDismiss();

const toast = await inject(NphToastController).create({ description: 'User saved', severity: 'success' });
await toast.present();
```

A dialog needs a close label (`withLabels({ closeLabel })`, `withDialogDefaults` or the options), and a toast needs one too. `nph-dialog` and `nph-toast-region` load when the controller is used.
The options, `canDismiss`, the footer and the result are in the README.

### Load on demand

A component in a `@defer` block, or behind `loadComponent`, brings its elements with it: import the component of the element in that component, and the element is registered when the
block loads, not with the first screen.

### Limits

No server-side rendering or hydration. No alert controller: a destructive confirmation waits for `nph-alert-dialog`. The dialog controller keeps no stack, and the toast controller builds no
queue. The API can still change between release candidates.

### Without the package

The custom elements work in Angular without `@iatec/nephos-angular`. Angular 17 or later, with the application builder (esbuild). Angular does not know the `nph-*`
tags, so the component that uses them opts in to custom elements. Prefer the package: this way has no types for the inputs and the outputs, and no forms or routes integration.

```ts
// src/main.ts: register the components once
import '@iatec/nephos/nph-button';
import '@iatec/nephos/nph-empty';
import '@iatec/nephos/nph-togglebutton';
```

```ts
// A standalone component. Before Angular 19, `standalone: true` is not the default:
// write it. In an NgModule, put `schemas: [CUSTOM_ELEMENTS_SCHEMA]` in the
// `@NgModule` decorator of the module that declares the component instead.
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';

@Component({
  selector: 'app-example',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <nph-button severity="primary">Save</nph-button>
    <nph-togglebutton text="Bold" (nph-change)="onChange($event)"></nph-togglebutton>
  `,
})
export class ExampleComponent {
  onChange(event: Event): void {
    console.log((event as CustomEvent<{ pressed: boolean }>).detail.pressed);
  }
}
```

Load the tokens in `angular.json` as above. `nph-empty` carries its two illustrations inside its own JavaScript, as data URIs. There is nothing to copy: no asset glob in `angular.json`, no base path to set, and an application published in a subdirectory, such as `--base-href /my-app/`, shows them too.
Set a property from the template with `[prop]`: `<nph-togglebutton [text]="label">`
sets the property, `text="..."` sets the attribute. Both work.

## Vue 3

**Typed wrappers (`@iatec/nephos-vue`).** The repository has a Vue package, `packages/vue` (P151), for Vue 3.5 and above. Each element has its own entry
point and its own component: props are typed from the element, an `nph-` event is a listener (`@nph-tab-change`), and every form control takes `v-model`
(`nph-input` and `nph-select` bind `value`, `nph-checkbox` and `nph-switch` bind `checked`, the radios of one `name` share one model). The plugin
`createNephos` and the composables `useNphCompact()`, `useNphToast()` and `useNphDialog()` come from the primary entry point, and `<NphOverlayHost />` renders
the content of the dialogs. The wrappers render the element for you, so do not set `isCustomElement`: a tag the compiler leaves alone gets neither types
nor `v-model`. The package is published to the same feed, under the same `rc` tag and in lockstep with `@iatec/nephos` (the same version and an
exact peer dependency). Set up the registries as in [Install](#install), then run `npm install @iatec/nephos-vue@rc @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons vue`.

```vue
<script setup lang="ts">
import { NphInput } from '@iatec/nephos-vue/nph-input';
import { NphTabs } from '@iatec/nephos-vue/nph-tabs';
import { useNphCompact } from '@iatec/nephos-vue';
import { ref } from 'vue';

const name = ref('Ada');
const compact = useNphCompact();
</script>

<template>
  <NphInput v-model="name" label="Name" />
  <NphTabs @nph-tab-change="console.log($event.detail)" />
  <small v-if="compact">compact</small>
</template>
```

The rest of this section is the way in with no package.

Tell the template compiler that `nph-*` are custom elements, in `vite.config.ts`:

```ts
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    vue({
      template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('nph-') } },
    }),
  ],
});
```

```ts
// src/main.ts
import '@iatec/nephos/tokens.css';
import '@iatec/nephos/nph-button';
import '@iatec/nephos/nph-togglebutton';
```

```vue
<template>
  <nph-button severity="primary">Save</nph-button>
  <nph-togglebutton text="Bold" :pressed="bold" @nph-change="bold = $event.detail.pressed" />
</template>
```

## React

**Typed wrappers (`@iatec/nephos-react`).** The repository has a React package, `packages/react` (P147), that wraps each element with
`@lit/react`: props are typed from the component, and an `nph-` event is a prop (`nph-tab-change` is `onNphTabChange`). Each element has its
own entry point, a native event such as `input` or `change` is a prop too (`onInput`, `onChange`), and the hooks `useNphCompact()` and `useNphAtLeast('md')` read the viewport.
The package is published to the same feed, under the same `rc` tag and in lockstep with `@iatec/nephos` (the same version and an exact peer dependency).
Set up the registries as in [Install](#install), then run `npm install @iatec/nephos-react@rc @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons react react-dom`.

```tsx
import { NphTabs } from '@iatec/nephos-react/nph-tabs';
import { useNphCompact } from '@iatec/nephos-react';

export function Example() {
  const compact = useNphCompact();
  return (
    <>
      <NphTabs onNphTabChange={(event) => console.log(event.detail)} />
      {compact ? <small>compact</small> : null}
    </>
  );
}
```

The rest of this section is the way in with no package.


React 19 supports custom elements: use the tag directly, and a property that is a
string, number or boolean is passed to the element. Importing the component once,
for example in `src/main.tsx`, registers it.

```tsx
import '@iatec/nephos/tokens.css';
import '@iatec/nephos/nph-button';
import '@iatec/nephos/nph-togglebutton';

export function Example() {
  return <nph-button severity="primary">Save</nph-button>;
}
```

TypeScript does not know the tag. Declare it once, with the class of the
component as the type of its props:

```ts
// src/nephos.d.ts
import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type { NphButton } from '@iatec/nephos/nph-button';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'nph-button': DetailedHTMLProps<HTMLAttributes<NphButton>, NphButton> & Partial<Pick<NphButton, 'text' | 'severity' | 'emphasis' | 'size'>>;
    }
  }
}
```

For an event, add a listener from a `ref`, which works in every React version:

```tsx
const ref = useRef<HTMLElement>(null);
useEffect(() => {
  const element = ref.current;
  const onChange = (event: Event) => console.log((event as CustomEvent<{ pressed: boolean }>).detail.pressed);
  element?.addEventListener('nph-change', onChange);
  return () => element?.removeEventListener('nph-change', onChange);
}, []);
```

**React 18 and earlier** pass every property to a custom element as an attribute
string and never as a property, and do not listen to custom events through JSX. A
boolean such as `disabled` or `pressed` needs a `ref` and an assignment
(`element.pressed = true`), and an event needs the listener above. Prefer
React 19.

## Blazor

Blazor serves static files and has no module resolver, so the components are
bundled into one file first. A browser cannot load `@iatec/nephos` straight from
`node_modules` through an import map: `nph-icon` imports the Font Awesome icons
one by one, and Font Awesome publishes each of them as a CommonJS file. A bundler
step turns them into one ES module, once, at build time.

1. In a folder next to the project (for example `Frontend/`), install the package
   and the peers as above, plus `esbuild`, and write the entry with the components
   the application uses:

   ```js
   // Frontend/nephos-entry.js
   import '@iatec/nephos/nph-button';
   import '@iatec/nephos/nph-empty';
   import '@iatec/nephos/nph-label';
   import '@iatec/nephos/nph-togglebutton';
   ```

2. Bundle the components into `wwwroot` and copy the tokens beside them:

   ```bash
   set -e
   npx esbuild Frontend/nephos-entry.js --bundle --format=esm --minify --outfile=wwwroot/js/nephos.js
   cp Frontend/node_modules/@iatec/nephos/dist/tokens.css wwwroot/css/nephos-tokens.css
   cp Frontend/node_modules/@iatec/nephos/dist/scrollbar.css wwwroot/css/nephos-scrollbar.css
   ```

   Run these commands from an MSBuild target, or from your CI, before publishing
   with `dotnet publish`. `nph-empty` carries its two illustrations inside its own
   JavaScript, so esbuild bundles them with it and there is no image file to copy.
   The bundle carries `lit` and the icons: it does not need an import map.
3. Load them once, in `App.razor` (or `wwwroot/index.html` in WebAssembly):

   ```html
   <html lang="en" data-nph-brand="sistemas" data-nph-color-scheme="light">
   <head>
     <link rel="stylesheet" href="css/nephos-tokens.css" />
     <link rel="stylesheet" href="css/nephos-scrollbar.css" />
   </head>
   <body>
     ...
     <script type="module" src="js/nephos.js"></script>
     <script src="js/nephos-interop.js"></script>
   </body>
   ```

4. Use the tags in a `.razor` file. A string attribute works as is:

   ```razor
   <nph-button severity="primary">Save</nph-button>
   ```

   Blazor does not bind a custom element's property or event by itself. For a
   property, or for an event such as `nph-change`, use JavaScript interop with an
   `ElementReference`:

   ```razor
   @implements IAsyncDisposable
   @inject IJSRuntime Js

   <nph-togglebutton @ref="toggle" text="Bold"></nph-togglebutton>

   @code {
       private ElementReference toggle;
       private DotNetObjectReference<Example>? self;
       private IJSObjectReference? subscription;

       protected override async Task OnAfterRenderAsync(bool firstRender)
       {
           if (firstRender)
           {
               self = DotNetObjectReference.Create(this);
               subscription = await Js.InvokeAsync<IJSObjectReference>(
                   "nephos.listen", toggle, "nph-change", self);
           }
       }

       [JSInvokable]
       public void OnPressedChanged(bool pressed) { /* ... */ }

       public async ValueTask DisposeAsync()
       {
           if (subscription is not null)
           {
               try
               {
                   await subscription.InvokeVoidAsync("unsubscribe");
                   await subscription.DisposeAsync();
               }
               catch (JSDisconnectedException)
               {
                   // The circuit is gone: there is no listener left to remove.
               }
           }
           self?.Dispose();
       }
   }
   ```

   `Example` is the name of the component (`Example.razor`). The reference is kept in a
   field and disposed with the component, and the listener is removed, so a component
   that leaves the page leaves nothing behind.

   ```js
   // wwwroot/js/nephos-interop.js (a classic script, loaded before the Blazor script)
   window.nephos = {
     listen: (element, type, handler) => {
       const listener = (e) => handler.invokeMethodAsync('OnPressedChanged', e.detail.pressed);
       element.addEventListener(type, listener);
       return DotNet.createJSObjectReference({
         unsubscribe: () => element.removeEventListener(type, listener),
       });
     },
   };
   ```

## Agent skills
The repository has agent skills in `skills/` (P152): `nephos-choose-component`,
`nephos-design-contract`, `nephos-screen-recipes`, `nephos-code-style` and, for each framework,
`nephos-angular`, `nephos-react` and `nephos-vue`. They stay at the root of the
repository and are **not** in `@iatec/nephos`: the package carries no `skills/`
folder, so do not look for one in `node_modules/@iatec/nephos`. Nothing installs
them for you and no script writes outside the repository.

To use them, take `skills/<name>/` from a clone of the repository **at the tag of
the version of `@iatec/nephos` you use** (for `5.0.0-rc.4`, the tag
`v5.0.0-rc.4`), so the skills describe the components you have installed. Then
link or copy each folder you want into the skills directory of your agent:

```bash
git clone --branch v5.0.0-rc.4 --depth 1 <repository-url> nephos
ln -s "$PWD/nephos/skills/nephos-choose-component" <skills-directory-of-your-agent>/
```

A link follows the clone when you move to a newer tag; a copy does not, so copy
again after you update the package. Whoever changes a component, a block or a
sheet in the repository regenerates the references of the skills
(`npm run generate:skills`) in the same pull request. A consumer that cannot
clone the repository has no other way to get the skills today.
`nephos-code-style` also carries the configuration of Oxfmt (formatter) and Oxlint
(linter) for Angular, React and Vue, in `config/`. Use it only in a project that
has no formatter and no linter of its own; Oxc is a tool of the application, and
this repository does not run it on its own code. The skill says how to install it.

## Checking the package

From a clone of the repository, `npm run build:lib` writes
`packages/web-components/dist/`,
`npm run test:package` checks that every import line above resolves, and
`npm run pack:check` lints the packed tarball. They are the proof that the import
paths in this guide are real.
