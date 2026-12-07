/**
 * Demonstration frame of the `nph-validation-checklist` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The scenery here
 * (the framed figure and the width of the frame) is NOT a precedent for component CSS and NOT shipped with the
 * block. The pieces are the examples of the Documentation (DSA-176, required examples 1 to 3), each Nephos piece by
 * its own spec.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible text comes from
 * the language dictionary of the page that calls it.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import '../../components/nph-checkbox/nph-checkbox';
import '../../components/nph-field/nph-field';
import './nph-validation-checklist';
import type { NphValidationChecklistItem } from './nph-validation-checklist';
export type Scheme = 'light' | 'dark';
/** Where the block is: `wide` is the 660 px of the drawing, `narrow` the 288 px usable at 320 px (DP-VC4). */
export type ChecklistWidth = 'wide' | 'narrow';
/** The texts of an informative list. */
export interface StatusTexts {
  heading: string;
  /** Empty draws the list with no subtitle. */
  subtitle: string;
  emptyText: string;
}
/** The texts of an attestation. */
export interface AttestationTexts {
  label: string;
  help: string;
  error: string;
  boxes: readonly { text: string; checked: boolean }[];
}
/** The informative list: title, optional subtitle, rows and the phrase of the empty list. */
export function statusList(text: StatusTexts, items: readonly NphValidationChecklistItem[]): TemplateResult {
  return html`<nph-validation-checklist
    heading=${text.heading}
    subtitle=${text.subtitle}
    empty-text=${text.emptyText}
    .items=${items}
  ></nph-validation-checklist>`;
}
/** The attestation: an nph-field with the title, the help or the error, around the boxes the person checks. */
export function attestation(text: AttestationTexts, options: { required?: boolean; showHelp?: boolean; showError?: boolean } = {}): TemplateResult {
  const { required = false, showHelp = false, showError = false } = options;
  return html`<nph-validation-checklist kind="attestation">
    <nph-field label=${text.label} ?required=${required} help=${showHelp ? text.help : ''} error=${showError ? text.error : ''}>
      ${text.boxes.map((box) => html`<nph-checkbox text=${box.text} ?checked=${box.checked}></nph-checkbox>`)}
    </nph-field>
  </nph-validation-checklist>`;
}
/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens (P67).
 * A story is never duplicated per mode.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, width: ChecklistWidth = 'wide'): TemplateResult {
  /* 288 px: the usable width at 320 px, in the 16 px margins of the page; scenery only, not a precedent. */
  const inline = width === 'narrow' ? '18rem' : '41.25rem';
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); max-inline-size: 100%; box-sizing: border-box;"
  >
    <div style="inline-size: ${inline}; max-inline-size: 100%;">${content}</div>
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}
/** The same example in light and in dark mode, one below the other. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult, width: ChecklistWidth = 'wide'): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), width)} ${inScheme('dark', captions.dark, content(), width)}
  </div>`;
}
