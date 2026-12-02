/** The settings in memory and the application's hold on them: load, save, a store for each call, and the saved copy that is never the one being edited. */
import { TestBed } from '@angular/core/testing';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { DEFAULT_BRAND, DEFAULT_COLOR_SCHEME } from './user-settings.model';
import { createInMemorySettings, DEFAULT_SETTINGS, SETTINGS_SOURCE, SettingsData } from './settings-data';

describe('the settings in memory', () => {
  it('start with the defaults, as a copy nobody else holds', async () => {
    const source = createInMemorySettings(0);
    const loaded = await source.load();
    expect(loaded).toEqual(DEFAULT_SETTINGS);
    expect(loaded).not.toBe(DEFAULT_SETTINGS);
    loaded.profile.name = 'changed';
    expect((await source.load()).profile.name).toBe(DEFAULT_SETTINGS.profile.name);
  });

  it('keep what was saved, as a copy', async () => {
    const source = createInMemorySettings(0);
    const settings = structuredClone(DEFAULT_SETTINGS);
    settings.profile.name = 'Grace Hopper';
    await source.save(settings);
    settings.profile.name = 'changed later';
    expect((await source.load()).profile.name).toBe('Grace Hopper');
  });

  it('make a store of their own on each call', async () => {
    const one = createInMemorySettings(0);
    await one.save({ ...DEFAULT_SETTINGS, profile: { ...DEFAULT_SETTINGS.profile, name: 'Grace Hopper' } });
    expect((await createInMemorySettings(0).load()).profile.name).toBe(DEFAULT_SETTINGS.profile.name);
  });

  it('have defaults with a brand, a scheme and a digest the design system and the form know', () => {
    expect(DEFAULT_SETTINGS.appearance).toEqual({ brand: DEFAULT_BRAND, colorScheme: DEFAULT_COLOR_SCHEME });
    expect(DEFAULT_SETTINGS.notifications.digest).toBe('weekly');
    expect(DEFAULT_SETTINGS.notifications.dailyLimit).toBeGreaterThanOrEqual(1);
  });
});

describe('what the application holds of the settings', () => {
  function create(source = createInMemorySettings(0)): SettingsData {
    TestBed.configureTestingModule({ providers: [{ provide: SIMULATED_LATENCY, useValue: 0 }, { provide: SETTINGS_SOURCE, useValue: source }] });
    return TestBed.inject(SettingsData);
  }

  it('holds nothing before the first load, and what was loaded after it', async () => {
    const data = create();
    expect(data.saved()).toBeUndefined();
    const loaded = await data.load();
    expect(data.saved()).toBe(loaded);
  });

  it('holds what was saved, as a copy', async () => {
    const data = create();
    const settings = structuredClone(DEFAULT_SETTINGS);
    settings.appearance.brand = 'rh';
    await data.save(settings);
    settings.appearance.brand = 'igrejas';
    expect(data.saved()?.appearance.brand).toBe('rh');
  });

  it('holds what it had when the save fails, and the failure reaches the caller', async () => {
    const data = create({ ...createInMemorySettings(0), save: () => Promise.reject(new Error('offline')) });
    await data.load();
    await expect(data.save({ ...DEFAULT_SETTINGS, appearance: { brand: 'rh', colorScheme: 'dark' } })).rejects.toThrow('offline');
    expect(data.saved()?.appearance.brand).toBe(DEFAULT_BRAND);
  });

  it('is one for the whole application', () => {
    create();
    expect(TestBed.inject(SettingsData)).toBe(TestBed.inject(SettingsData));
  });
});
