import { LocationStrategy } from '@angular/common';
import { inject, type Signal } from '@angular/core';
import { ActivatedRoute, isActive, Router, type UrlCreationOptions, type UrlTree } from '@angular/router';

/** The address of one link written in data. */
export interface NphRouterHref {
  /** The value for the `href` of an item: the same one `RouterLink` writes, with the `<base href>` applied. */
  readonly href: string;
  /** The tree of the address. */
  readonly urlTree: UrlTree;
  /**
   * Whether the router is on this address, from the native `isActive()` with its default options (path and query by subset;
   * matrix parameters and fragment ignored). Create it once per item, not on every change detection.
   */
  readonly active: Signal<boolean>;
}

/** `commands` as `routerLink` takes them; `relativeTo` defaults to the route of the injection context, as in `RouterLink`. */
export type NphRouterHrefFactory = (commands: string | readonly unknown[], options?: UrlCreationOptions) => NphRouterHref;

/**
 * The same computation as `RouterLink` (`createUrlTree`, `serializeUrl`, `prepareExternalUrl`), for an `href` written in the
 * `items` or `levels` of an element, so it respects a `<base href>` and the current page comes from the native `isActive()`.
 * Call it in an injection context and keep the returned function.
 *
 * ```ts
 * readonly link = injectRouterHref();
 * readonly reports = this.link(['/reports']);
 * // <nph-sidebar-item [href]="reports.href" [active]="reports.active()" />
 * ```
 */
export function injectRouterHref(): NphRouterHrefFactory {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const strategy = inject(LocationStrategy);
  return (commands, options) => {
    const urlTree = router.createUrlTree(Array.isArray(commands) ? commands : [commands], {
      ...options,
      relativeTo: options?.relativeTo !== undefined ? options.relativeTo : route,
    });
    return {
      href: strategy.prepareExternalUrl(router.serializeUrl(urlTree)),
      urlTree,
      active: isActive(urlTree, router),
    };
  };
}
