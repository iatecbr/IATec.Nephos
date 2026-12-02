/** The editor of the presentation: the field with its label and error, the editor with the texts of the dictionary, and the value bound both ways. */
import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { form, maxLength } from '@angular/forms/signals';
import type { NphField } from '@iatec/nephos/nph-field';
import type { NphRichTextEditor } from '@iatec/nephos/nph-rich-text-editor';
import { appConfig } from '../../../app.config';
import { messagesPtBr } from '../../../core/messages/messages.pt-BR';
import { leave } from '../settings-testing';
import { BioEditor } from './bio-editor';

@Component({ imports: [BioEditor], template: `<app-bio-editor [bio]="settingsForm.bio" />` })
class Host {
  readonly model = signal({ bio: '<p>Hello</p>' });
  readonly settingsForm = form(this.model, (path) => {
    maxLength(path.bio, 10, { message: 'Too long' });
  });
}

async function render(): Promise<ComponentFixture<Host>> {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  return fixture;
}

const editor = (fixture: ComponentFixture<Host>): NphRichTextEditor => fixture.nativeElement.querySelector('nph-rich-text-editor') as NphRichTextEditor;
const field = (fixture: ComponentFixture<Host>): NphField => fixture.nativeElement.querySelector('nph-field') as NphField;

describe('the editor of the presentation', () => {
  it('is a field named by the dictionary around an editor with the texts of the dictionary', async () => {
    const fixture = await render();
    expect(field(fixture).label).toBe(messagesPtBr.settings.profile.bio);
    expect(editor(fixture).texts).toEqual(messagesPtBr.richTextEditor);
  });

  it('holds the value of the field, and follows a change by code', async () => {
    const fixture = await render();
    expect(editor(fixture).value).toBe('<p>Hello</p>');
    fixture.componentInstance.model.set({ bio: '<p>Other</p>' });
    await fixture.whenStable();
    expect(editor(fixture).value).toBe('<p>Other</p>');
  });

  it('writes what the person edits into the field', async () => {
    const fixture = await render();
    editor(fixture).value = '<p>Edited</p>';
    editor(fixture).dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    editor(fixture).dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.model().bio).toBe('<p>Edited</p>');
  });

  it('shows the error of the field only once it was touched', async () => {
    const fixture = await render();
    fixture.componentInstance.model.set({ bio: '<p>This one is too long</p>' });
    await fixture.whenStable();
    expect(field(fixture).error).toBe('');
    leave(editor(fixture));
    await fixture.whenStable();
    expect(field(fixture).error).toBe('Too long');
  });
});
