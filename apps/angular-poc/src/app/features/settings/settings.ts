import { ChangeDetectionStrategy, Component, DestroyRef, effect, ErrorHandler, inject, signal } from '@angular/core';
import { disabled, email, form, maxLength, max, min, pattern, required, submit, validate } from '@angular/forms/signals';
import { NphButtonDirective } from '@iatec/nephos-angular/nph-button';
import { NphSkeletonDirective } from '@iatec/nephos-angular/nph-skeleton';
import { NphToastController } from '@iatec/nephos-angular/toast';
import { injectMessages } from '../../core/messages/messages';
import { ErrorState } from '../../shared/components/error-state';
import { PageHeader } from '../../shared/components/page-header';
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
 * The settings: a form of three sections in Signal Forms. Each error shows in `nph-field` once the field was touched or a save was tried;
 * saving is asynchronous; resetting goes back to what was last loaded or saved; and the brand and the color scheme are written to the
 * document as they change, so the person sees the choice before saving it. Leaving the page with an unsaved choice puts the saved theme back.
 */
@Component({
  selector: 'app-settings',
  imports: [AppearanceSection, ErrorState, NotificationsSection, NphButtonDirective, NphSkeletonDirective, PageHeader, ProfileSection],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [heading]="messages.navigation.settings" [description]="messages.pages.settingsDescription" />
    @switch (view()) {
      @case ('loading') {
        <section class="skeleton" aria-busy="true" [attr.aria-label]="messages.settings.loading">
          @for (placeholder of placeholders; track placeholder) {
            <nph-skeleton shape="block" class="section-skeleton" />
          }
        </section>
      }
      @case ('error') {
        <app-error-state
          [heading]="messages.states.errorHeading"
          [description]="messages.states.errorDescription"
          [retryText]="messages.states.retry"
          (retry)="load()"
        />
      }
      @case ('ready') {
        <form class="form" novalidate (submit)="$event.preventDefault(); save()" (reset)="$event.preventDefault(); reset()">
          <app-profile-section [profile]="settingsForm.profile" />
          <app-notifications-section [notifications]="settingsForm.notifications" />
          <app-appearance-section [appearance]="settingsForm.appearance" />
          <div class="actions">
            <nph-button
              severity="secondary"
              emphasis="outline"
              [disabled]="saving()"
              (click)="reset()"
            >
              {{ messages.settings.actions.reset }}
            </nph-button>
            <nph-button [loading]="saving()" (click)="save()">{{ messages.settings.actions.save }}</nph-button>
          </div>
        </form>
      }
    }
  `,
  styles: `
    :host {
      display: block;
    }
    app-page-header {
      margin-block-end: var(--nph-space-section);
    }
    .form,
    .skeleton {
      display: flex;
      flex-direction: column;
      gap: var(--nph-space-section);
    }
    .section-skeleton {
      block-size: var(--nph-chart-plot-height);
    }
    .actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--nph-space-inline);
    }
  `,
})
export class Settings {
  protected readonly messages = injectMessages();
  private readonly data = inject(SettingsData);
  private readonly toasts = inject(NphToastController);
  private readonly errors = inject(ErrorHandler);
  protected readonly placeholders = [0, 1, 2];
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
    /* The theme follows the form, so the person sees the choice at once. */
    effect(() => applyTheme(this.model().appearance));
    inject(DestroyRef).onDestroy(() => {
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
