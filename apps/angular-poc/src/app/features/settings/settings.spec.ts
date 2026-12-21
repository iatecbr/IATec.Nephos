/**
 * The settings page with no latency: it loads, validates each field, shows an error only after the field was touched or a save was tried,
 * saves, resets, disables the summary with the e-mail off, and writes the brand and the scheme to the document as they change.
 */
import { DeferBlockBehavior, DeferBlockState, TestBed, type ComponentFixture } from '@angular/core/testing';
import type { NphField } from '@iatec/nephos/nph-field';
import type { NphInput } from '@iatec/nephos/nph-input';
import type { NphRadio } from '@iatec/nephos/nph-radio';
import type { NphSelect } from '@iatec/nephos/nph-select';
import type { NphSlider } from '@iatec/nephos/nph-slider';
import type { NphSwitch } from '@iatec/nephos/nph-switch';
import { appConfig } from '../../app.config';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { fillMessage } from '../../core/messages/messages';
import { messagesPtBr } from '../../core/messages/messages.pt-BR';
import { Settings } from './settings';
import { createInMemorySettings, DEFAULT_SETTINGS, SETTINGS_SOURCE, SettingsData, type SettingsSource } from './settings-data';
import { check, choose, clearPage, deferred, flip, leave, toasts, typeInto } from './settings-testing';
import { BRANDS, DEFAULT_BRAND, DEFAULT_COLOR_SCHEME, type UserSettings } from './user-settings.model';

const { settings: texts } = messagesPtBr;

async function start(override: (memory: SettingsSource) => Partial<SettingsSource> = () => ({})): Promise<ComponentFixture<Settings>> {
  const memory = createInMemorySettings(0);
  TestBed.configureTestingModule({
    deferBlockBehavior: DeferBlockBehavior.Manual,
    providers: [...appConfig.providers, { provide: SIMULATED_LATENCY, useValue: 0 }, { provide: SETTINGS_SOURCE, useValue: { ...memory, ...override(memory) } }],
  });
  const fixture = TestBed.createComponent(Settings);
  await fixture.whenStable();
  return fixture;
}

const root = (fixture: ComponentFixture<Settings>): HTMLElement => fixture.nativeElement as HTMLElement;
const field = (fixture: ComponentFixture<Settings>, label: string): NphField => {
  const found = Array.from(root(fixture).querySelectorAll<NphField>('nph-field')).find((candidate) => candidate.label === label);
  if (!found) {
    throw new Error(`no field named ${label}`);
  }
  return found;
};
const control = <T extends Element>(fixture: ComponentFixture<Settings>, label: string, selector: string): T => field(fixture, label).querySelector(selector) as T;
const nameInput = (fixture: ComponentFixture<Settings>): NphInput => control(fixture, texts.profile.name, 'nph-input');
const emailInput = (fixture: ComponentFixture<Settings>): NphInput => control(fixture, texts.profile.email, 'nph-input');
const phoneInput = (fixture: ComponentFixture<Settings>): NphInput => control(fixture, texts.profile.phone, 'nph-input');
const slider = (fixture: ComponentFixture<Settings>): NphSlider => control(fixture, texts.notifications.dailyLimit, 'nph-slider');
const brandSelect = (fixture: ComponentFixture<Settings>): NphSelect => control(fixture, texts.appearance.brand, 'nph-select');
const radios = (fixture: ComponentFixture<Settings>, label: string): NphRadio[] => Array.from(field(fixture, label).querySelectorAll<NphRadio>('nph-radio'));
const switches = (fixture: ComponentFixture<Settings>): NphSwitch[] => Array.from(root(fixture).querySelectorAll<NphSwitch>('nph-switch'));
const buttons = (fixture: ComponentFixture<Settings>): HTMLElement[] => Array.from(root(fixture).querySelectorAll<HTMLElement>('nph-footer-action-bar nph-button'));
const html = document.documentElement;

/** Lets the form validate and Angular draw. */
async function settle(fixture: ComponentFixture<Settings>): Promise<void> {
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await fixture.whenStable();
}

afterEach(() => clearPage());

