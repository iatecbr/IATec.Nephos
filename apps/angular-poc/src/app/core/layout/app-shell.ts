import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, inject, Injector, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { NphAppLauncherComponent } from '@iatec/nephos-angular/nph-app-launcher';
import { NphAvatarComponent } from '@iatec/nephos-angular/nph-avatar';
import { NphBreadcrumbComponent } from '@iatec/nephos-angular/nph-breadcrumb';
import { NphButtonComponent } from '@iatec/nephos-angular/nph-button';
import { NphCommandComponent } from '@iatec/nephos-angular/nph-command';
import { NphDropdownMenuComponent } from '@iatec/nephos-angular/nph-dropdown-menu';
import { NphOptionComponent } from '@iatec/nephos-angular/nph-option';
import { NphPopoverComponent } from '@iatec/nephos-angular/nph-popover';
import { NphSelectComponent } from '@iatec/nephos-angular/nph-select';
import { NphShellComponent } from '@iatec/nephos-angular/nph-shell';
import { NphSidebarComponent } from '@iatec/nephos-angular/nph-sidebar';
import { NphTopBarComponent } from '@iatec/nephos-angular/nph-top-bar';
import { NphToastController } from '@iatec/nephos-angular/toast';
import { injectRouterHref } from '@iatec/nephos-angular/router';
import type { NphAppLauncherArea } from '@iatec/nephos/nph-app-launcher';
import type { NphCommandEntry } from '@iatec/nephos/nph-command';
import type { NphDropdownMenuEntry, NphDropdownMenuHeader } from '@iatec/nephos/nph-dropdown-menu';
import type { NphShellMenu } from '@iatec/nephos/nph-shell';
import type { NphSidebarEntry } from '@iatec/nephos/nph-sidebar';
import { filter } from 'rxjs';
import { fillMessage, injectMessages } from '../messages/messages';
import { valueOfEvent } from '../../shared/forms/event-target';
import { Breadcrumbs } from '../navigation/breadcrumbs';
import { NAVIGATION_ITEMS } from '../navigation/navigation-items';
import { DEMO_LOGO, DEMO_LOGO_MARK } from './demo-logo';
import { ShellActions } from './shell-actions';

const ENTITIES = ['brazil', 'argentina', 'chile'] as const;

/**
 * The frame of every page, the block `nph-shell`: the side menu, the top bar, the page in the content slot and, when the page has one, its
 * action bar in the actions slot. The top bar is the block `nph-top-bar`, a direct child of the Shell, which writes its phone state and opens the drawer from its menu button.
 * The Shell owns the mode of the menu, the drawer of the phone and the skip link; the frame keeps the mode it
 * reports, closes the drawer when a navigation ends and gives the Shell the title of each new page.
 */
