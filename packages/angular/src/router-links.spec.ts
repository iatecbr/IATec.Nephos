/**
 * The links that the navigation pieces draw from data go through the Angular Router (DSA-151): `NphRouterLinks` follows the rules
 * of `RouterLink.onClick`, `withRouterIntegration()` turns it on, and `injectRouterHref()` is the computation of `RouterLink`.
 *
 * A click on a link would navigate the page of the test runner, so a listener on the document records whether the click arrived
 * canceled (the Router took it) and cancels it for good.
 */
import { APP_BASE_HREF, HashLocationStrategy, LocationStrategy } from '@angular/common';
import { MockLocationStrategy, provideLocationMocks } from '@angular/common/testing';
import { Component, ErrorHandler, viewChild, type DebugElement, type ElementRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterLink, RouterLinkActive, withHashLocation, type Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideNephos } from '@iatec/nephos-angular';
import type { NphBreadcrumb } from '@iatec/nephos/nph-breadcrumb';
import type { NphDropdownMenu } from '@iatec/nephos/nph-dropdown-menu';
import type { NphSidebarItem } from '@iatec/nephos/nph-sidebar-item';
import type { NphTable, NphTableRow } from '@iatec/nephos/nph-table';
import { NphBreadcrumbDirective } from '../nph-breadcrumb/nph-breadcrumb.directive';
import { NphDataTableDirective } from '../nph-data-table/nph-data-table.directive';
import { NphFileUploadItemDirective } from '../nph-file-upload-item/nph-file-upload-item.directive';
import { NphNavigationMenuDirective } from '../nph-navigation-menu/nph-navigation-menu.directive';
import { NphSidebarDirective } from '../nph-sidebar/nph-sidebar.directive';
import { NphSidebarItemDirective } from '../nph-sidebar-item/nph-sidebar-item.directive';
import { NphTableDirective } from '../nph-table/nph-table.directive';
import { NphTreeTableDirective } from '../nph-tree-table/nph-tree-table.directive';
import { injectRouterHref, NphRouterLinks, withRouterIntegration } from '../router/router';
import { linkNavigation } from '../router/router-links';

@Component({ template: '' })
class Page {}

@Component({ template: '' })
class Blocked {}

const ROUTES: Routes = [
  { path: 'reports', component: Page },
  { path: 'other', component: Page },
  { path: 'blocked', component: Blocked, canActivate: [() => false] },
  {
    path: 'broken',
    component: Blocked,
    canActivate: [
      () => {
        throw new Error('the guard failed');
      },
    ],
  },
  { path: '**', component: Page },
];

/** An element with a shadow root that draws its own links, as the pieces of the library do. */
@Component({
  imports: [NphRouterLinks],
  template: `<div nphRouterLinks #host></div>`,
})
class Plain {
  readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
}

interface Clicked {
  /** The click reached the document already canceled: the Router took it. */
  readonly handled: boolean;
}

function click(target: Element, init: MouseEventInit = {}): Clicked {
  let handled = false;
  const last = (event: Event): void => {
    handled = event.defaultPrevented;
    event.preventDefault();
  };
  document.addEventListener('click', last);
  try {
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, cancelable: true, button: 0, ...init }));
  } finally {
    document.removeEventListener('click', last);
  }
  return { handled };
}

async function settle(): Promise<void> {
  await TestBed.inject(Router).navigateByUrl(TestBed.inject(Router).url).catch(() => undefined);
}