describe('the settings page', () => {
  describe('loading', () => {
    it('shows the skeleton, named and busy, until the settings arrive, and then the three sections', async () => {
      const answer = deferred<UserSettings>();
      TestBed.configureTestingModule({
        providers: [...appConfig.providers, { provide: SETTINGS_SOURCE, useValue: { ...createInMemorySettings(0), load: () => answer.promise } }],
      });
      const fixture = TestBed.createComponent(Settings);
      fixture.detectChanges();
      const loading = root(fixture).querySelector('nph-empty-and-loading-states') as unknown as { state: string; lines: number; loadingLabel: string };
      expect([loading.state, loading.lines, loading.loadingLabel]).toEqual(['loading', 6, texts.loading]);
      expect(root(fixture).querySelector('form')).toBeNull();
      expect(root(fixture).querySelector('nph-footer-action-bar')).toBeNull();
      answer.resolve(structuredClone(DEFAULT_SETTINGS));
      await settle(fixture);
      expect(root(fixture).querySelector('nph-empty-and-loading-states')).toBeNull();
      expect(Array.from(root(fixture).querySelectorAll('nph-form-section')).map((section) => (section as unknown as { heading: string }).heading)).toEqual([
        texts.profile.heading,
        texts.notifications.heading,
        texts.appearance.heading,
      ]);
    });

    it('shows the error with a retry that reads again and shows the form when it works', async () => {
      let attempts = 0;
      const fixture = await start((memory) => ({ load: () => (++attempts === 1 ? Promise.reject(new Error('offline')) : memory.load()) }));
      const failure = root(fixture).querySelector('nph-empty-and-loading-states') as unknown as { state: string; errorText: string; retryLabel: string };
      expect([failure.state, failure.errorText, failure.retryLabel]).toEqual([
        'error',
        `${messagesPtBr.states.errorHeading}. ${messagesPtBr.states.errorDescription}`,
        messagesPtBr.states.retry,
      ]);
      expect(root(fixture).querySelector('form')).toBeNull();
      root(fixture).querySelector('nph-empty-and-loading-states')?.dispatchEvent(new CustomEvent('nph-action', { detail: {}, bubbles: true }));
      await settle(fixture);
      expect(attempts).toBe(2);
      expect(root(fixture).querySelector('form')).not.toBeNull();
    });

    it('draws the title in the page header and the save bar as the action bar of the page, with its label and the status while it saves', async () => {
      const answer = deferred<void>();
      const fixture = await start(() => ({ save: () => answer.promise }));
      expect(root(fixture).querySelector('nph-page-header')?.firstChild?.textContent?.trim()).toBe(messagesPtBr.navigation.settings);
      const bar = root(fixture).querySelector('nph-footer-action-bar') as unknown as { label: string; status: string };
      expect([bar.label, bar.status]).toEqual([texts.actions.label, '']);
      expect(buttons(fixture).map((button) => button.getAttribute('slot'))).toEqual(['cancel', null]);
      buttons(fixture)[1]?.click();
      await settle(fixture);
      expect(bar.status).toBe(texts.actions.saving);
      answer.resolve();
      await settle(fixture);
      expect(bar.status).toBe('');
    });
    it('starts the form from the settings that were loaded', async () => {
      const loaded: UserSettings = {
        profile: { name: 'Grace Hopper', email: 'grace@nephos.example', phone: '11 99999-0000', bio: '<p>Compiler.</p>' },
        notifications: { email: false, push: true, digest: 'daily', mentions: false, reports: true, dailyLimit: 25 },
        appearance: { brand: 'rh', colorScheme: 'dark' },
      };
      const fixture = await start(() => ({ load: () => Promise.resolve(structuredClone(loaded)) }));
      await settle(fixture);
      expect(nameInput(fixture).value).toBe('Grace Hopper');
      expect(emailInput(fixture).value).toBe('grace@nephos.example');
      expect(phoneInput(fixture).value).toBe('11 99999-0000');
      expect(switches(fixture).map((item) => item.checked)).toEqual([false, true]);
      expect(radios(fixture, texts.notifications.digest).map((radio) => radio.checked)).toEqual([true, false, false]);
      expect(brandSelect(fixture).value).toBe('rh');
      expect(slider(fixture).value).toBe(25);
      expect(html.getAttribute('data-nph-brand')).toBe('rh');
      expect(html.getAttribute('data-nph-color-scheme')).toBe('dark');
    });
  });

  describe('the editor of the presentation', () => {
    it('waits for its block, and then holds the presentation that was loaded', async () => {
      const fixture = await start();
      expect(root(fixture).querySelector('nph-rich-text-editor')).toBeNull();
      expect(root(fixture).querySelector('nph-skeleton[shape="block"]')).not.toBeNull();
      const [block] = await fixture.getDeferBlocks();
      await block?.render(DeferBlockState.Complete);
      await settle(fixture);
      const editor = root(fixture).querySelector('nph-rich-text-editor') as unknown as { value: string; texts: unknown };
      expect(editor.value).toBe(DEFAULT_SETTINGS.profile.bio);
      expect(editor.texts).toEqual(messagesPtBr.richTextEditor);
    });
  });

  describe('when it shows an error', () => {
    it('says nothing until the person leaves a field, and then only for that field', async () => {
      const fixture = await start();
      typeInto(nameInput(fixture), '');
      await settle(fixture);
      expect(field(fixture, texts.profile.name).error).toBe('');
      leave(nameInput(fixture));
      await settle(fixture);
      expect(field(fixture, texts.profile.name).error).toBe(texts.profile.nameRequired);
      expect(field(fixture, texts.profile.email).error).toBe('');
    });

    it.each([
      ['', 'nameRequired'],
      ['ab', 'nameShort'],
      ['  a ', 'nameShort'],
    ] as const)('refuses the name "%s" with %s', async (name, message) => {
      const fixture = await start();
      typeInto(nameInput(fixture), name);
      leave(nameInput(fixture));
      await settle(fixture);
      expect(field(fixture, texts.profile.name).error).toBe(texts.profile[message]);
    });

    it.each([
      ['', 'emailRequired'],
      ['ada', 'emailInvalid'],
      ['ada@', 'emailInvalid'],
    ] as const)('refuses the e-mail "%s" with %s', async (value, message) => {
      const fixture = await start();
      typeInto(emailInput(fixture), value);
      leave(emailInput(fixture));
      await settle(fixture);
      expect(field(fixture, texts.profile.email).error).toBe(texts.profile[message]);
    });

    it.each(['abc', '12345', 'phone 123456789'])('refuses the phone "%s", and accepts a phone with a code or nothing', async (phone) => {
      const fixture = await start();
      typeInto(phoneInput(fixture), phone);
      leave(phoneInput(fixture));
      await settle(fixture);
      expect(field(fixture, texts.profile.phone).error).toBe(texts.profile.phoneInvalid);
      typeInto(phoneInput(fixture), '+55 (11) 99999-0000');
      await settle(fixture);
      expect(field(fixture, texts.profile.phone).error).toBe('');
      typeInto(phoneInput(fixture), '');
      await settle(fixture);
      expect(field(fixture, texts.profile.phone).error).toBe('');
    });

    it.each([
      [0, 'dailyLimitMin'],
      [51, 'dailyLimitMax'],
    ] as const)('refuses a loaded limit of %d alerts with %s, as the slider cannot be dragged out of its range', async (limit, message) => {
      const loaded: UserSettings = {
        ...structuredClone(DEFAULT_SETTINGS),
        notifications: { ...DEFAULT_SETTINGS.notifications, dailyLimit: limit },
      };
      const save = vi.fn(() => Promise.resolve());
      const fixture = await start(() => ({ load: () => Promise.resolve(structuredClone(loaded)), save }));
      buttons(fixture)[1]?.click();
      await vi.waitFor(() => expect(field(fixture, texts.notifications.dailyLimit).error).toBe(texts.notifications[message]));
      expect(save).not.toHaveBeenCalled();
    });

    it('limits the slider to 1 and 50 alerts and says how many it holds', async () => {
      const fixture = await start();
      expect([slider(fixture).min, slider(fixture).max, slider(fixture).step]).toEqual([1, 50, 1]);
      expect(field(fixture, texts.notifications.dailyLimit).help).toBe(fillMessage(texts.notifications.dailyLimitHelp, { count: '10' }));
    });

    it('asks for the digest, the brand and the scheme when the loaded settings have none', async () => {
      const empty: UserSettings = {
        ...structuredClone(DEFAULT_SETTINGS),
        notifications: { ...DEFAULT_SETTINGS.notifications, digest: '' },
        appearance: { brand: '', colorScheme: '' },
      };
      const fixture = await start(() => ({ load: () => Promise.resolve(structuredClone(empty)) }));
      buttons(fixture)[1]?.click();
      await vi.waitFor(() => expect(field(fixture, texts.appearance.brand).error).toBe(texts.appearance.brandRequired));
      expect(field(fixture, texts.appearance.colorScheme).error).toBe(texts.appearance.colorSchemeRequired);
      expect(field(fixture, texts.notifications.digest).error).toBe(texts.notifications.digestRequired);
    });

    it('shows every error at once when the person tries to save, and saves nothing', async () => {
      const save = vi.fn(() => Promise.resolve());
      const fixture = await start(() => ({ save }));
      typeInto(nameInput(fixture), '');
      typeInto(emailInput(fixture), '');
      buttons(fixture)[1]?.click();
      await vi.waitFor(() => expect(field(fixture, texts.profile.name).error).toBe(texts.profile.nameRequired));
      expect(field(fixture, texts.profile.email).error).toBe(texts.profile.emailRequired);
      expect(save).not.toHaveBeenCalled();
      expect(toasts()).toEqual([]);
    });

    it('takes the error away once the field is right', async () => {
      const fixture = await start();
      typeInto(nameInput(fixture), '');
      leave(nameInput(fixture));
      await settle(fixture);
      typeInto(nameInput(fixture), 'Ada');
      await settle(fixture);
      expect(field(fixture, texts.profile.name).error).toBe('');
    });
  });

  describe('save', () => {
    it('saves what the person changed, tells it in a toast and keeps the new values as the ones to go back to', async () => {
      const save = vi.fn<SettingsSource['save']>(() => Promise.resolve());
      const fixture = await start(() => ({ save }));
      typeInto(nameInput(fixture), 'Grace Hopper');
      typeInto(phoneInput(fixture), '11 99999-0000');
      flip(switches(fixture)[1] as NphSwitch);
      check(radios(fixture, texts.notifications.digest)[0] as NphRadio);
      choose(brandSelect(fixture), BRANDS[4]);
      await settle(fixture);
      buttons(fixture)[1]?.click();
      await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(1));
      expect(save.mock.calls[0]?.[0]).toMatchObject({
        profile: { name: 'Grace Hopper', phone: '11 99999-0000' },
        notifications: { push: true, digest: 'daily', dailyLimit: 10 },
        appearance: { brand: BRANDS[4], colorScheme: 'light' },
      });
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'success', description: texts.toasts.saved }]));
      expect(TestBed.inject(SettingsData).saved()?.profile.name).toBe('Grace Hopper');
      typeInto(nameInput(fixture), 'Someone Else');
      await settle(fixture);
      const reset = buttons(fixture)[0] as unknown as { disabled: boolean };
      expect([reset.disabled, nameInput(fixture).value]).toEqual([false, 'Someone Else']);
      buttons(fixture)[0]?.click();
      await settle(fixture);
      expect(nameInput(fixture).value).toBe('Grace Hopper');
    });

    it('loads the save button and blocks Reset while it saves, and sends one request however many times it is pressed', async () => {
      const answer = deferred<void>();
      const save = vi.fn<SettingsSource['save']>(() => answer.promise);
      const fixture = await start(() => ({ save }));
      buttons(fixture)[1]?.click();
      await vi.waitFor(() => expect((buttons(fixture)[1] as unknown as { loading: boolean }).loading).toBe(true));
      buttons(fixture)[1]?.click();
      expect((buttons(fixture)[0] as unknown as { disabled: boolean }).disabled).toBe(true);
      expect(save).toHaveBeenCalledTimes(1);
      answer.resolve();
      await vi.waitFor(() => expect((buttons(fixture)[1] as unknown as { loading: boolean }).loading).toBe(false));
      expect(save).toHaveBeenCalledTimes(1);
      /* The toast controller loads its element on demand: the test waits for the toast it caused, so it does not reach the next test. */
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'success', description: texts.toasts.saved }]));
    });

    it('tells a failure in an error toast, keeps what the person typed and leaves them to try again', async () => {
      let attempts = 0;
      const fixture = await start((memory) => ({ save: (settings) => (++attempts === 1 ? Promise.reject(new Error('offline')) : memory.save(settings)) }));
      typeInto(nameInput(fixture), 'Grace Hopper');
      buttons(fixture)[1]?.click();
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'error', description: texts.toasts.failed }]));
      expect(nameInput(fixture).value).toBe('Grace Hopper');
      expect(TestBed.inject(SettingsData).saved()?.profile.name).toBe(DEFAULT_SETTINGS.profile.name);
      buttons(fixture)[1]?.click();
      await vi.waitFor(() => expect(toasts().at(-1)).toEqual({ severity: 'success', description: texts.toasts.saved }));
      expect(attempts).toBe(2);
    });
  });

  describe('reset', () => {
    it('goes back to the loaded settings in every field, with no error shown', async () => {
      const fixture = await start();
      typeInto(nameInput(fixture), '');
      leave(nameInput(fixture));
      typeInto(phoneInput(fixture), 'abc');
      flip(switches(fixture)[0] as NphSwitch);
      choose(brandSelect(fixture), 'rh');
      await settle(fixture);
      expect(field(fixture, texts.profile.name).error).toBe(texts.profile.nameRequired);
      buttons(fixture)[0]?.click();
      await settle(fixture);
      expect(nameInput(fixture).value).toBe(DEFAULT_SETTINGS.profile.name);
      expect(phoneInput(fixture).value).toBe('');
      expect(switches(fixture)[0]?.checked).toBe(true);
      expect(brandSelect(fixture).value).toBe(DEFAULT_BRAND);
      expect(field(fixture, texts.profile.name).error).toBe('');
      expect(field(fixture, texts.profile.phone).error).toBe('');
    });
  });

  describe('a disabled field', () => {
    it('disables the digest while the e-mail switch is off, and enables it again when it is on', async () => {
      const fixture = await start();
      expect(radios(fixture, texts.notifications.digest).map((radio) => radio.disabled)).toEqual([false, false, false]);
      flip(switches(fixture)[0] as NphSwitch);
      await settle(fixture);
      expect(switches(fixture)[0]?.checked).toBe(false);
      expect(radios(fixture, texts.notifications.digest).map((radio) => radio.disabled)).toEqual([true, true, true]);
      flip(switches(fixture)[0] as NphSwitch);
      await settle(fixture);
      expect(radios(fixture, texts.notifications.digest).map((radio) => radio.disabled)).toEqual([false, false, false]);
    });

    it('shows no error for the digest while it is disabled', async () => {
      const fixture = await start();
      flip(switches(fixture)[0] as NphSwitch);
      buttons(fixture)[1]?.click();
      await settle(fixture);
      expect(field(fixture, texts.notifications.digest).error).toBe('');
    });
  });

  describe('the theme', () => {
    it('writes the brand and the scheme to the document as the person chooses them', async () => {
      const fixture = await start();
      expect(html.getAttribute('data-nph-brand')).toBe(DEFAULT_BRAND);
      choose(brandSelect(fixture), BRANDS[2]);
      await settle(fixture);
      expect(html.getAttribute('data-nph-brand')).toBe(BRANDS[2]);
      check(radios(fixture, texts.appearance.colorScheme)[1] as NphRadio);
      await settle(fixture);
      expect(html.getAttribute('data-nph-color-scheme')).toBe('dark');
      expect(radios(fixture, texts.appearance.colorScheme).map((radio) => radio.checked)).toEqual([false, true]);
    });

    it('offers the seven brands and the two schemes, with the words of the dictionary', async () => {
      const fixture = await start();
      const options = Array.from(brandSelect(fixture).querySelectorAll('nph-option'));
      expect(options.map((option) => option.getAttribute('value'))).toEqual([...BRANDS]);
      expect(options.map((option) => option.textContent?.trim())).toEqual(Object.values(texts.appearance.brands));
      expect(radios(fixture, texts.appearance.colorScheme).map((radio) => radio.getAttribute('value'))).toEqual(['light', 'dark']);
    });

    it('puts the theme of the document back to the previous one on reset', async () => {
      const fixture = await start();
      choose(brandSelect(fixture), 'igrejas');
      check(radios(fixture, texts.appearance.colorScheme)[1] as NphRadio);
      await settle(fixture);
      expect([html.getAttribute('data-nph-brand'), html.getAttribute('data-nph-color-scheme')]).toEqual(['igrejas', 'dark']);
      buttons(fixture)[0]?.click();
      await settle(fixture);
      expect([html.getAttribute('data-nph-brand'), html.getAttribute('data-nph-color-scheme')]).toEqual([DEFAULT_BRAND, DEFAULT_COLOR_SCHEME]);
    });

    it('keeps the saved theme after saving, and restores it when the page closes with a choice that was not saved', async () => {
      const fixture = await start();
      choose(brandSelect(fixture), BRANDS[1]);
      await settle(fixture);
      buttons(fixture)[1]?.click();
      await vi.waitFor(() => expect(TestBed.inject(SettingsData).saved()?.appearance.brand).toBe(BRANDS[1]));
      await settle(fixture);
      choose(brandSelect(fixture), 'rh');
      await settle(fixture);
      await vi.waitFor(() => expect(html.getAttribute('data-nph-brand')).toBe('rh'));
      fixture.destroy();
      expect(html.getAttribute('data-nph-brand')).toBe(BRANDS[1]);
    });
  });
});
