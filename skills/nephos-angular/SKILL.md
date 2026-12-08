---
name: nephos-angular
description: Use when writing or reviewing Angular 22.3 or later code that uses Nephos components: installing the packages and the Font Awesome Pro token, loading the tokens in angular.json, provideNephos and its features, importing the directive of an element, typed inputs and outputs such as (nphChange), forms with Signal Forms, formControl, formControlName or ngModel, nph-field errors, routes and nphRouterLinks, dialog and toast controllers, @defer, or using the elements with no package.
---

# Nephos in Angular

Answer in the language of the person you are talking to. This text is in English; code, tags and names stay as written.

This skill is the binding of `@iatec/nephos-angular` to Angular. It copies the README of the package (`packages/angular/README.md`) and `docs/consuming.md`, and adds nothing to them. It does not choose a component (use the skill `nephos-choose-component`) and does not choose tokens (use `nephos-design-contract`). [references/elements.md](references/elements.md) maps every tag to its directive, its outputs and its control directive: read it before you write an import, an output or a form binding. A name that is not there does not exist.

## Status of the package

The package is a release candidate: it is published as `5.0.0-rc.N` under the npm tag `rc` to the private feed `IATec.Community`, in lockstep with `@iatec/nephos` (the same version, and an exact peer dependency). The API can change between release candidates, so pin the version you tested. Without the package, see the last section.

## Install

Angular 22.3 or later. The packages come from two registries and each needs a token: the Azure Artifacts feed `IATec.Community` and Font Awesome Pro. Put both tokens in the `.npmrc` of your user or in the secret store of the CI. Never write a token in the repository and never commit an `.npmrc` that has one.

```bash
npm install @iatec/nephos-angular@rc @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons @angular/cdk rxjs
```

`@iatec/nephos`, `lit`, the two Font Awesome packages, `@angular/cdk` and `rxjs` are peer dependencies. Load the tokens once, in `angular.json`, under `projects.<app>.architect.build.options`, and silence the CommonJS warning of Font Awesome:

```json
"allowedCommonJsDependencies": ["@fortawesome/pro-light-svg-icons", "@fortawesome/pro-solid-svg-icons"],
"styles": [
  "node_modules/@iatec/nephos/dist/tokens.css",
  "node_modules/@iatec/nephos/dist/scrollbar.css",
  "src/styles.css"
]
```

`data-nph-brand` and `data-nph-color-scheme` on the root element choose the brand and the color scheme (see `nephos-design-contract`).

## Configure: `provideNephos`

The components write no word of their own, so the application gives the texts the services need. A feature given twice throws, and a service used without its feature fails in development with a message that names what is missing. Each feature lives in the entry point of its service.

```ts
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

## Elements: one entry point and one directive per element

Import the directive of the element, from `@iatec/nephos-angular/<tag>`, in the component that uses it. It registers the element and gives typed inputs and outputs. There is no barrel, and the component needs no `CUSTOM_ELEMENTS_SCHEMA`: with the package, never add it.

```ts
import { NphButtonDirective } from '@iatec/nephos-angular/nph-button';
import { NphTogglebuttonDirective } from '@iatec/nephos-angular/nph-togglebutton';

@Component({
  selector: 'app-example',
  imports: [NphButtonDirective, NphTogglebuttonDirective],
  template: `
    <nph-button severity="primary" [loading]="saving()">Save</nph-button>
    <nph-togglebutton text="Bold" [pressed]="bold()" (nphChange)="bold.set($event.detail.pressed)" />
  `,
})
export class Example {}
```

- An input is a property of the element, with its type, and `strictTemplates` rejects a value the element does not take. A boolean input accepts the attribute with no value. An input that is not bound writes nothing, so the default of the element stays.
- An output is the `nph-` event in camelCase: `nph-change` is `(nphChange)`, and `$event` is the `CustomEvent` with its `detail` typed. A native event (`click`, `change`, `input`) stays a native event.
- The text of `nph-button` is its content, as the sheet asks (`<nph-button>Save</nph-button>`). Elsewhere the visible text is an attribute, such as `text` or `heading`.
- `exportAs` is the name of the element in camelCase (`#toggle="nphTogglebutton"`), and `element` gives the custom element.

## Forms

An element that takes part in a form has a control directive, `Nph<Element>ControlDirective`, in the entry point of the element. It answers to `[formField]` (Signal Forms), `formControl`, `formControlName` and `ngModel`. The elements that have one are in the control column of the reference.

```ts
import { FormField, form, required } from '@angular/forms/signals';
import { NphFieldDirective } from '@iatec/nephos-angular/nph-field';
import { NphInputControlDirective } from '@iatec/nephos-angular/nph-input';

@Component({
  imports: [FormField, NphFieldDirective, NphInputControlDirective],
  template: `
    <nph-field label="E-mail" required [error]="message()">
      <nph-input type="email" [formField]="profile.email" />
    </nph-field>
  `,
})
export class Profile {}
```

`<nph-input formControlName="email" />` and `<nph-input [(ngModel)]="email" name="email" />` use the same directive.

