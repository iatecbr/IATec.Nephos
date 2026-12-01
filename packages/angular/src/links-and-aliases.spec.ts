/**
 * What DSA-147 fixes: `[for]` and `[readonly]` reach the property of the element (B-02 and the `nph-chip` finding),
 * and the elements that are links work with the native `routerLink` and `routerLinkActive`, with no `hostDirectives`
 * (P146 item 8). The templates have no schema.
 */
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterLink, RouterLinkActive } from '@angular/router';
import type { NphCard } from '@iatec/nephos/nph-card';
import type { NphChip } from '@iatec/nephos/nph-chip';
import type { NphHoverCard } from '@iatec/nephos/nph-hover-card';
import type { NphLabel } from '@iatec/nephos/nph-label';
import type { NphTooltip } from '@iatec/nephos/nph-tooltip';
import { NphCardDirective } from '../nph-card/nph-card.directive';
import { NphChipDirective } from '../nph-chip/nph-chip.directive';
import { NphHoverCardDirective } from '../nph-hover-card/nph-hover-card.directive';
import { NphLabelDirective } from '../nph-label/nph-label.directive';
import { NphTooltipDirective } from '../nph-tooltip/nph-tooltip.directive';

@Component({
  imports: [NphLabelDirective, NphTooltipDirective, NphChipDirective],
  template: `
    <nph-label text="Name" [for]="target" />
    <nph-tooltip text="Help" [for]="target" />
    <nph-chip text="Read only" [readonly]="locked()" />
  `,
})
class Aliases {
  readonly target = 'name-field';
  readonly locked = signal(true);
}

@Component({ template: `orders` })
class Page {}

@Component({
  imports: [NphCardDirective, NphHoverCardDirective, RouterLink, RouterLinkActive],
  template: `
    <nph-card id="card" type="clickable" heading="Orders" routerLink="/orders" routerLinkActive="active" />
    <nph-hover-card id="hover" heading="Orders" routerLink="/orders" routerLinkActive="active">Orders</nph-hover-card>
    <nph-card id="plain" type="clickable" heading="Plain" href="/plain" />
  `,
})
class Links {}

function host<T extends Element>(root: HTMLElement, selector: string): T {
  const element = root.querySelector(selector);
  if (element === null) throw new Error(`${selector} was not rendered`);
  return element as T;
}

describe('[for] and [readonly]', () => {
  it('writes the `for` property of nph-label and nph-tooltip, not `htmlFor`', async () => {
    const fixture = TestBed.createComponent(Aliases);
    await fixture.whenStable();
    expect(host<NphLabel>(fixture.nativeElement, 'nph-label').for).toBe('name-field');
    expect(host<NphTooltip>(fixture.nativeElement, 'nph-tooltip').for).toBe('name-field');
    expect('htmlFor' in host(fixture.nativeElement, 'nph-label')).toBe(false);
  });

  it('writes the `readonly` property of nph-chip, and follows a change', async () => {
    const fixture = TestBed.createComponent(Aliases);
    await fixture.whenStable();
    const chip = host<NphChip>(fixture.nativeElement, 'nph-chip');
    expect(chip.readonly).toBe(true);
    fixture.componentInstance.locked.set(false);
    await fixture.whenStable();
    expect(chip.readonly).toBe(false);
  });
});

describe('the native router link on the elements that are links', () => {
  let marker: object;
  let blockedDefault: boolean[];
  const onClick = (event: Event): void => {
    blockedDefault.push(event.defaultPrevented);
    /* A click that was not handled by the router would load the link: stop the test page from leaving. */
    event.preventDefault();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'orders', component: Page },
          { path: 'plain', component: Page },
          { path: '', component: Page },
        ]),
      ],
    });
    marker = {};
    (window as unknown as { nphMarker: object }).nphMarker = marker;
    blockedDefault = [];
    document.addEventListener('click', onClick);
  });

  afterEach(() => {
    document.removeEventListener('click', onClick);
  });

  it('writes the href of the card and of the hover card', async () => {
    const fixture = TestBed.createComponent(Links);
    await fixture.whenStable();
    expect(host<NphCard>(fixture.nativeElement, '#card').getAttribute('href')).toBe('/orders');
    expect(host<NphHoverCard>(fixture.nativeElement, '#hover').getAttribute('href')).toBe('/orders');
    expect(host<NphCard>(fixture.nativeElement, '#card').href).toBe('/orders');
  });

  it.each(['#card', '#hover'])('%s navigates through the router, with no reload, and receives the class', async (selector) => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    const fixture = TestBed.createComponent(Links);
    await fixture.whenStable();
    const element = host<HTMLElement>(fixture.nativeElement, selector);
    expect(element.classList.contains('active')).toBe(false);
    /* The link of the piece is an `a` in its shadow root: the click reaches the host as a composed event. */
    const anchor = element.shadowRoot?.querySelector('a');
    expect(anchor).toBeTruthy();
    anchor?.click();
    await fixture.whenStable();
    expect(router.url).toBe('/orders');
    expect((window as unknown as { nphMarker: object }).nphMarker).toBe(marker);
    expect(element.classList.contains('active')).toBe(true);
    /* The router prevented the load of the link before the document saw the click. */
    expect(blockedDefault).toEqual([true]);
  });

  it('does not touch an element that has no routerLink', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    const fixture = TestBed.createComponent(Links);
    await fixture.whenStable();
    const plain = host<NphCard>(fixture.nativeElement, '#plain');
    expect(plain.getAttribute('href')).toBe('/plain');
    expect(plain.classList.contains('active')).toBe(false);
    plain.shadowRoot?.querySelector('a')?.click();
    await fixture.whenStable();
    expect(router.url).toBe('/');
    expect(blockedDefault).toEqual([false]);
  });
});
