/** What `linkNavigation` needs to know about the page. */
export interface LinkNavigationContext {
  /** `location.href` of the page. */
  readonly pageHref: string;
  /** The base path of the application: a path, an address or empty. */
  readonly baseHref: string;
}

/**
 * The address the router must navigate to for a click, or `null` when the browser keeps the click. It follows the rules every router
 * link follows: main button only, no Control, Shift, Alt or Meta, `target` empty or `_self`; and it leaves alone `download`, a
 * disabled link, another origin, `mailto:`, `tel:`, a fragment of the same page and an address outside the base.
 *
 * The anchor is found by `composedPath()`, the first `<a href>` inside the host: the click is composed, so it crosses the shadow
 * root of the element that drew the link.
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
 * The elements that draw `<a href>` from data (`items`, `levels`), where a prop on each link is impossible, so the provider listens to
 * the click on them. A table with link cells opts in with the attribute `data-nph-router-links`. `nph-file-upload-item` never does: its
 * `href` is a file, not a page.
 */
export const ROUTER_LINK_TAGS: ReadonlySet<string> = new Set(['nph-breadcrumb', 'nph-navigation-menu', 'nph-sidebar']);
export const ROUTER_LINKS_ATTRIBUTE = 'data-nph-router-links';

/** The element of the path that draws links from data, or `undefined` when the click is on none. */
export function findLinkHost(event: Event): Element | undefined {
  return event
    .composedPath()
    .find(
      (node): node is Element =>
        node instanceof Element && (ROUTER_LINK_TAGS.has(node.localName) || node.hasAttribute(ROUTER_LINKS_ATTRIBUTE)),
    );
}
