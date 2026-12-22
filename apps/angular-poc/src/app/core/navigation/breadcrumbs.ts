import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, type ActivatedRouteSnapshot } from '@angular/router';
import { injectRouterHref } from '@iatec/nephos-angular/router';
import { filter } from 'rxjs';
import { injectMessages } from '../messages/messages';

/** One level of the trail: the last one is the current page and has no `href`. */
export interface BreadcrumbLevel {
  readonly label: string;
  readonly href?: string;
}

/** The trail of the current page, from the `title` of the routes: the first level is the home, the last one is the page. */
@Injectable({ providedIn: 'root' })
export class Breadcrumbs {
  private readonly router = inject(Router);
  private readonly messages = injectMessages();
  private readonly link = injectRouterHref();
  private readonly navigated = toSignal(this.router.events.pipe(filter((event) => event instanceof NavigationEnd)), { initialValue: null });

  readonly levels = computed<readonly BreadcrumbLevel[]>(() => {
    this.navigated();
    const pages: { label: string; commands: string[] }[] = [];
    let snapshot: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    const segments: string[] = [];
    while (snapshot !== null) {
      segments.push(...snapshot.url.map((segment) => segment.path));
      const title = snapshot.routeConfig?.title === undefined ? undefined : snapshot.title;
      if (title !== undefined) pages.push({ label: title, commands: ['/', ...segments] });
      snapshot = snapshot.firstChild;
    }
    if (pages.length === 0) return [];
    const home: BreadcrumbLevel = { label: this.messages.navigation.home, href: this.link(['/']).href };
    const trail = pages.map((page, index): BreadcrumbLevel =>
      index === pages.length - 1 ? { label: page.label } : { label: page.label, href: this.link(page.commands).href },
    );
    return [home, ...trail];
  });
  /** The title of the current page, the last level of the trail: the Shell reads it to the screen reader after each navigation. */
  readonly title = computed(() => this.levels().at(-1)?.label ?? '');
}
