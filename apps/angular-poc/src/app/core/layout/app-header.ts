import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { NphAvatarDirective } from '@iatec/nephos-angular/nph-avatar';
import { NphBreadcrumbDirective } from '@iatec/nephos-angular/nph-breadcrumb';
import { NphButtonDirective } from '@iatec/nephos-angular/nph-button';
import { NphDropdownMenuDirective } from '@iatec/nephos-angular/nph-dropdown-menu';
import { NphToastController } from '@iatec/nephos-angular/toast';
import type { NphDropdownMenuEntry, NphDropdownMenuHeader } from '@iatec/nephos/nph-dropdown-menu';
import { injectMessages } from '../messages/messages';
import { Breadcrumbs } from '../navigation/breadcrumbs';

/** The bar above the page: the button of the menu on a compact screen, the breadcrumb, the command palette and the user menu. */
@Component({
  selector: 'app-header',
  imports: [NphAvatarDirective, NphBreadcrumbDirective, NphButtonDirective, NphDropdownMenuDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (compact()) {
      <nph-button
        id="open-menu"
        severity="secondary"
        emphasis="ghost"
        iconStart="bars"
        [label]="messages.header.openMenu"
        (click)="menuRequested.emit()"
      />
    }
    <div class="trail">
      @if (levels().length >= 2) {
        <nph-breadcrumb [levels]="levels()" [label]="messages.breadcrumb.label" [ellipsisLabel]="messages.breadcrumb.ellipsis" />
      }
    </div>
    <nph-button
      id="open-command"
      severity="secondary"
      emphasis="ghost"
      iconStart="magnifying-glass"
      [label]="messages.header.openCommand"
      (click)="commandRequested.emit()"
    />
    <button id="user-trigger" class="user" type="button" [attr.aria-label]="messages.header.userMenu">
      <nph-avatar size="md" [label]="messages.user.name" />
    </button>
    <nph-dropdown-menu
      for="user-trigger"
      align="end"
      [header]="userHeader"
      [items]="userItems"
      (nphItemSelect)="onUserSelect($event.detail.value)"
    />
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: var(--nph-space-inline);
      block-size: var(--nph-layout-header-height);
      box-sizing: border-box;
      padding-inline: var(--nph-layout-margin-default);
      border-block-end: var(--nph-border-width) solid var(--nph-color-border);
    }
    .trail {
      flex: 1 1 auto;
      min-inline-size: 0;
    }
    .user {
      display: inline-flex;
      padding: 0;
      border: 0;
      background: none;
      border-radius: var(--nph-radius-full);
      cursor: pointer;
    }
    @media (width < 48rem) {
      :host {
        padding-inline: var(--nph-layout-margin-compact);
      }
    }
  `,
})
export class AppHeader {
  protected readonly messages = injectMessages();
  private readonly toasts = inject(NphToastController);
  private readonly breadcrumbs = inject(Breadcrumbs);

  /** The menu is the mobile one: the button that opens it shows. */
  readonly compact = input(false);
  readonly menuRequested = output<void>();
  readonly commandRequested = output<void>();

  protected readonly levels = computed(() => this.breadcrumbs.levels());
  protected readonly userHeader: NphDropdownMenuHeader = { name: this.messages.user.name, status: this.messages.user.status };
  protected readonly userItems: readonly NphDropdownMenuEntry[] = [
    { value: 'profile', text: this.messages.user.profile, icon: 'user' },
    { type: 'separator' },
    { value: 'sign-out', text: this.messages.user.signOut, icon: 'right-from-bracket' },
  ];

  protected onUserSelect(value: string): void {
    if (value !== 'sign-out') return;
    void this.toasts.create({ description: this.messages.user.signedOut, severity: 'info' }).then((toast) => toast.present());
  }
}
