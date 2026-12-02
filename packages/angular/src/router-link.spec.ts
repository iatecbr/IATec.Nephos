/**
 * The warning of the guide of `@defer` (DSA-149): `RouterLink` decides once, when it is created, whether its host is a link, by
 * reading `customElements.get(tag)?.observedAttributes` for `href`. An element that is defined later is never a link for it.
 * Importing the entry point of the element, as the template that uses it does, defines it before the directive is created.
 */
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, RouterLink } from '@angular/router';
import { NphSidebarItemDirective } from '../nph-sidebar-item/nph-sidebar-item.directive';

/** A custom element with `href`, the shape of a link of the library, that the test defines after the template is created. */
const LATE = 'nph-test-late-link';

@Component({
  imports: [NphSidebarItemDirective, RouterLink],
  template: `<nph-sidebar-item text="Reports" routerLink="/reports" />`,
})
class DefinedLink {}

@Component({
  imports: [RouterLink],
  template: `<nph-test-late-link routerLink="/reports"></nph-test-late-link>`,
  /* The element is not a directive of the package: it stands for one that is not defined yet. */
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
class LateLink {}

describe('routerLink on an element of the library', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('is a link when the entry point of the element was imported: the element was defined before RouterLink read it', async () => {
    const fixture = TestBed.createComponent(DefinedLink);
    await fixture.whenStable();
    const item = (fixture.nativeElement as HTMLElement).querySelector('nph-sidebar-item');
    expect(item?.getAttribute('href')).toBe('/reports');
  });

  it('is not a link when the element is defined after RouterLink was created', async () => {
    const fixture = TestBed.createComponent(LateLink);
    await fixture.whenStable();
    customElements.define(
      LATE,
      class extends HTMLElement {
        static observedAttributes = ['href'];
      },
    );
    fixture.detectChanges();
    await fixture.whenStable();
    const late = (fixture.nativeElement as HTMLElement).querySelector(LATE);
    expect(late?.hasAttribute('href')).toBe(false);
  });
});
