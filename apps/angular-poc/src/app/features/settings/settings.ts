import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, effect, ErrorHandler, inject, signal, type TemplateRef, viewChild } from '@angular/core';
import { disabled, email, form, maxLength, max, min, pattern, required, submit, validate } from '@angular/forms/signals';
import { NphButtonComponent } from '@iatec/nephos-angular/nph-button';
import { NphEmptyAndLoadingStatesComponent } from '@iatec/nephos-angular/nph-empty-and-loading-states';
import { NphFooterActionBarComponent } from '@iatec/nephos-angular/nph-footer-action-bar';
import { NphPageHeaderComponent } from '@iatec/nephos-angular/nph-page-header';
import { NphToastController } from '@iatec/nephos-angular/toast';
import { ShellActions } from '../../core/layout/shell-actions';
import { injectMessages } from '../../core/messages/messages';
import { AppearanceSection } from './components/appearance-section';
import { NotificationsSection } from './components/notifications-section';
import { ProfileSection } from './components/profile-section';
import { DEFAULT_SETTINGS, SettingsData } from './settings-data';
import { applyTheme } from './theme';
import { MAX_DAILY_LIMIT, type UserSettings } from './user-settings.model';

/** What the page shows: the skeleton while the settings load, the error, or the form. */
type SettingsView = 'loading' | 'error' | 'ready';

/** The longest the presentation may be, in characters of HTML. */
const MAX_BIO_LENGTH = 2000;
const MIN_NAME_LENGTH = 3;

/**
 * The settings, the form of the screen recipes: the page header, one `nph-form-section` per subject and the `nph-footer-action-bar` in the
 * actions slot of the Shell, so Save stays in view while the form scrolls. A form of three sections in Signal Forms. Each error shows in `nph-field` once the field was touched or a save was tried;
 * saving is asynchronous; resetting goes back to what was last loaded or saved; and the brand and the color scheme are written to the
 * document as they change, so the person sees the choice before saving it. Leaving the page with an unsaved choice puts the saved theme back.
 */
