import { answerAfter } from '../../core/data/simulated-latency';
import type { UserSettings } from './user-settings.model';

/** Where the settings come from and go to. The application keeps them in memory; a test gives its own answers. */
export interface SettingsSource {
  load(): Promise<UserSettings>;
  save(settings: UserSettings): Promise<UserSettings>;
}

const INITIAL: UserSettings = {
  profile: { name: 'Ada Lovelace', email: 'ada@example.com', phone: '(11) 91234-5678', bio: '' },
  notifications: { email: true, push: false, digest: 'weekly', mentions: true, reports: false, dailyLimit: 10 },
  appearance: { brand: 'sistemas', colorScheme: 'light' },
};

/** The settings of the proof application: kept in memory, so nothing is persisted. Each call makes a store of its own. */
export function createInMemorySettings(latency: number): SettingsSource {
  let stored = INITIAL;
  return {
    load: () => answerAfter(latency, () => stored),
    save: (settings) => answerAfter(latency, () => (stored = structuredClone(settings))),
  };
}
