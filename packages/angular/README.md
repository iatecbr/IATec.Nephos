# @iatec/nephos-angular

Nephos for Angular: the custom elements of [`@iatec/nephos`](../web-components), adapted to Angular (P146).

It is not published yet. The directives, the form controls, `provideNephos` and the router and toast entry points exist; the other controllers and the full guide come in
later tasks (DSA-153 to DSA-160).

## Entry points

Each element has its own entry point, `@iatec/nephos-angular/<tag>`, which exports its directives and registers the element: it
imports `@iatec/nephos/<tag>` and no other element. The primary entry point, `@iatec/nephos-angular`, exports `provideNephos`, its
features and types, and registers no element.

```ts
import { NphButtonDirective } from '@iatec/nephos-angular/nph-button';
import { provideNephos } from '@iatec/nephos-angular';
```

There is no barrel: an application that uses `nph-button` does not load `nph-rich-text-editor` and the editor it bundles.

## `@defer`

A component in a `@defer` block brings its elements with it. Import the directive in that component, in a file of its own, and the
element is registered when the block loads, not with the first screen:

```ts
// notes.ts
import { Component } from '@angular/core';
import { NphTextareaDirective } from '@iatec/nephos-angular/nph-textarea';

@Component({
  selector: 'app-notes',
  imports: [NphTextareaDirective],
  template: `<nph-textarea label="Notes" />`,
})
export class Notes {}
```

```html
@defer (on viewport) {
  <app-notes />
} @placeholder {
  <p>Notes</p>
}
```

A route with `loadComponent` works the same way.

**Define the element before a router directive reads it.** `routerLink` decides once, when it is created, whether its host is a
link: it asks `customElements.get(tag)` whether the element observes `href`. On an element that is not defined yet, it still
navigates on a click, but it writes `tabindex="0"` on the host and never `href`, so the element draws no link and a click with
Ctrl or a middle click does not open a new tab. Importing the directive of the element in the component that uses it, as above, defines
the element before `routerLink` is created. Do not use `routerLink` on an element of the library with `CUSTOM_ELEMENTS_SCHEMA` and
no directive.

## Routes
The native `routerLink`, `routerLinkActive` and `isActive()` stay the way to use routes. `nph-card` and `nph-hover-card` take a
`routerLink`. The pieces that draw `<a href>` from data (`items`, `levels`) cannot take a directive on each link, so the
`@iatec/nephos-angular/router` entry point adds what they need. It registers no element.
```ts
import { provideNephos } from '@iatec/nephos-angular';
import { withRouterIntegration } from '@iatec/nephos-angular/router';

provideNephos(withRouterIntegration());
```
With the feature on, a click on a link of `nph-sidebar`, `nph-breadcrumb` or `nph-navigation-menu` goes through
`router.navigateByUrl`: no page reload, and guards and resolvers run as for a `routerLink`. The directive `NphRouterLinks` does it
and is already on those three elements. Add it by attribute to the tables, for their link cells; never to `nph-file-upload-item`.
```html
<nph-table nphRouterLinks [columns]="columns" [rows]="rows" />
```
It follows the rules of `RouterLink`: it leaves a click with Control, Shift, Alt or Meta, a button other than the main one, a `target`
other than `_self`, `download`, another origin, `mailto:`, `tel:`, a fragment of the same page and an address outside the `<base href>`
to the browser. An error of the navigation goes to the `ErrorHandler`. With `withHashLocation()` it does nothing, since `#/route`
already navigates through the Router.

To write the `href` of an item and to know the current page, use `injectRouterHref()`: it computes the address as `RouterLink` does
(`<base href>` included) and gives the native `isActive()`, created once per item.
```ts
readonly link = injectRouterHref();
readonly reports = this.link(['/reports']);
// <nph-sidebar-item label="Reports" [href]="reports.href" [active]="reports.active()" />
```

## Toasts
`@iatec/nephos-angular/toast` shows a toast in the region of the page, in the format of the toast controller of Ionic. `withToasts()`
mounts one `nph-toast-region` at the start of the body when the application starts (its code is loaded on demand) and gives it the
`toastRegionLabel` of `withLabels`. A toast needs a close label too: give it in `withLabels({ closeLabel })` or in `withToasts({ closeLabel })`.
```ts
import { provideNephos, withLabels } from '@iatec/nephos-angular';
import { withToasts } from '@iatec/nephos-angular/toast';

provideNephos(withLabels({ toastRegionLabel: 'Notifications', closeLabel: 'Close' }), withToasts());
```
```ts
import { NphToastController } from '@iatec/nephos-angular/toast';

const toast = await inject(NphToastController).create({ description: 'Report exported', severity: 'success' });
await toast.present();
const { role } = await toast.onDidDismiss(); // 'close-button', 'timeout', 'escape', 'primary', 'secondary' or what dismiss() was given
```
The options use the names of `nph-notification`: `description` (required), `heading`, `severity`, `emphasis`, `layout`, `action`,
`secondaryAction` (`{ text, handler }`; a handler that returns `false` keeps the toast), `duration`, `timeBar`, `hideClose`, `closeLabel`
and `id`. The text is plain text, never HTML. `update(options)` changes the toast on the same element, so a loading toast can turn into
success or error and the region announces it again. `dismiss(data?, role?)` closes it; the element leaves the page after the exit of the
region, not at once. An error, a loading toast and a toast with an action never close by themselves. The controller builds no queue, no
position and no live region: the region shows three toasts and queues the rest.