@Component({
  selector: 'app-shell',
  imports: [
    NgTemplateOutlet,
    NphAppLauncherComponent,
    NphAvatarComponent,
    NphBreadcrumbComponent,
    NphButtonComponent,
    NphCommandComponent,
    NphDropdownMenuComponent,
    NphOptionComponent,
    NphPopoverComponent,
    NphSelectComponent,
    NphShellComponent,
    NphSidebarComponent,
    NphTopBarComponent,
    RouterOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-shell [menu]="menu()" [skipLabel]="messages.shell.skip" (nphMenuChange)="menu.set($event.detail.menu)">
      <nph-sidebar
        slot="menu"
        [logoSrc]="logo"
        [logoMarkSrc]="logoMark"
        [items]="items()"
        [label]="messages.navigation.mainMenu"
        [logoLabel]="messages.app.name"
        [collapseLabel]="messages.navigation.collapse"
        [expandLabel]="messages.navigation.expand"
        [closeLabel]="messages.navigation.closeMenu"
      />
      <nph-top-bar slot="top" [pageTitle]="title()" [menuLabel]="messages.header.openMenu">
        @if (levels().length >= 2) {
          <nph-breadcrumb slot="breadcrumb" [levels]="levels()" [label]="messages.breadcrumb.label" [ellipsisLabel]="messages.breadcrumb.ellipsis" />
        }
        <nph-select slot="entity" start="icon" icon="globe" [label]="texts.entityLabel" [value]="entity()" (change)="entity.set(valueOf($event))">
          @for (key of entities; track key) {
            <nph-option [attr.value]="key">{{ texts.entities[key] }}</nph-option>
          }
        </nph-select>
        <nph-button id="top-bar-notifications" slot="notifications" severity="secondary" emphasis="ghost" iconStart="bell" [label]="texts.notifications" />
        <nph-popover
          slot="notifications"
          for="top-bar-notifications"
          align="end"
          closable
          [heading]="texts.notificationsHeading"
          [description]="texts.notificationsDescription"
          [closeLabel]="messages.labels.close"
        >
          <ul class="notifications">
            @for (item of texts.notificationItems; track item) {
              <li>{{ item }}</li>
            }
          </ul>
        </nph-popover>
        <nph-button id="top-bar-apps" slot="apps" severity="secondary" emphasis="ghost" iconStart="grid-2" [label]="texts.apps" />
        <nph-app-launcher
          slot="apps"
          for="top-bar-apps"
          [heading]="messages.appLauncher.heading"
          [areas]="areas"
          [emptyHeading]="messages.appLauncher.emptyHeading"
          [emptyDescription]="messages.appLauncher.emptyDescription"
        />
        <button id="top-bar-account" slot="account" type="button" [attr.aria-label]="accountLabel">
          <nph-avatar size="md" aria-hidden="true" />
        </button>
        <nph-dropdown-menu
          slot="account"
          for="top-bar-account"
          align="end"
          [header]="accountHeader"
          [items]="accountItems"
          (nphItemSelect)="onAccountSelect($event.detail.value)"
        />
      </nph-top-bar>
      <router-outlet />
      <ng-container [ngTemplateOutlet]="actions.template()" />
    </nph-shell>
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
      display: block;
    }
    /* The Shell fills the height it gets (the sheet, Hints for an agent). */
    nph-shell {
      block-size: 100dvh;
    }
    .notifications {
      display: flex;
      flex-direction: column;
      gap: var(--nph-space-stack-snug);
      margin: 0;
      padding-inline-start: var(--nph-space-inline);
      font-size: var(--nph-text-body-sm-font-size);
      line-height: var(--nph-text-body-sm-line-height);
    }
  `,
})
export class AppShell {
  protected readonly messages = injectMessages();
  protected readonly actions = inject(ShellActions);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly breadcrumbs = inject(Breadcrumbs);
  private readonly toasts = inject(NphToastController);
  private readonly command = viewChild.required(NphCommandComponent);
  private readonly shell = viewChild.required(NphShellComponent);
  /** One address and one `isActive()` per item, made once. */
  private readonly links = (() => {
    const link = injectRouterHref();
    return NAVIGATION_ITEMS.map((item) => ({ item, ...link([item.path]) }));
  })();
  protected readonly logo = DEMO_LOGO;
  protected readonly logoMark = DEMO_LOGO_MARK;
  /** The mode of the menu the Shell reports, given back to it: `''` lets the Shell decide, and `'mobile'` set to `''` closes the drawer. */
  protected readonly menu = signal<NphShellMenu | ''>('');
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
  protected readonly texts = this.messages.topBar;
  protected readonly entities = ENTITIES;
  protected readonly entity = signal<string>('brazil');
  protected readonly levels = computed(() => this.breadcrumbs.levels());
  protected readonly title = this.breadcrumbs.title;
  protected readonly accountLabel = fillMessage(this.texts.account, { name: this.messages.user.name });
  protected readonly areas: readonly NphAppLauncherArea[] = [
    {
      label: this.messages.appLauncher.areas.management,
      apps: [
        { label: this.messages.appLauncher.apps.nephos, href: '/', icon: 'grid-2', current: true },
        { label: this.messages.appLauncher.apps.accounting, href: '#accounting', icon: 'file-lines' },
        { label: this.messages.appLauncher.apps.purchasing, href: '#purchasing', icon: 'tag' },
      ],
    },
    {
      label: this.messages.appLauncher.areas.people,
      apps: [
        { label: this.messages.appLauncher.apps.people, href: '#people', icon: 'id-card' },
        { label: this.messages.appLauncher.apps.learning, href: '#learning', icon: 'trophy' },
      ],
    },
  ];
  protected readonly accountHeader: NphDropdownMenuHeader = { name: this.messages.user.name, status: this.messages.user.status };
  protected readonly accountItems: readonly NphDropdownMenuEntry[] = [
    { value: 'profile', text: this.messages.user.profile, icon: 'user' },
    { value: 'command', text: this.messages.header.openCommand, icon: 'magnifying-glass', shortcut: 'Ctrl K' },
    { type: 'separator' },
    { value: 'sign-out', text: this.messages.user.signOut, icon: 'right-from-bracket' },
  ];
  protected valueOf(event: Event): string {
    return valueOfEvent(event);
  }
  protected async onAccountSelect(value: string): Promise<void> {
    if (value === 'command') this.openCommand();
    if (value !== 'sign-out') return;
    const toast = await this.toasts.create({ description: this.messages.user.signedOut, severity: 'info' });
    await toast.present();
  }
  constructor() {
    this.actions.hosted.set(true);
    inject(DestroyRef).onDestroy(() => this.actions.hosted.set(false));
    let first = true;
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        if (this.menu() === 'mobile') this.menu.set('');
        /* The first page has its title already; after a navigation the Shell writes the title and reads the new page header to the screen reader. */
        if (first) {
          first = false;
          return;
        }
        afterNextRender(
          () => {
            void this.shell().element.changeRoute(this.breadcrumbs.title() || this.messages.app.name);
          },
          { injector: this.injector },
        );
      });
  }
  protected openCommand(): void {
    this.command().element.open = true;
  }
  protected go(path: string): void {
    void this.router.navigateByUrl(path);
  }
}
