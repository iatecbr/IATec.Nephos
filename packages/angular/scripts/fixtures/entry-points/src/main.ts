/**
 * The entry points of the package in a production build (DSA-149). An application that uses two elements, a route that is loaded
 * on demand and a `@defer` block, all through `@iatec/nephos-angular/<tag>`:
 *
 * - `nph-button` is used by the root component, and `nph-badge` is only imported for its side effect, with no binding;
 * - `nph-dialog` appears as a type only: nothing registers it;
 * - the route `/form` loads a component that uses `nph-input`;
 * - the block `@defer (when notes())` loads a component that uses `nph-textarea`.
 *
 * `scripts/test-entry-points.mjs` reads what is registered on `window.__state()` and drives `window.__go()` and `window.__notes()`.
 */
import { Component, inject, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, Router, RouterOutlet, withHashLocation } from '@angular/router';
import '@iatec/nephos-angular/nph-badge';
import { NphButtonDirective } from '@iatec/nephos-angular/nph-button';
import type { NphDialogDirective } from '@iatec/nephos-angular/nph-dialog';
import { Notes } from './notes';

/** Only the type of the directive is named: the entry point of `nph-dialog` is not loaded, and nothing registers it. */
export type DialogTypeOnly = NphDialogDirective;

@Component({
  selector: 'app-root',
  imports: [NphButtonDirective, Notes, RouterOutlet],
  template: `
    <nph-button text="Save" />
    @defer (when notes()) {
      <app-notes />
    }
    <router-outlet />
  `,
})
class Root {
  readonly notes = signal(false);
  readonly router = inject(Router);
  constructor() {
    const w = window as unknown as Record<string, unknown>;
    w['__go'] = () => this.router.navigateByUrl('/form');
    w['__notes'] = () => this.notes.set(true);
  }
}

/** The tags of the library that the page has registered, whatever loaded them. */
const defined = (): string[] => {
  const tags = (window as unknown as { __tags: string[] }).__tags;
  return tags.filter((tag) => customElements.get(tag) !== undefined);
};

bootstrapApplication(Root, {
  providers: [
    provideRouter(
      [{ path: 'form', loadComponent: () => import('./form').then((module) => module.Form) }],
      withHashLocation(),
    ),
  ],
})
  .then((app) => app.whenStable())
  .then(() => {
    (window as unknown as Record<string, unknown>)['__state'] = defined;
    (window as unknown as Record<string, unknown>)['__ready'] = true;
  });
