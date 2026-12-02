import { inject, Injectable, InjectionToken, signal } from '@angular/core';
import { answerAfter, SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { DEFAULT_BRAND, DEFAULT_COLOR_SCHEME, type UserSettings } from './user-settings.model';

/** Where the settings come from and go to. The application keeps them in memory; a test gives its own answers. */
export interface SettingsSource {
  load(): Promise<UserSettings>;
  save(settings: UserSettings): Promise<void>;
}

/** What a person starts with: the theme the page was served with, and a few choices on. */
export const DEFAULT_SETTINGS: UserSettings = {
  profile: {
    name: 'Ada Lovelace',
    email: 'ada@nephos.example',
    phone: '',
    bio: '<p>Analytical Engine programmer.</p>',
  },
  notifications: {
    email: true,
    push: false,
    digest: 'weekly',
    mentions: true,
    reports: false,
    dailyLimit: 10,
  },
  appearance: {
    brand: DEFAULT_BRAND,
    colorScheme: DEFAULT_COLOR_SCHEME,
  },
};

/** The settings in memory, answering after `latency` milliseconds. Each call makes a store of its own. Nothing is persisted. */
export function createInMemorySettings(latency: number): SettingsSource {
  let stored: UserSettings = structuredClone(DEFAULT_SETTINGS);
  return {
    load: () => answerAfter(latency, () => structuredClone(stored)),
    save: (settings) =>
      answerAfter(latency, () => {
        stored = structuredClone(settings);
      }),
  };
}

export const SETTINGS_SOURCE = new InjectionToken<SettingsSource>('SETTINGS_SOURCE', {
  providedIn: 'root',
  factory: () => createInMemorySettings(inject(SIMULATED_LATENCY)),
});

/**
 * The settings the application holds while it runs. It is the application's, not the page's: the theme the person saved is still the
 * theme after they leave the page, and the page restores it when it closes with changes the person did not save.
 */
@Injectable({ providedIn: 'root' })
export class SettingsData {
  private readonly source = inject(SETTINGS_SOURCE);
  private readonly savedSettings = signal<UserSettings | undefined>(undefined);
  /** The settings as last loaded or saved, or `undefined` before the first load. */
  readonly saved = this.savedSettings.asReadonly();

  async load(): Promise<UserSettings> {
    const settings = await this.source.load();
    this.savedSettings.set(settings);
    return settings;
  }

  async save(settings: UserSettings): Promise<void> {
    await this.source.save(settings);
    this.savedSettings.set(structuredClone(settings));
  }
}
