import { BreakpointObserver } from '@angular/cdk/layout';
import { Injectable, Injector, inject, type Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { NPH_BREAKPOINTS, type NphBreakpoint } from './breakpoints';

/**
 * The compact screen, below `md`: the same query `nph-dialog` and `nph-toast-region` write in their CSS to stack the
 * buttons and to take the base of the screen.
 */
export const NPH_COMPACT_QUERY = `(width < ${NPH_BREAKPOINTS.md})`;

/** The viewport, as signals. */
@Injectable({ providedIn: 'root' })
export class NphPlatform {
  private readonly observer = inject(BreakpointObserver);
  private readonly injector = inject(Injector);
  private readonly queries = new Map<string, Signal<boolean>>();

  /** True below `md`, where the components switch to their compact layout. */
  readonly compact: Signal<boolean> = this.matches(NPH_COMPACT_QUERY);

  /** True from the breakpoint up: `atLeast('lg')` is `(width >= 64rem)`. */
  atLeast(breakpoint: NphBreakpoint): Signal<boolean> {
    return this.matches(`(width >= ${NPH_BREAKPOINTS[breakpoint]})`);
  }

  /** Whether a media query matches, as a signal; one signal per query. */
  matches(query: string): Signal<boolean> {
    let signal = this.queries.get(query);
    if (signal === undefined) {
      signal = toSignal(this.observer.observe(query).pipe(map((state) => state.matches)), {
        initialValue: this.observer.isMatched(query),
        injector: this.injector,
      });
      this.queries.set(query, signal);
    }
    return signal;
  }
}
