# @iatec/nephos-angular

Nephos for Angular: the custom elements of `@iatec/nephos`, adapted to Angular (P146). It gives each element typed inputs and outputs, the
integration with Angular Forms, `provideNephos` for the texts and defaults of the application, the integration of the navigation pieces with
the Router, and the toast and dialog controllers. It has no markup, CSS or visual of its own: the elements draw everything, and keyboard, focus and ARIA stay in them.

> **Release candidate.** It is published as `5.0.0-rc.N` under the npm tag `rc` to the private feed `IATec.Community`, in lockstep with
> `@iatec/nephos`: both packages have the same version, and the peer dependency on `@iatec/nephos` is that exact version. The API can still
> change between release candidates.

## Install

Angular 22.3 or later. The package needs the registries and the Font Awesome Pro token of `@iatec/nephos`: put them in the `.npmrc` of your user or in the secret store of your CI,
never in the repository (see `docs/consuming.md` of the repository, "Install").

```bash
npm install @iatec/nephos-angular@rc @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons
```

`@iatec/nephos`, `lit`, the two Font Awesome packages, `@angular/cdk` and `rxjs` are peer dependencies: your application owns their versions, and `@iatec/nephos`
must be the exact version of this package (`rc.1`, `rc.2`, ...). Pin the version you tested. Load the tokens once, in `angular.json`, under
`projects.<app>.architect.build.options`. Font Awesome publishes each icon as a CommonJS file, and the build warns about every one of them: list the two packages in
`allowedCommonJsDependencies` to silence it.

```json
"allowedCommonJsDependencies": ["@fortawesome/pro-light-svg-icons", "@fortawesome/pro-solid-svg-icons"],
"styles": [
  "node_modules/@iatec/nephos/dist/tokens.css",
  "node_modules/@iatec/nephos/dist/scrollbar.css",
  "src/styles.css"
]
```

`data-nph-brand` and `data-nph-color-scheme` on the root element choose the brand and the color scheme, as in `docs/consuming.md`.

## Configure

`provideNephos(...features)` takes its features the way `provideRouter` takes its own. The components write no word of their own, so the application gives the
texts the services need, already localized. A feature given twice throws.

```ts
// app.config.ts
import { provideRouter } from '@angular/router';
import { provideNephos, withLabels } from '@iatec/nephos-angular';
import { withDialogDefaults } from '@iatec/nephos-angular/dialog';
import { withRouterIntegration } from '@iatec/nephos-angular/router';
import { withToasts } from '@iatec/nephos-angular/toast';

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

Each feature lives in the entry point of its service, so an application that does not use the service does not load its code. A service called without the
feature that configures it fails in development with a message that names what is missing.

## Entry points

Each element has its own entry point, `@iatec/nephos-angular/<tag>`, which exports its component and registers the element: it
imports `@iatec/nephos/<tag>` and no other element. The primary entry point, `@iatec/nephos-angular`, exports `provideNephos`, `withLabels`,
`NphPlatform` and types, and registers no element. The services have their own: `/router`, `/toast` and `/dialog`.

```ts
import { NphButtonComponent } from '@iatec/nephos-angular/nph-button';
import { provideNephos } from '@iatec/nephos-angular';
```

## Elements

Import the component of the element in the component that uses it. It gives the inputs and the outputs, and it registers the element:

```ts
import { Component, signal } from '@angular/core';
import { NphButtonComponent } from '@iatec/nephos-angular/nph-button';
import { NphTogglebuttonComponent } from '@iatec/nephos-angular/nph-togglebutton';

@Component({
  selector: 'app-example',
  imports: [NphButtonComponent, NphTogglebuttonComponent],
  template: `
    <nph-button severity="primary" [loading]="saving()">Save</nph-button>
    <nph-togglebutton text="Bold" [pressed]="bold()" (nphChange)="bold.set($event.detail.pressed)" />
  `,
})
export class Example {
  readonly saving = signal(false);
  readonly bold = signal(false);
}
```

- **Inputs** are the properties of the element, with its types: `strictTemplates` rejects a value the element does not take. A boolean input
  accepts the attribute with no value (`<nph-button disabled />`). An input that is not bound writes nothing, so the default of the element and a static
  attribute stay. The value reaches the element when Angular binds it, with no signal and no `effect` in between, and reading the input on the instance
  (`#save="nphButton"`, then `save.severity`) gives the property of the element.
