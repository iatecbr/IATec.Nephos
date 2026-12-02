# @iatec/nephos-angular

Nephos for Angular: the custom elements of [`@iatec/nephos`](../web-components), adapted to Angular (P146).

It is not published yet. The directives, the form controls and `provideNephos` exist; the controllers and the full guide come in
later tasks (DSA-151 to DSA-160).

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
