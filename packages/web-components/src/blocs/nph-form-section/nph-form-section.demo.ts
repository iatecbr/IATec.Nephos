/**
 * Demonstration frame of the `nph-form-section` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The
 * scenery here — the framed figure, the width of the frame and the stack of sections — is NOT a precedent
 * for component CSS and NOT shipped with the block. The content of the slot is the author's: the pieces here
 * are the examples of the Documentation (DSA-175, required examples 1 and 2), each Nephos piece by its own
 * spec. The group of switches takes an nph-field around it, named by its label (finding 1 of DSA-175).
 *
 * The functions take the visible text as arguments: this file holds none, because every visible text
 * comes from the language dictionary of the page that calls it.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import '../../components/nph-field/nph-field';
import '../../components/nph-input/nph-input';
import '../../components/nph-option/nph-option';
import '../../components/nph-select/nph-select';
import '../../components/nph-separator/nph-separator';
import '../../components/nph-switch/nph-switch';
import '../../components/nph-textarea/nph-textarea';
import './nph-form-section';
import type { NphFormSectionHeadingLevel } from './nph-form-section';

export type Scheme = 'light' | 'dark';

/**
 * Where the section is: `wide` is the 960 px of the drawing, `narrow` the 256 px of the smallest measured
 * width (DSA-175, behavior and responsive).
 */
export type SectionWidth = 'wide' | 'narrow';

/** One choice of a select. */
export interface DemoChoice {
  value: string;
  label: string;
}

/** The texts of required example 1, the default content of the component `1397:251`. */
export interface DefaultTexts {
  heading: string;
  inputLabel: string;
  inputValue: string;
  selectLabel: string;
  choices: readonly DemoChoice[];
  textareaLabel: string;
  textareaValue: string;
  switchGroup: string;
  switchOn: string;
  switchOff: string;
}

/** The texts of required example 2: two sections of one form. */
export interface TwoSectionsTexts {
  personal: string;
  name: string;
  nameValue: string;
  email: string;
  emailValue: string;
  department: string;
  departments: readonly DemoChoice[];
  contact: string;
  channel: string;
  channels: readonly DemoChoice[];
  notes: string;
  notesValue: string;
  alerts: string;
  alertEmail: string;
  alertSummary: string;
}

/** The default content of the component: a text field, a select, a text area, a divider and three switches, the first two on. */
export function defaultContent(text: DefaultTexts): TemplateResult {
  return html`<nph-field label=${text.inputLabel}>
      <nph-input type="text" value=${text.inputValue}></nph-input>
    </nph-field>
    <nph-field label=${text.selectLabel}>
      <nph-select start="icon" icon="globe" value=${text.choices[0]?.value ?? ''}>
        ${text.choices.map((choice) => html`<nph-option value=${choice.value}>${choice.label}</nph-option>`)}
      </nph-select>
    </nph-field>
    <nph-field label=${text.textareaLabel}>
      <nph-textarea value=${text.textareaValue}></nph-textarea>
    </nph-field>
    <nph-separator></nph-separator>
    <nph-field label=${text.switchGroup}>
      <nph-switch text=${text.switchOn} checked></nph-switch>
      <nph-switch text=${text.switchOn} checked></nph-switch>
      <nph-switch text=${text.switchOff}></nph-switch>
    </nph-field>`;
}

/** One section with the content the story asks for. */
export function formSection(heading: string, content: TemplateResult, level?: NphFormSectionHeadingLevel): TemplateResult {
  return html`<nph-form-section heading=${heading} heading-level=${level ?? 2}>${content}</nph-form-section>`;
}

/** Required example 2: two sections of one form, stacked by their parent with `space/section`. */
export function twoSections(text: TwoSectionsTexts): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-section);">
    ${formSection(
      text.personal,
      html`<nph-field label=${text.name}><nph-input type="text" value=${text.nameValue}></nph-input></nph-field>
        <nph-field label=${text.email}><nph-input type="email" value=${text.emailValue}></nph-input></nph-field>
        <nph-field label=${text.department}>
          <nph-select value=${text.departments[0]?.value ?? ''}>
            ${text.departments.map((choice) => html`<nph-option value=${choice.value}>${choice.label}</nph-option>`)}
          </nph-select>
        </nph-field>`,
    )}
    ${formSection(
      text.contact,
      html`<nph-field label=${text.channel}>
          <nph-select value=${text.channels[0]?.value ?? ''}>
            ${text.channels.map((choice) => html`<nph-option value=${choice.value}>${choice.label}</nph-option>`)}
          </nph-select>
        </nph-field>
        <nph-field label=${text.notes}><nph-textarea value=${text.notesValue}></nph-textarea></nph-field>
        <nph-separator></nph-separator>
        <nph-field label=${text.alerts}>
          <nph-switch text=${text.alertEmail} checked></nph-switch>
          <nph-switch text=${text.alertSummary}></nph-switch>
        </nph-field>`,
    )}
  </div>`;
}

/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens (P67).
 * A story is never duplicated per mode.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, width: SectionWidth = 'wide'): TemplateResult {
  /* 256 px: the token of that width is the expanded sidebar (16rem); scenery only, not a precedent. */
  const inline = width === 'narrow' ? 'var(--nph-layout-sidebar-expanded)' : 'var(--nph-layout-max-app)';
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); max-inline-size: 100%; box-sizing: border-box;"
  >
    <div style="inline-size: ${inline}; max-inline-size: 100%;">${content}</div>
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

/** The same example in light and in dark mode, one below the other. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult, width: SectionWidth = 'wide'): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), width)} ${inScheme('dark', captions.dark, content(), width)}
  </div>`;
}