- **Outputs** are the `nph-` events, in camelCase: `nph-change` is `(nphChange)`, and `$event` is the `CustomEvent` with its `detail` typed. A native event
  (`click`, `change`, `input`) stays a native event: `(click)` and `(change)` listen to it as on any element.
- **`exportAs`** is the name of the element in camelCase (`#toggle="nphTogglebutton"`), and `element` gives the custom element itself.
- There is **no barrel**: an application that uses `nph-button` does not load the rich text editor and the Lexical it bundles.
- The elements are used with no `CUSTOM_ELEMENTS_SCHEMA`: the components declare their tags.

## Forms

An element that takes part in a form has a **control** directive, `Nph<Element>ControlDirective`, in the entry point of the element. It answers to
`[formField]` (Signal Forms), `formControl`, `formControlName` and `ngModel`; with none of them the plain component applies. Import the control, and
the forms directive that goes with it:

```ts
import { FormField, form, required } from '@angular/forms/signals';
import { NphFieldComponent } from '@iatec/nephos-angular/nph-field';
import { NphInputControlDirective } from '@iatec/nephos-angular/nph-input';

@Component({
  imports: [FormField, NphFieldComponent, NphInputControlDirective],
  template: `
    <nph-field label="E-mail" required [error]="firstError()">
      <nph-input type="email" [formField]="profile.email" />
    </nph-field>
  `,
})
export class Profile {
  readonly model = signal({ email: '' });
  readonly profile = form(this.model, (path) => required(path.email, { message: 'Enter an e-mail' }));
  readonly firstError = computed(() => this.profile.email().errors()[0]?.message ?? '');
}
```

```html
<!-- Reactive forms and template-driven forms use the same control directive -->
<nph-input formControlName="email" />
<nph-input [(ngModel)]="email" name="email" />
```

- **Elements with a control:** `nph-input`, `nph-textarea`, `nph-input-otp`, `nph-select`, `nph-combobox`, `nph-multi-combobox`, `nph-tree-select`, `nph-checkbox`,
  `nph-radio` (a group, see below), `nph-rich-option`, `nph-slider`, `nph-date-picker` and `nph-rich-text-editor`.
- **The value** rises on `input` when the element fires it and on `change` otherwise, so validation and `dirty` follow what the person types, not the blur. `touched` comes from
  `focusout`. `nph-checkbox` keeps `checked` as the model, and the `value` it submits is the input `submitValue`.
- **Range.** `nph-slider` and `nph-date-picker` hold a number or a string in `single` mode and `{ start, end }` in `range` mode, by the `mode` of the element.
  `nph-multi-combobox` and `nph-tree-select` in `multiple` mode hold a list; the element returns a new copy on every read, so compare by content.
- **A group of radios** is a directive on the container: `<div nphRadioGroup [formField]="form.plan">` with `nph-radio` inside; the value is the `value` of the checked radio, and `disabled` reaches every radio.
- **`nph-field` owns `required`, `label` and the message.** The control declares no `invalid` and no `required`, and writes neither: give the message to `nph-field` through `error`, from
  the state of the field, and the field marks the control as invalid. The application chooses when an error shows (after `touched`, after a save).
- **`min` and `max`** of `nph-slider` and `nph-date-picker` come from the rules `min()` and `max()` of the field with `[formField]`, and are plain inputs with the other three.
- **Reset.** With `formControl`, `formControlName` and `ngModel`, `reset()` of the form reaches the element. With `[formField]`, `field.reset()` does, and a `reset` event of the native
  form reads the element again.
- **Not controls:** `nph-switch`, `nph-toggle-group` and `nph-togglebutton` get no control. Bind `checked`, `value` or `pressed` and the output of the element by hand. A choice that goes with
  a submission is `nph-checkbox`.

## `@defer`

A component in a `@defer` block brings its elements with it. Import the component of the element in that component, in a file of its own, and the
element is registered when the block loads, not with the first screen:

```ts
// notes.ts
import { Component } from '@angular/core';
import { NphTextareaComponent } from '@iatec/nephos-angular/nph-textarea';

@Component({
  selector: 'app-notes',
  imports: [NphTextareaComponent],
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
Ctrl or a middle click does not open a new tab. Importing the component of the element in the component that uses it, as above, defines
the element before `routerLink` is created. Do not use `routerLink` on an element of the library with `CUSTOM_ELEMENTS_SCHEMA` and
no component.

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

## Dialogs
`@iatec/nephos-angular/dialog` opens `nph-dialog` from a component or a template, in the format of the modal controller of Ionic, with
the data and the result of the dialog of Material. The window, the veil, the inert page and the focus rule stay with the component; the
controller renders the content, passes the data, returns the result and removes the dialog after the exit. `nph-dialog` is loaded when
`create()` runs. A dialog needs a close label: give it in `withLabels({ closeLabel })`, in `withDialogDefaults({ closeLabel })` or in the
options.
```ts
import { NphDialogController } from '@iatec/nephos-angular/dialog';

