import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NphNavigationMenuDirective } from '@iatec/nephos-angular/nph-navigation-menu';
import type { NphNavigationMenuItem } from '@iatec/nephos/nph-navigation-menu';

@Component({
  selector: 'app-root',
  imports: [NphNavigationMenuDirective, RouterOutlet],
  template: `
    <nph-navigation-menu label="Main" menuLabel="Menu" [items]="items" />
    <main><router-outlet /></main>
  `,
})
export class App {
  readonly items: NphNavigationMenuItem[] = [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
  ];
}