- **`nph-field` owns `required`, the label and the message.** The control never writes `invalid` or `required`: give the message to `nph-field` through `error`, from the state of the field. The application decides when an error shows, after `touched` or after a save.
- The value rises on `input` when the element fires it and on `change` otherwise. `nph-checkbox` keeps `checked` as the model, and the value it submits is the input `submitValue`.
- `nph-slider` and `nph-date-picker` hold one value in `single` mode and `{ start, end }` in `range` mode. `nph-multi-combobox` and `nph-tree-select` in `multiple` mode hold a list, and the element returns a new copy on every read.
- A group of radios is a directive on the container: `<div nphRadioGroup [formField]="form.plan">` with `nph-radio` inside.
- `nph-switch`, `nph-toggle-group` and `nph-togglebutton` are not form controls: bind `checked`, `value` or `pressed` and the output by hand. A choice that goes with a submission is `nph-checkbox`.

## Routes

Use the native `routerLink`, `routerLinkActive` and `isActive()`. `nph-card` and `nph-hover-card` take a `routerLink`. `nph-sidebar`, `nph-breadcrumb` and `nph-navigation-menu` draw their links from data, so turn on `withRouterIntegration()`: a click goes through `router.navigateByUrl`, with guards and resolvers, and the page does not reload. Add the attribute `nphRouterLinks` to a table for its link cells, and never to `nph-file-upload-item`. `injectRouterHref()` gives the `href` and the active state of an item. Import the directive of the element before a `routerLink` on it is created, or the link is not drawn as a link.

## Toasts and dialogs

A toast and a dialog each need a close label, from `withLabels({ closeLabel })` or from the options of the feature.

```ts
import { NphDialogController } from '@iatec/nephos-angular/dialog';
import { NphToastController } from '@iatec/nephos-angular/toast';

const dialog = await inject(NphDialogController).create({ component: EditUser, heading: 'Edit user', data: user });
await dialog.present();
const { data, role } = await dialog.onDidDismiss();

const toast = await inject(NphToastController).create({ description: 'User saved', severity: 'success' });
await toast.present();
```

The content of a dialog is a component. Its buttons go in the footer through `<ng-template nphDialogFooter>`, and `[nphDialogClose]` is an input of the directive `NphDialogClose`, not of the button: import `NphDialogFooter`, `NphDialogClose` and `NPH_DIALOG_DATA` from `@iatec/nephos-angular/dialog`, and put `[nphDialogClose]` inside that template.

```ts
import { NPH_DIALOG_DATA, NphDialogClose, NphDialogFooter } from '@iatec/nephos-angular/dialog';
import { NphButtonDirective } from '@iatec/nephos-angular/nph-button';

@Component({
  selector: 'app-edit-user',
  imports: [NphButtonDirective, NphDialogFooter, NphDialogClose],
  template: `
    <p>{{ user.name }}</p>
    <ng-template nphDialogFooter>
      <nph-button [nphDialogClose]="undefined">Cancel</nph-button>
      <nph-button severity="primary" [nphDialogClose]="user">Save</nph-button>
    </ng-template>`,
})
export class EditUser {
  readonly user = inject(NPH_DIALOG_DATA) as User;
}
```

The toast options use the names of `nph-notification` (`description`, `heading`, `severity`, `emphasis`, `action`, `duration`), and its text is plain text, never HTML. In a dialog, `NPH_DIALOG_DATA` gives the data, `<ng-template nphDialogFooter>` fills the footer, `[nphDialogClose]="value"` closes it with a result, and `canDismiss` can refuse a close. The full options are in the README of the package.

## The viewport

`NphPlatform`, from the primary entry point, reads the viewport as signals (`packages/angular/src/platform/platform.ts`). `compact` is `true` below `md`, where the components switch to their compact layout, and it is the state to read: never write a media query by hand. `atLeast('lg')` is `true` from the breakpoint up, and `matches(query)` is the signal of any media query.

```ts
import { NphPlatform } from '@iatec/nephos-angular';

export class Bar {
  readonly compact = inject(NphPlatform).compact;
}
```

## Load on demand

A component in a `@defer` block, or behind `loadComponent`, brings its elements with it: import the directive in that component, in a file of its own, and the element is registered when the block loads, not with the first screen.

## Limits

- No server-side rendering or hydration.
- No alert controller. A destructive confirmation is not a dialog: use `nph-popconfirm` for a light one, and `nph-dialog` with a danger button for a serious one, because `nph-alert-dialog` does not exist yet.
- The dialog controller keeps no stack, and the toast controller builds no queue or position; the region does.
- With `addEventListener`, only the events a component declares in `HTMLElementEventMap` are typed. Prefer the output.
- `nph-switch`, `nph-toggle-group` and `nph-togglebutton` are not form controls.

## Without the package

The elements work in Angular 17 or later, with the application builder, without `@iatec/nephos-angular`. Prefer the package: this way has no types for inputs and outputs, and no forms or routes integration. Register each element with `import '@iatec/nephos/nph-button';`, put `schemas: [CUSTOM_ELEMENTS_SCHEMA]` in the component, set a property with `[prop]` and listen to an event with `(nph-change)`, which gives an `Event` that needs a cast to `CustomEvent`. Load the tokens in `angular.json` as above.
