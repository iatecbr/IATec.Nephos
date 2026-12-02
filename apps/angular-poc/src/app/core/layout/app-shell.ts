import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { NphPlatform } from '@iatec/nephos-angular';
import { NphCommandDirective } from '@iatec/nephos-angular/nph-command';
import { NphSidebarDirective } from '@iatec/nephos-angular/nph-sidebar';
import { injectRouterHref } from '@iatec/nephos-angular/router';
import type { NphCommandEntry } from '@iatec/nephos/nph-command';
import type { NphSidebarEntry, NphSidebarMode } from '@iatec/nephos/nph-sidebar';
import { filter } from 'rxjs';
import { injectMessages } from '../messages/messages';
import { NAVIGATION_ITEMS } from '../navigation/navigation-items';
import { AppHeader } from './app-header';
import { DEMO_LOGO, DEMO_LOGO_MARK } from './demo-logo';

/**
 * The frame of every page: the sidebar, the header and the outlet. On a compact screen the sidebar is the mobile menu, opened by the
 * button of the header and closed when a navigation ends. The current page comes from the router, through the native `isActive()`.
 */
@Component({
  selector: 'app-shell',
  imports: [AppHeader, NphCommandDirective, NphSidebarDirective, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-sidebar
      background="brand"
      [logoSrc]="logo"
      [logoMarkSrc]="logoMark"
      [mode]="mode()"
      [open]="menuOpen()"
      [items]="items()"
      [label]="messages.navigation.mainMenu"
      [logoLabel]="messages.app.name"
      [collapseLabel]="messages.navigation.collapse"
      [expandLabel]="messages.navigation.expand"
      [closeLabel]="messages.navigation.closeMenu"
      hideCornerButton
      (nphModeChange)="collapsed.set($event.detail.mode === 'collapsed')"
      (nphClose)="menuOpen.set(false)"
    />
    <div class="content">
      <app-header [compact]="platform.compact()" (menuRequested)="menuOpen.set(true)" (commandRequested)="openCommand()" />
      <main>
        <router-outlet />
      </main>
    </div>
    <nph-command
      globalShortcut
      [items]="commands"
      [label]="messages.command.label"
      [placeholder]="messages.command.placeholder"
      [emptyHeading]="messages.command.emptyHeading"
      [emptyDescription]="messages.command.emptyDescription"
      [resultsLabel]="messages.command.results"
      [hintNavigate]="messages.command.hintNavigate"
      [hintOpen]="messages.command.hintOpen"
      [hintClose]="messages.command.hintClose"
      (nphRun)="go($event.detail.value)"
    />
  `,
  styles: `
    :host {
      display: flex;
      gap: var(--nph-layout-margin-compact);
      box-sizing: border-box;
      block-size: 100dvh;
      padding: var(--nph-layout-margin-compact);
    }
    /* The sidebar panel is a floating card (radius, border, elevation): the shell gives it room, so its corners and shadow are not cut by the window. */
    nph-sidebar {
      align-self: stretch;
      block-size: auto;
    }
    .content {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      min-inline-size: 0;
    }
    main {
      flex: 1 1 auto;
      overflow: auto;
      /* The shell already gives the side room, so the page lines up with the breadcrumb of the header. */
      padding-block: var(--nph-layout-margin-default);
    }
    @media (width < 48rem) {
      main {
        padding-block: var(--nph-layout-margin-compact);
      }
    }
  `,
})
export class AppShell {
  protected readonly messages = injectMessages();
  protected readonly platform = inject(NphPlatform);
  private readonly router = inject(Router);
  private readonly command = viewChild.required(NphCommandDirective);

  /** One address and one `isActive()` per item, made once. */
  private readonly links = (() => {
    const link = injectRouterHref();
    return NAVIGATION_ITEMS.map((item) => ({ item, ...link([item.path]) }));
  })();

  protected readonly logo = DEMO_LOGO;
  protected readonly logoMark = DEMO_LOGO_MARK;
  protected readonly collapsed = signal(false);
  protected readonly menuOpen = signal(false);
  protected readonly mode = computed<NphSidebarMode>(() => (this.platform.compact() ? 'mobile' : this.collapsed() ? 'collapsed' : 'expanded'));
  protected readonly items = computed<readonly NphSidebarEntry[]>(() =>
    this.links.map(({ item, href, active }) => ({
      label: item.label(this.messages),
      icon: item.icon,
      href,
      active: active(),
      value: item.id,
    })),
  );
  protected readonly commands: readonly NphCommandEntry[] = [
    { type: 'label', text: this.messages.command.goTo },
    ...NAVIGATION_ITEMS.map((item): NphCommandEntry => ({ value: item.path, text: item.label(this.messages), icon: item.icon })),
  ];

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuOpen.set(false));
  }

  protected openCommand(): void {
    this.command().element.open = true;
  }

  protected go(path: string): void {
    void this.router.navigateByUrl(path);
  }
}
