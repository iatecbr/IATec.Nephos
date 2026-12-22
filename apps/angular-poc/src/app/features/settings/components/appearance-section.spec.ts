/** The appearance section: the brand in a select and the scheme in a group of radios, bound to the fields it was given. */
import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { form, required } from '@angular/forms/signals';
import type { NphField } from '@iatec/nephos/nph-field';
import type { NphRadio } from '@iatec/nephos/nph-radio';
import type { NphSelect } from '@iatec/nephos/nph-select';
import { appConfig } from '../../../app.config';
import { messagesPtBr } from '../../../core/messages/messages.pt-BR';
import { DEFAULT_SETTINGS } from '../settings-data';
import { check, choose, leave } from '../settings-testing';
import { BRANDS, COLOR_SCHEMES, DEFAULT_BRAND, type UserSettings } from '../user-settings.model';
import { AppearanceSection } from './appearance-section';

const { appearance: texts } = messagesPtBr.settings;

@Component({ imports: [AppearanceSection], template: `<app-appearance-section [appearance]="settingsForm.appearance" />` })
class Host {
  readonly model = signal<UserSettings>(structuredClone(DEFAULT_SETTINGS));
  readonly settingsForm = form(this.model, (path) => {
    required(path.appearance.brand, { message: messagesPtBr.settings.appearance.brandRequired });
  });
}

async function render(): Promise<ComponentFixture<Host>> {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  return fixture;
}

const select = (fixture: ComponentFixture<Host>): NphSelect => fixture.nativeElement.querySelector('nph-select') as NphSelect;
const radios = (fixture: ComponentFixture<Host>): NphRadio[] => Array.from(fixture.nativeElement.querySelectorAll('nph-radio'));
const fields = (fixture: ComponentFixture<Host>): NphField[] => Array.from(fixture.nativeElement.querySelectorAll('nph-field'));

describe('the appearance section', () => {
  it('is a form section named by the dictionary, with two required fields', async () => {
    const fixture = await render();
    const section = fixture.nativeElement.querySelector('nph-form-section') as unknown as { heading: string };
    expect(section.heading).toBe(texts.heading);
    expect(fixture.nativeElement.querySelector('nph-form-section > p.description')?.textContent).toBe(texts.description);
    expect(fields(fixture).map((field) => [field.label, field.required])).toEqual([[texts.brand, true], [texts.colorScheme, true]]);
  });

  it('offers every brand and every scheme, in the order of the design system', async () => {
    const fixture = await render();
    expect(Array.from(select(fixture).querySelectorAll('nph-option')).map((option) => option.getAttribute('value'))).toEqual([...BRANDS]);
    expect(radios(fixture).map((radio) => radio.getAttribute('value'))).toEqual([...COLOR_SCHEMES]);
    expect(radios(fixture).map((radio) => radio.text)).toEqual(Object.values(texts.schemes));
    expect(select(fixture).placeholder).toBe(texts.brandPlaceholder);
  });

  it('shows the brand and the scheme of the fields', async () => {
    const fixture = await render();
    expect(select(fixture).value).toBe(DEFAULT_BRAND);
    expect(radios(fixture).map((radio) => radio.checked)).toEqual([true, false]);
  });

  it('writes the choice of the person into the fields', async () => {
    const fixture = await render();
    choose(select(fixture), BRANDS[4]);
    check(radios(fixture)[1] as NphRadio);
    await fixture.whenStable();
    expect(fixture.componentInstance.model().appearance).toEqual({ brand: BRANDS[4], colorScheme: 'dark' });
  });

  it('follows a change of the fields made by code', async () => {
    const fixture = await render();
    fixture.componentInstance.settingsForm.appearance.brand().value.set('rh');
    fixture.componentInstance.settingsForm.appearance.colorScheme().value.set('dark');
    await fixture.whenStable();
    expect(select(fixture).value).toBe('rh');
    expect(radios(fixture).map((radio) => radio.checked)).toEqual([false, true]);
  });

  it('shows the error of a field only once it was touched', async () => {
    const fixture = await render();
    fixture.componentInstance.settingsForm.appearance.brand().value.set('');
    await fixture.whenStable();
    expect(fields(fixture)[0]?.error).toBe('');
    leave(select(fixture));
    await fixture.whenStable();
    expect(fields(fixture)[0]?.error).toBe(texts.brandRequired);
    expect(fields(fixture)[1]?.error).toBe('');
  });
});
