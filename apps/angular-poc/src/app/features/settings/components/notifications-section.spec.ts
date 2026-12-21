/**
 * The notifications section: the switches that are not form controls (read and written by hand), the radios of the digest that the e-mail
 * switch disables, the checkboxes and the slider.
 */
import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { disabled, form, max, min, required } from '@angular/forms/signals';
import type { NphCheckbox } from '@iatec/nephos/nph-checkbox';
import type { NphField } from '@iatec/nephos/nph-field';
import type { NphRadio } from '@iatec/nephos/nph-radio';
import type { NphSlider } from '@iatec/nephos/nph-slider';
import type { NphSwitch } from '@iatec/nephos/nph-switch';
import { appConfig } from '../../../app.config';
import { fillMessage } from '../../../core/messages/messages';
import { messagesPtBr } from '../../../core/messages/messages.pt-BR';
import { DEFAULT_SETTINGS } from '../settings-data';
import { check, flip } from '../settings-testing';
import { DIGESTS, type UserSettings } from '../user-settings.model';
import { NotificationsSection } from './notifications-section';

const { notifications: texts } = messagesPtBr.settings;

@Component({ imports: [NotificationsSection], template: `<app-notifications-section [notifications]="settingsForm.notifications" />` })
class Host {
  readonly model = signal<UserSettings>(structuredClone(DEFAULT_SETTINGS));
  readonly settingsForm = form(this.model, (path) => {
    required(path.notifications.digest, { message: texts.digestRequired });
    min(path.notifications.dailyLimit, 1, { message: texts.dailyLimitMin });
    max(path.notifications.dailyLimit, 50, { message: texts.dailyLimitMax });
    disabled(path.notifications.push, ({ valueOf }) => valueOf(path.notifications.reports));
    disabled(path.notifications.digest, ({ valueOf }) => !valueOf(path.notifications.email));
  });
}

async function render(change?: (model: UserSettings) => void): Promise<ComponentFixture<Host>> {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture = TestBed.createComponent(Host);
  if (change) {
    fixture.componentInstance.model.update((model) => {
      const next = structuredClone(model);
      change(next);
      return next;
    });
  }
  await fixture.whenStable();
  return fixture;
}

const switches = (fixture: ComponentFixture<Host>): NphSwitch[] => Array.from(fixture.nativeElement.querySelectorAll('nph-switch'));
const radios = (fixture: ComponentFixture<Host>): NphRadio[] => Array.from(fixture.nativeElement.querySelectorAll('nph-radio'));
const checkboxes = (fixture: ComponentFixture<Host>): NphCheckbox[] => Array.from(fixture.nativeElement.querySelectorAll('nph-checkbox'));
const slider = (fixture: ComponentFixture<Host>): NphSlider => fixture.nativeElement.querySelector('nph-slider') as NphSlider;
const fields = (fixture: ComponentFixture<Host>): NphField[] => Array.from(fixture.nativeElement.querySelectorAll('nph-field'));

