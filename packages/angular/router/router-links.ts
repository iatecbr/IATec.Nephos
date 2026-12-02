import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { Directive, ElementRef, ErrorHandler, inject, InjectionToken, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { makeNephosFeature, type NephosFeature } from '@iatec/nephos-angular';

/** Set by `withRouterIntegration()`. `NphRouterLinks` does nothing while it is absent. */
const NPH_ROUTER_INTEGRATION = new InjectionToken<true>('NPH_ROUTER_INTEGRATION');

/**
 * Turns on `NphRouterLinks` (DSA-151): `provideNephos(withRouterIntegration())`. The directive is already on `nph-sidebar`,
 * `nph-breadcrumb` and `nph-navigation-menu`, and is added by attribute to the tables, but it only acts when the application
 * asks for it here, so an application that does not use the Router never reaches it.
 */
export function withRouterIntegration(): NephosFeature<'router-integration'> {
  return makeNephosFeature('router-integration', [{ provide: NPH_ROUTER_INTEGRATION, useValue: true }]);
}

/** What `linkNavigation` needs to know about the page. */
export interface LinkNavigationContext {
  /** `location.href` of the page. */
  readonly pageHref: string;
  /** The `<base href>`, as `LocationStrategy.getBaseHref()` gives it: a path, an address or empty. */
  readonly baseHref: string;
}

/**
 * The address the Router must navigate to for a click, or `null` when the browser keeps the click. It follows the rules of
 * `RouterLink.onClick` for an anchor: main button only, no Control, Shift, Alt or Meta, `target` empty or `_self`; and it
 * leaves alone `download`, a disabled link, another origin, `mailto:`, `tel:`, a fragment of the same page and an address
 * outside the `<base href>`.
 *
 * The anchor is found by `composedPath()`, the first `<a href>` inside the host: the click is composed, so it crosses the
 * shadow root of the element that drew the link.
 */
export function linkNavigation(event: MouseEvent, host: Element, context: LinkNavigationContext): string | null {
  if (event.defaultPrevented) return null;
  if (event.button !== 0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return null;
  const path = event.composedPath();
  const hostIndex = path.indexOf(host);
  const inside = hostIndex === -1 ? path : path.slice(0, hostIndex);
  const anchor = inside.find(
    (node): node is HTMLAnchorElement => node instanceof Element && node.localName === 'a' && node.hasAttribute('href'),
  );
  if (anchor === undefined) return null;
  const target = anchor.getAttribute('target');
  if (target !== null && target !== '' && target !== '_self') return null;
  if (anchor.hasAttribute('download') || anchor.getAttribute('aria-disabled') === 'true') return null;

  let destination: URL;
  let page: URL;
  try {
    destination = new URL(anchor.href);
    page = new URL(context.pageHref);
  } catch {
    return null;
  }
  /* `mailto:` and `tel:` have no origin to compare, and every other scheme is not an address of the application. */
  if (destination.protocol !== page.protocol || destination.origin !== page.origin) return null;
  /* The same document with a fragment: the browser scrolls to it and loads nothing. */
  if (destination.hash !== '' && destination.pathname === page.pathname && destination.search === page.search) return null;

  /* An empty base is no base: resolved against the page it would be the page itself. */
  const base = context.baseHref === '' ? '' : new URL(context.baseHref, context.pageHref).pathname.replace(/\/+$/, '');
  if (base !== '' && destination.pathname !== base && !destination.pathname.startsWith(`${base}/`)) return null;
  return `${destination.pathname.slice(base.length) || '/'}${destination.search}${destination.hash}`;
}

/**
 * Makes a link that an element draws from data navigate through the Angular Router (DSA-151). A directive on each link is
 * impossible there, so the one seam is the click: native, composed and cancelable. It does what `RouterLink.onClick` does, so
 * guards and resolvers run as for a `routerLink`, and the end of every navigation is `router.navigateByUrl`. An error of the
 * navigation goes to the `ErrorHandler`.
 *
 * The generator applies it to `nph-sidebar`, `nph-breadcrumb` and `nph-navigation-menu`. Add it by attribute, with
 * `nphRouterLinks`, to `nph-table`, `nph-data-table` and `nph-tree-table`, for their link cells. Never add it to
 * `nph-file-upload-item`: its `href` is a file, not a page. It does nothing without `withRouterIntegration()` and with
 * `withHashLocation()`, where `#/route` already navigates through the Router.
 */
@Directive({ selector: '[nphRouterLinks]', host: { '(click)': 'onClick($event)' } })
export class NphRouterLinks {
  private readonly enabled = inject(NPH_ROUTER_INTEGRATION, { optional: true }) === true;
  private readonly host = inject<ElementRef<Element>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  /** The click listener of the host. Called by Angular. */
  onClick(event: MouseEvent): void {
    if (!this.enabled) return;
    const strategy = this.injector.get(LocationStrategy);
    if (strategy instanceof HashLocationStrategy) return;
    const target = linkNavigation(event, this.host, { pageHref: location.href, baseHref: strategy.getBaseHref() });
    if (target === null) return;
    event.preventDefault();
    const errors = this.injector.get(ErrorHandler);
    this.injector
      .get(Router)
      .navigateByUrl(target)
      .catch((error: unknown) => errors.handleError(error));
  }
}