describe('NphRouterLinks', () => {
  async function setup(attributes: string, providers: unknown[] = []) {
    TestBed.configureTestingModule({
      providers: [provideRouter(ROUTES), provideLocationMocks(), provideNephos(withRouterIntegration()), ...(providers as [])],
    });
    const harness = await RouterTestingHarness.create();
    const fixture = TestBed.createComponent(Plain);
    fixture.detectChanges();
    const root = fixture.componentInstance.host().nativeElement.attachShadow({ mode: 'open' });
    root.innerHTML = `<a id="link" href="/reports" ${attributes}>Reports</a>`;
    const anchor = root.querySelector('a') as HTMLAnchorElement;
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigateByUrl');
    return { harness, fixture, root, anchor, router, navigate };
  }

  it('navigates a plain click through router.navigateByUrl, with no page reload', async () => {
    const { anchor, router, navigate } = await setup('');
    expect(click(anchor).handled).toBe(true);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/reports');
    await TestBed.inject(Router).navigateByUrl('/reports');
    expect(router.url).toBe('/reports');
  });

  it('keeps the query and the fragment of the address', async () => {
    const { anchor, navigate } = await setup('');
    anchor.setAttribute('href', '/reports?page=2#top');
    expect(click(anchor).handled).toBe(true);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/reports?page=2#top');
  });

  it.each([
    ['Control', { ctrlKey: true }],
    ['Shift', { shiftKey: true }],
    ['Alt', { altKey: true }],
    ['Meta', { metaKey: true }],
    ['the middle button', { button: 1 }],
    ['the right button', { button: 2 }],
  ])('leaves the browser alone on %s', async (_name, init) => {
    const { anchor, navigate } = await setup('');
    expect(click(anchor, init).handled).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it.each([
    ['target="_blank"', 'target="_blank"'],
    ['download', 'download'],
    ['a disabled link', 'aria-disabled="true"'],
  ])('leaves the browser alone for %s', async (_name, attributes) => {
    const { anchor, navigate } = await setup(attributes);
    expect(click(anchor).handled).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('navigates a link with target="_self" or an empty target', async () => {
    const { anchor, navigate } = await setup('target="_self"');
    expect(click(anchor).handled).toBe(true);
    anchor.setAttribute('target', '');
    expect(click(anchor).handled).toBe(true);
    expect(navigate).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['an external link', 'https://example.com/reports'],
    ['mailto:', 'mailto:team@example.com'],
    ['tel:', 'tel:+5511999999999'],
    ['a fragment of the same page', '#details'],
  ])('leaves the browser alone for %s', async (_name, href) => {
    const { anchor, navigate } = await setup('');
    anchor.setAttribute('href', href);
    expect(click(anchor).handled).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does not navigate a second time when the click was already canceled', async () => {
    const { anchor, navigate } = await setup('');
    anchor.addEventListener('click', (event) => event.preventDefault());
    click(anchor);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('finds the first link of the click, and none outside the host', async () => {
    const { root, navigate, fixture } = await setup('');
    root.innerHTML = '<a href="/other"><span id="inner">Other</span></a>';
    expect(click(root.querySelector('#inner') as Element).handled).toBe(true);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/other');
    navigate.mockClear();
    const around = document.createElement('a');
    around.setAttribute('href', '/reports');
    document.body.append(around);
    around.append(fixture.componentInstance.host().nativeElement);
    expect(click(root.querySelector('#inner') as Element).handled).toBe(true);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/other');
    around.remove();
  });

  it('ignores a click that is not on a link', async () => {
    const { root, navigate } = await setup('');
    root.innerHTML = '<button id="plain">No link</button>';
    expect(click(root.querySelector('button') as Element).handled).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('removes the <base href> and leaves alone an address outside it', async () => {
    class Based extends MockLocationStrategy {
      override getBaseHref(): string {
        return '/app/';
      }
    }
    const { anchor, navigate } = await setup('', [{ provide: LocationStrategy, useClass: Based }]);
    anchor.setAttribute('href', '/app/reports?page=2');
    expect(click(anchor).handled).toBe(true);
    expect(navigate).toHaveBeenLastCalledWith('/reports?page=2');
    anchor.setAttribute('href', '/app');
    expect(click(anchor).handled).toBe(true);
    expect(navigate).toHaveBeenLastCalledWith('/');
    navigate.mockClear();
    anchor.setAttribute('href', '/application/reports');
    expect(click(anchor).handled).toBe(false);
    anchor.setAttribute('href', '/elsewhere');
    expect(click(anchor).handled).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does nothing with withHashLocation(): #/route already navigates through the Router', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(ROUTES, withHashLocation()), provideNephos(withRouterIntegration())],
    });
    expect(TestBed.inject(LocationStrategy)).toBeInstanceOf(HashLocationStrategy);
    const fixture = TestBed.createComponent(Plain);
    fixture.detectChanges();
    const root = fixture.componentInstance.host().nativeElement.attachShadow({ mode: 'open' });
    root.innerHTML = '<a href="#/reports">Reports</a>';
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    expect(click(root.querySelector('a') as Element).handled).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does nothing without withRouterIntegration()', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(ROUTES), provideLocationMocks()] });
    const fixture = TestBed.createComponent(Plain);
    fixture.detectChanges();
    const root = fixture.componentInstance.host().nativeElement.attachShadow({ mode: 'open' });
    root.innerHTML = '<a href="/reports">Reports</a>';
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    expect(click(root.querySelector('a') as Element).handled).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('runs the guards: a guard that rejects keeps the page and the URL', async () => {
    const { anchor, router, navigate } = await setup('');
    await router.navigateByUrl('/other');
    anchor.setAttribute('href', '/blocked');
    expect(click(anchor).handled).toBe(true);
    await expect(navigate.mock.results.at(-1)?.value).resolves.toBe(false);
    expect(router.url).toBe('/other');
  });

  it('sends the error of a guard that throws to the ErrorHandler', async () => {
    const handled: unknown[] = [];
    const { anchor, navigate } = await setup('', [{ provide: ErrorHandler, useValue: { handleError: (error: unknown) => handled.push(error) } }]);
    anchor.setAttribute('href', '/broken');
    expect(click(anchor).handled).toBe(true);
    await navigate.mock.results.at(-1)?.value.catch(() => undefined);
    await Promise.resolve();
    expect(handled).toHaveLength(1);
    expect(String(handled[0])).toContain('the guard failed');
  });
});

describe('linkNavigation', () => {
  const origin = location.origin;
  const page = { pageHref: location.href, baseHref: '' };
  function clickOn(html: string, init: MouseEventInit = {}) {
    const host = document.createElement('div');
    host.attachShadow({ mode: 'open' }).innerHTML = html;
    document.body.append(host);
    let result: string | null = null;
    host.addEventListener('click', (event) => {
      result = linkNavigation(event, host, page);
      /* The test page stays where it is. */
      event.preventDefault();
    });
    host.shadowRoot?.querySelector('a')?.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, cancelable: true, ...init }));
    host.remove();
    return result;
  }
  it('returns the address inside the application, and null otherwise', () => {
    expect(clickOn('<a href="/other?x=1#y">x</a>')).toBe('/other?x=1#y');
    expect(clickOn(`<a href="${origin}/other">x</a>`)).toBe('/other');
    expect(clickOn('<a href="other">x</a>')).toBe('/other');
    expect(clickOn('<a href="http://example.com/other">x</a>')).toBeNull();
    expect(clickOn('<a href="#y">x</a>')).toBeNull();
    expect(clickOn(`<a href="${location.pathname}${location.search}#y">x</a>`)).toBeNull();
    expect(clickOn('<a>x</a>')).toBeNull();
  });
});

describe('the pieces of the library', () => {
  const routerLinks = (debug: DebugElement) => debug.injector.get(NphRouterLinks, null);

  @Component({
    imports: [NphSidebarDirective, NphSidebarItemDirective, NphBreadcrumbDirective, NphNavigationMenuDirective],
    template: `
      <nph-sidebar><nph-sidebar-item label="Reports" icon="inbox" href="/reports" /></nph-sidebar>
      <nph-breadcrumb #trail [levels]="levels" [collapsed]="true" ellipsisLabel="More" />
      <nph-navigation-menu [items]="[]" />
    `,
  })
  class Pieces {
    readonly levels = [
      { label: 'Home', href: '/' },
      { label: 'Reports', href: '/reports' },
      { label: 'Other', href: '/other' },
      { label: 'Deep', href: '/deep' },
      { label: 'Current' },
    ];
  }

  @Component({
    imports: [NphTableDirective, NphDataTableDirective, NphTreeTableDirective, NphRouterLinks],
    template: `
      <nph-table nphRouterLinks #plain [columns]="columns" [rows]="rows" />
      <nph-data-table nphRouterLinks [columns]="columns" [rows]="rows" />
      <nph-tree-table nphRouterLinks [columns]="columns" [rows]="rows" />
    `,
  })
  class Tables {
    readonly columns = [{ key: 'name', header: 'Name' }];
    readonly rows: NphTableRow[] = [{ key: 'a', cells: { name: { type: 'link', text: 'Report', href: '/reports' } } }];
  }

  @Component({
    imports: [NphFileUploadItemDirective],
    template: `<nph-file-upload-item name="a.pdf" status="done" href="/reports" />`,
  })
  class Upload {}

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideRouter(ROUTES), provideLocationMocks(), provideNephos(withRouterIntegration())],
    }),
  );

  it('apply the directive to nph-sidebar, nph-breadcrumb and nph-navigation-menu, by the generator', async () => {
    const fixture = TestBed.createComponent(Pieces);
    await fixture.whenStable();
    const tags = fixture.debugElement.children.map((child) => [child.nativeElement.localName, routerLinks(child) !== null]);
    expect(tags).toEqual([
      ['nph-sidebar', true],
      ['nph-breadcrumb', true],
      ['nph-navigation-menu', true],
    ]);
  });

  it('navigate a link of the sidebar through the Router', async () => {
    const fixture = TestBed.createComponent(Pieces);
    await fixture.whenStable();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    const item = fixture.nativeElement.querySelector('nph-sidebar-item') as NphSidebarItem;
    await item.updateComplete;
    const anchor = item.shadowRoot?.querySelector('a[href]') as HTMLAnchorElement;
    expect(click(anchor).handled).toBe(true);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/reports');
  });

  it('navigate a visible level and a hidden level of the breadcrumb through the Router', async () => {
    const fixture = TestBed.createComponent(Pieces);
    await fixture.whenStable();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    const trail = fixture.nativeElement.querySelector('nph-breadcrumb') as NphBreadcrumb;
    await trail.updateComplete;
    const visible = trail.shadowRoot?.querySelector('a.link') as HTMLAnchorElement;
    expect(click(visible).handled).toBe(true);
    expect(navigate).toHaveBeenLastCalledWith('/');
    /* The hidden level: the menu of the ellipsis activates a hidden anchor of the shadow root, and its click is native. */
    const menu = trail.shadowRoot?.querySelector('nph-dropdown-menu') as NphDropdownMenu;
    let handled = false;
    const last = (event: Event): void => {
      handled = event.defaultPrevented;
      event.preventDefault();
    };
    document.addEventListener('click', last);
    menu.dispatchEvent(new CustomEvent('nph-item-select', { detail: { value: '2' }, bubbles: true, composed: true }));
    document.removeEventListener('click', last);
    expect(handled).toBe(true);
    expect(navigate).toHaveBeenLastCalledWith('/other');
  });

  it('navigate the link cell of a table that has the attribute', async () => {
    const fixture = TestBed.createComponent(Tables);
    await fixture.whenStable();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    const table = fixture.nativeElement.querySelector('nph-table') as NphTable;
    await table.updateComplete;
    const anchor = table.shadowRoot?.querySelector('a.link') as HTMLAnchorElement;
    expect(click(anchor).handled).toBe(true);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/reports');
    for (const child of fixture.debugElement.children) expect(routerLinks(child)).not.toBeNull();
  });

  it('do not apply the directive to a table that lacks the attribute, nor to nph-file-upload-item', async () => {
    const upload = TestBed.createComponent(Upload);
    await upload.whenStable();
    expect(routerLinks(upload.debugElement.children[0] as DebugElement)).toBeNull();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    const item = upload.nativeElement.querySelector('nph-file-upload-item') as HTMLElement & { updateComplete: Promise<unknown> };
    await item.updateComplete;
    const anchor = item.shadowRoot?.querySelector('a[href]') as HTMLAnchorElement;
    expect(click(anchor).handled).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });
});

describe('injectRouterHref', () => {
  @Component({
    imports: [RouterLink, RouterLinkActive],
    template: `<a routerLink="/reports" routerLinkActive="on" #rla="routerLinkActive">Reports</a>`,
  })
  class Compare {
    readonly link = injectRouterHref();
    readonly reports = this.link(['/reports']);
    readonly rla = viewChild.required(RouterLinkActive);
  }

  it('writes the href of RouterLink, with the <base href>', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(ROUTES), { provide: APP_BASE_HREF, useValue: '/app/' }] });
    const fixture = TestBed.createComponent(Compare);
    await fixture.whenStable();
    const anchor = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(fixture.componentInstance.reports.href).toBe(anchor.getAttribute('href'));
    expect(fixture.componentInstance.reports.href).toBe('/app/reports');
    const withQuery = fixture.componentInstance.link('/other', { queryParams: { page: 2 }, fragment: 'top' });
    expect(withQuery.href).toBe('/app/other?page=2#top');
  });

  it('gives an active() that agrees with RouterLinkActive for the same URL', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(ROUTES), provideLocationMocks()] });
    const harness = await RouterTestingHarness.create();
    const fixture = TestBed.createComponent(Compare);
    await fixture.whenStable();
    for (const url of ['/', '/other', '/reports', '/reports?page=2', '/reports#top', '/reports;m=1']) {
      await harness.navigateByUrl(url);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(fixture.componentInstance.reports.active(), url).toBe(fixture.componentInstance.rla().isActive);
    }
  });

  it('is relative to the route of the injection context, as RouterLink is', async () => {
    @Component({ template: '' })
    class Child {
      readonly link = injectRouterHref();
    }
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'parent', children: [{ path: '', component: Child }] }]), provideLocationMocks()],
    });
    const harness = await RouterTestingHarness.create();
    const child = await harness.navigateByUrl('/parent', Child);
    expect(child.link('sibling').href).toBe('/parent/sibling');
    expect(child.link(['/absolute']).href).toBe('/absolute');
    await settle();
  });
});
