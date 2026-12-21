import { Injectable, signal, type TemplateRef } from '@angular/core';

/**
 * The actions slot of the Shell. A page puts its `nph-footer-action-bar` in a template and gives it here; the Shell draws the template as a
 * direct child of `nph-shell`, so the bar stays at the bottom of the content column while the page scrolls. Outside the frame, as in a test,
 * `hosted` stays `false` and the page draws the template itself.
 */
@Injectable({ providedIn: 'root' })
export class ShellActions {
  /** The template the Shell draws in its `actions` slot, or `null` when the page has no action bar. */
  readonly template = signal<TemplateRef<unknown> | null>(null);
  /** A Shell is on the page and draws `template`. */
  readonly hosted = signal(false);
}
