/** The profile section: the fields named by the dictionary, bound to the form it was given, and the editor that waits for its block. */
import { Component, signal } from '@angular/core';
import { DeferBlockBehavior, DeferBlockState, TestBed, type ComponentFixture } from '@angular/core/testing';
import { form, required } from '@angular/forms/signals';
import type { NphField } from '@iatec/nephos/nph-field';
import type { NphInput } from '@iatec/nephos/nph-input';
import { appConfig } from '../../../app.config';
import { messagesPtBr } from '../../../core/messages/messages.pt-BR';
import { DEFAULT_SETTINGS } from '../settings-data';
import { leave, typeInto } from '../settings-testing';
import type { UserSettings } from '../user-settings.model';
import { ProfileSection } from './profile-section';

const { profile: texts } = messagesPtBr.settings;

@Component({ imports: [ProfileSection], template: `<app-profile-section [profile]="settingsForm.profile" />` })
class Host {
  readonly model = signal<UserSettings>(structuredClone(DEFAULT_SETTINGS));
  readonly settingsForm = form(this.model, (path) => {
    required(path.profile.name, { message: texts.nameRequired });
  });
}

async function render(): Promise<ComponentFixture<Host>> {
  TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual, providers: appConfig.providers });
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  return fixture;
}

const fields = (fixture: ComponentFixture<Host>): NphField[] => Array.from(fixture.nativeElement.querySelectorAll('nph-field'));
const inputs = (fixture: ComponentFixture<Host>): NphInput[] => Array.from(fixture.nativeElement.querySelectorAll('nph-input'));

describe('the profile section', () => {
  it('is a form section named by the dictionary', async () => {
    const fixture = await render();
    const section = fixture.nativeElement.querySelector('nph-form-section') as unknown as { heading: string };
    expect(section.heading).toBe(texts.heading);
    expect(fixture.nativeElement.querySelector('nph-form-section > p.description')?.textContent).toBe(texts.description);
  });

  it('has name and e-mail as required fields and the phone as optional, with its help', async () => {
    const fixture = await render();
    expect(fields(fixture).map((field) => [field.label, field.required])).toEqual([
      [texts.name, true],
      [texts.email, true],
      [texts.phone, false],
    ]);
    expect(fields(fixture)[2]?.help).toBe(texts.phoneHelp);
  });

  it('types each input for what it holds, so the browser can help', async () => {
    const fixture = await render();
    expect(inputs(fixture).map((input) => [input.type, input.autocomplete])).toEqual([
      ['text', 'name'],
      ['email', 'email'],
      ['tel', 'tel'],
    ]);
  });

  it('shows the values of the form and writes what the person types back', async () => {
    const fixture = await render();
    expect(inputs(fixture).map((input) => input.value)).toEqual([DEFAULT_SETTINGS.profile.name, DEFAULT_SETTINGS.profile.email, '']);
    typeInto(inputs(fixture)[0] as NphInput, 'Grace Hopper');
    typeInto(inputs(fixture)[2] as NphInput, '11 99999-0000');
    await fixture.whenStable();
    expect(fixture.componentInstance.model().profile).toMatchObject({ name: 'Grace Hopper', phone: '11 99999-0000' });
  });

  it('shows the error of a field once the person left it', async () => {
    const fixture = await render();
    typeInto(inputs(fixture)[0] as NphInput, '');
    await fixture.whenStable();
    expect(fields(fixture)[0]?.error).toBe('');
    leave(inputs(fixture)[0] as NphInput);
    await fixture.whenStable();
    expect(fields(fixture)[0]?.error).toBe(texts.nameRequired);
  });

  it('holds a placeholder where the editor goes, and draws the editor when its block comes into view', async () => {
    const fixture = await render();
    expect(fixture.nativeElement.querySelector('nph-rich-text-editor')).toBeNull();
    const placeholder = fixture.nativeElement.querySelector('nph-skeleton') as HTMLElement;
    expect(placeholder.getAttribute('aria-label')).toBe(texts.bioLoading);
    const [block] = await fixture.getDeferBlocks();
    await block?.render(DeferBlockState.Complete);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('app-bio-editor nph-rich-text-editor')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('nph-skeleton')).toBeNull();
  });
});
