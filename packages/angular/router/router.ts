/*
 * The `@iatec/nephos-angular/router` entry point (DSA-151, P146 item 8): the native `RouterLink`, `RouterLinkActive` and `isActive()`
 * stay the way to use routes, and this adds what a link drawn from data needs. It registers no element.
 */
export { injectRouterHref, type NphRouterHref, type NphRouterHrefFactory } from './router-href';
export { NphRouterLinks, withRouterIntegration } from './router-links';