@Component({
  selector: 'app-settings',
  imports: [
    AppearanceSection,
    NgTemplateOutlet,
    NotificationsSection,
    NphButtonComponent,
    NphEmptyAndLoadingStatesComponent,
    NphFooterActionBarComponent,
    NphPageHeaderComponent,
    ProfileSection,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-page-header>
      {{ messages.navigation.settings }}
      <span slot="subtitle">{{ messages.pages.settingsDescription }}</span>
    </nph-page-header>
    @switch (view()) {
      @case ('loading') {
        <nph-empty-and-loading-states state="loading" [lines]="6" [loadingLabel]="messages.settings.loading" />
      }
      @case ('error') {
        <nph-empty-and-loading-states state="error" [errorText]="errorText" [retryLabel]="messages.states.retry" (nph-action)="load()" />
      }
      @case ('ready') {
        <form class="form" novalidate (submit)="$event.preventDefault(); save()" (reset)="$event.preventDefault(); reset()">
          <app-profile-section [profile]="settingsForm.profile" />
          <app-notifications-section [notifications]="settingsForm.notifications" />
          <app-appearance-section [appearance]="settingsForm.appearance" />
        </form>
        <!-- Outside the frame, as in a test, the bar stays at the end of the page. -->
        @if (!shellActions.hosted()) {
          <ng-container [ngTemplateOutlet]="barTemplate()" />
        }
      }
    }
    <!-- The bar is a direct child of the Shell, in its actions slot: the Shell draws this template. -->
    <ng-template #actionBar>
      <nph-footer-action-bar slot="actions" [label]="messages.settings.actions.label" [status]="saving() ? messages.settings.actions.saving : ''">
        <nph-button slot="cancel" severity="secondary" [disabled]="saving()" (click)="reset()">{{ messages.settings.actions.reset }}</nph-button>
        <nph-button iconStart="check" [loading]="saving()" (click)="save()">{{ messages.settings.actions.save }}</nph-button>
      </nph-footer-action-bar>
    </ng-template>
  `,
  /* The form recipe: the column stops at layout/max-app and the sections stack space/section apart. */
  styles: `
    :host {
      display: block;
    }
    .form {
      display: flex;
      flex-direction: column;
      gap: var(--nph-space-section);
      max-inline-size: var(--nph-layout-max-app);
    }
  `,
})
export class Settings {
  protected readonly messages = injectMessages();
  private readonly data = inject(SettingsData);
  private readonly toasts = inject(NphToastController);
  private readonly errors = inject(ErrorHandler);
  protected readonly shellActions = inject(ShellActions);
  protected readonly errorText = `${this.messages.states.errorHeading}. ${this.messages.states.errorDescription}`;
  protected readonly barTemplate = viewChild.required<TemplateRef<unknown>>('actionBar');
  protected readonly view = signal<SettingsView>('loading');
  protected readonly saving = signal(false);
  /** What the form goes back to on reset: the settings as last loaded or saved. */
  private readonly initial = signal<UserSettings>(structuredClone(DEFAULT_SETTINGS));
  private readonly model = signal<UserSettings>(structuredClone(DEFAULT_SETTINGS));

  protected readonly settingsForm = form(this.model, (path) => {
    const { profile, notifications, appearance } = this.messages.settings;
    required(path.profile.name, { message: profile.nameRequired });
    validate(path.profile.name, ({ value }) =>
      value().trim().length > 0 && value().trim().length < MIN_NAME_LENGTH ? { kind: 'nameShort', message: profile.nameShort } : undefined,
    );
    required(path.profile.email, { message: profile.emailRequired });
    email(path.profile.email, { message: profile.emailInvalid });
    pattern(path.profile.phone, /^$|^[\d\s()+-]{8,20}$/, { message: profile.phoneInvalid });
    maxLength(path.profile.bio, MAX_BIO_LENGTH, { message: profile.bioLong });
    required(path.notifications.digest, { message: notifications.digestRequired });
    min(path.notifications.dailyLimit, 1, { message: notifications.dailyLimitMin });
    max(path.notifications.dailyLimit, MAX_DAILY_LIMIT, { message: notifications.dailyLimitMax });
    /* The summary goes by e-mail: with the e-mail switch off there is nothing to choose. */
    disabled(path.notifications.digest, ({ valueOf }) => !valueOf(path.notifications.email));
    required(path.appearance.brand, { message: appearance.brandRequired });
    required(path.appearance.colorScheme, { message: appearance.colorSchemeRequired });
  });

  constructor() {
    void this.load();
    /* The Shell draws the bar while the form is on screen. */
    effect(() => this.shellActions.template.set(this.view() === 'ready' ? this.barTemplate() : null));
    /* The theme follows the form, so the person sees the choice at once. */
    effect(() => applyTheme(this.model().appearance));
    inject(DestroyRef).onDestroy(() => {
      this.shellActions.template.set(null);
      const saved = this.data.saved();
      if (saved) {
        applyTheme(saved.appearance);
      }
    });
  }

  /** Reads the settings; the form starts from them. The retry of the error state calls it again. */
  protected async load(): Promise<void> {
    this.view.set('loading');
    try {
      const settings = await this.data.load();
      this.initial.set(settings);
      this.settingsForm().reset(structuredClone(settings));
      this.view.set('ready');
    } catch {
      this.view.set('error');
    }
  }

  /** Validates and saves. An invalid form saves nothing and shows its errors; a failure is a toast and the form keeps what was typed. */
  protected async save(): Promise<void> {
    if (this.saving()) {
      return;
    }
    await submit(this.settingsForm, async () => {
      const settings = structuredClone(this.model());
      this.saving.set(true);
      try {
        await this.data.save(settings);
        this.initial.set(settings);
        this.settingsForm().reset(structuredClone(settings));
        this.notify(this.messages.settings.toasts.saved, 'success');
      } catch {
        this.notify(this.messages.settings.toasts.failed, 'error');
      } finally {
        this.saving.set(false);
      }
    });
  }

  /** Goes back to the last loaded or saved settings, with no error shown and the theme as it was. */
  protected reset(): void {
    this.settingsForm().reset(structuredClone(this.initial()));
  }

  private notify(description: string, severity: 'success' | 'error'): void {
    void this.toasts
      .create({ description, severity })
      .then((toast) => toast.present())
      .catch((error: unknown) => this.errors.handleError(error));
  }
}