describe('the notifications section', () => {
  it('is a form section named by the dictionary, with the switches in a named group', async () => {
    const fixture = await render();
    const section = fixture.nativeElement.querySelector('nph-form-section') as unknown as { heading: string };
    expect(section.heading).toBe(texts.heading);
    expect(fixture.nativeElement.querySelector('nph-form-section > p.description')?.textContent).toBe(texts.description);
    expect(fixture.nativeElement.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(texts.switches);
    expect(switches(fixture).map((item) => item.text)).toEqual([texts.email, texts.push]);
  });

  describe('the switches', () => {
    it('show the value of the fields', async () => {
      const fixture = await render();
      expect(switches(fixture).map((item) => item.checked)).toEqual([true, false]);
    });

    it('write the new state into the field and mark it touched when the person flips them', async () => {
      const fixture = await render();
      const push = fixture.componentInstance.settingsForm.notifications.push();
      expect(push.touched()).toBe(false);
      flip(switches(fixture)[1] as NphSwitch);
      await fixture.whenStable();
      expect(fixture.componentInstance.model().notifications.push).toBe(true);
      expect(push.touched()).toBe(true);
      flip(switches(fixture)[1] as NphSwitch);
      await fixture.whenStable();
      expect(fixture.componentInstance.model().notifications.push).toBe(false);
    });

    it('follow a change of the field made by code, which says nothing', async () => {
      const fixture = await render();
      fixture.componentInstance.settingsForm.notifications.push().value.set(true);
      await fixture.whenStable();
      expect(switches(fixture)[1]?.checked).toBe(true);
    });

    it('are disabled when the schema disables their field', async () => {
      const fixture = await render((model) => {
        model.notifications.reports = true;
      });
      expect(switches(fixture).map((item) => item.disabled)).toEqual([false, true]);
    });
  });

  describe('the digest', () => {
    it('has a radio for each frequency, with the words of the dictionary, and the one of the field checked', async () => {
      const fixture = await render();
      expect(radios(fixture).map((radio) => radio.getAttribute('value'))).toEqual([...DIGESTS]);
      expect(radios(fixture).map((radio) => radio.text)).toEqual(Object.values(texts.digests));
      expect(radios(fixture).map((radio) => radio.checked)).toEqual([false, true, false]);
      expect(fields(fixture)[0]?.help).toBe(texts.digestHelp);
    });

    it('writes the frequency the person picks into the field', async () => {
      const fixture = await render();
      check(radios(fixture)[2] as NphRadio);
      await fixture.whenStable();
      expect(fixture.componentInstance.model().notifications.digest).toBe('never');
    });

    it('is disabled while the e-mail is off, and available again when it is on', async () => {
      const fixture = await render();
      flip(switches(fixture)[0] as NphSwitch);
      await fixture.whenStable();
      expect(radios(fixture).every((radio) => radio.disabled)).toBe(true);
      flip(switches(fixture)[0] as NphSwitch);
      await fixture.whenStable();
      expect(radios(fixture).some((radio) => radio.disabled)).toBe(false);
    });

    it('shows its error once the field was touched', async () => {
      const fixture = await render((model) => {
        model.notifications.digest = '';
      });
      expect(fields(fixture)[0]?.error).toBe('');
      fixture.componentInstance.settingsForm.notifications.digest().markAsTouched();
      await fixture.whenStable();
      expect(fields(fixture)[0]?.error).toBe(texts.digestRequired);
    });
  });

  describe('the topics and the limit', () => {
    it('are two checkboxes bound to the fields', async () => {
      const fixture = await render();
      expect(checkboxes(fixture).map((box) => [box.text, box.checked])).toEqual([
        [texts.mentions, true],
        [texts.reports, false],
      ]);
      flip(checkboxes(fixture)[1] as NphCheckbox);
      await fixture.whenStable();
      expect(fixture.componentInstance.model().notifications.reports).toBe(true);
    });

    it('is a slider limited by the schema, that says how many alerts it holds', async () => {
      const fixture = await render();
      expect([slider(fixture).min, slider(fixture).max, slider(fixture).value]).toEqual([1, 50, 10]);
      expect(fields(fixture)[2]?.help).toBe(fillMessage(texts.dailyLimitHelp, { count: '10' }));
      fixture.componentInstance.settingsForm.notifications.dailyLimit().value.set(30);
      await fixture.whenStable();
      expect(fields(fixture)[2]?.help).toBe(fillMessage(texts.dailyLimitHelp, { count: '30' }));
    });

    it('writes the limit the person picks into the field', async () => {
      const fixture = await render();
      slider(fixture).value = 20;
      slider(fixture).dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      slider(fixture).dispatchEvent(new Event('change', { bubbles: true }));
      await fixture.whenStable();
      expect(fixture.componentInstance.model().notifications.dailyLimit).toBe(20);
    });

    it('shows the error of a limit out of range once the field was touched', async () => {
      const fixture = await render((model) => {
        model.notifications.dailyLimit = 0;
      });
      fixture.componentInstance.settingsForm.notifications.dailyLimit().markAsTouched();
      await fixture.whenStable();
      expect(fields(fixture)[2]?.error).toBe(texts.dailyLimitMin);
    });
  });
});