const dialog = await inject(NphDialogController).create({ component: EditUser, heading: 'Edit user', data: user });
await dialog.present(); // opens when the content is rendered, so the focus rule finds the fields
const { data, role } = await dialog.onDidDismiss(); // role: 'escape', 'close-button', 'backdrop' or what dismiss() was given
```
```ts
@Component({ imports: [NphDialogFooter, NphDialogClose], template: `
  <input [value]="user.name" />
  <ng-template nphDialogFooter>
    <nph-button [nphDialogClose]="undefined">Cancel</nph-button>
    <nph-button [nphDialogClose]="user">Save</nph-button>
  </ng-template>` })
class EditUser { readonly user = inject(NPH_DIALOG_DATA) as User; }
```
- **Content.** `component` with `componentProps` (written with `setInput`; a name that is not an `input()` fails in development) and
  `bindings` (`inputBinding()`), or `template`, whose context has `$implicit` (the `data`) and `dialog` (the overlay). Inside the content,
  `NPH_DIALOG_DATA` and `injectNphDialogOverlay()` give the data and the overlay.
- **Footer.** `<ng-template nphDialogFooter>` renders in the `footer` slot, which takes only direct children of the dialog: the secondary
  action first, the primary one last. `[nphDialogClose]="value"` closes the dialog with the value as `data` and the role `close`.
- **Options.** The names of the properties of `nph-dialog`: `heading`, `description`, `size`, `status`, `closeLabel`, `hideClose`,
  `headerSeparator`, `footerSeparator` and `closeOnBackdrop`, which is off by default, so it is not the `backdropDismiss` of Ionic. Set the
  defaults of the application with `provideNephos(withDialogDefaults({ size: 'sm' }))`.
- **`canDismiss`.** `false`, or a function (it may answer later) that gets what asked: `escape`, `close-button` or `backdrop`. The
  `nph-close` is canceled on the spot and, when the answer is yes, the controller closes the dialog by code. `dismiss()` never asks. The
  browser may refuse to hold a repeated Esc with no new activation by the person: the event is then not cancelable and the dialog closes,
  as the sheet of `nph-dialog` says.
- **The result.** `onWillDismiss()` resolves when the dialog begins to close, `onDidDismiss()` when it is gone, and `afterClosed()` is an
  observable of the `data`. The exit duration is read from `--nph-motion-exit-duration`, or `--nph-motion-reduced-duration` with reduced motion.
- **The controller.** `dismiss(data?, role?, id?)`, `getTop()`, `closeAll()`, `opened` (a signal) and `afterAllClosed`. It keeps no stack: a
  second dialog opens over the first and the controller warns in development. When the `injector` given to `create` is destroyed, the dialog
  closes. A destructive confirmation is not a dialog: it waits for `nph-alert-dialog`.

## Limits

- **No server-side rendering or hydration.** The package was proved in an application that renders in the browser; the elements are defined in the browser.
- **No alert controller.** A destructive confirmation is not a dialog (the sheet of `nph-dialog` says so): there is no `NphAlertController` until `nph-alert-dialog` exists.
  The proof application confirms moving rows to the trash with `nph-popconfirm`.
- **Dialog and toast.** The dialog controller keeps no stack and `[(open)]` with `model()` is not offered; the toast controller builds no queue, position or live region (the region does).
- **Events.** The outputs are typed by the package. With `addEventListener` on the element, only the events that the component declares in `HTMLElementEventMap` are typed; the
  others are `Event` and need a cast. Prefer the output.
- **Navigation.** The cancelable `nph-navigate` event on the pieces that draw `href` does not exist; `NphRouterLinks` listens to the click instead.
- **Form controls.** `nph-switch`, `nph-toggle-group` and `nph-togglebutton` are not form controls. The form controls were proved on Angular 22.3, the floor of the peer range.
- **No test harnesses, no custom animation, no sheet or card of Ionic.**
- **Two registries.** The package, `@iatec/nephos` and the Font Awesome Pro packages come from different registries, and each install needs its token.
