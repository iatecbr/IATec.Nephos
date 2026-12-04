/**
 * Demonstration frame of the `nph-collapsible-option-group` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The
 * scenery here — the framed figure, the width of the frame and, above all, the demo rows — is NOT a
 * precedent for component CSS and NOT shipped with the block: the Summary row with action block does not
 * exist in code yet (G-PD3), so each row is an `nph-card` with an icon, a title, a second line and a ghost
 * `nph-button`, written here and only here. Once that block is done, the stories use it.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible text
 * comes from the language dictionary of the page that calls it.
 */
import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import '../../components/nph-button/nph-button';
import '../../components/nph-card/nph-card';
import '../../components/nph-field/nph-field';
import '../../components/nph-input/nph-input';
import './nph-collapsible-option-group';
import type { NphCollapsibleOptionGroupSize } from './nph-collapsible-option-group';

export type Scheme = 'light' | 'dark';

/** Where the container is: `narrow` is the 320 px width, with the large trigger (G-PD4). */
export type OptionGroupWidth = 'wide' | 'narrow';

/** The editor a demo row shows when it is open: a date field, with or without an error. */
export interface DemoEditor {
  fieldLabel: string;
  date: string;
  error?: string;
  cancel: string;
  save: string;
}

/** One demo row: the icon, the title, the second line and the action at the end. */
export interface DemoRow {
  icon: string;
  title: string;
  second: string;
  /** The text of the action while the row is closed, such as Change. */
  action: string;
  /** The text of the action while the row is open, such as Close. */
  close?: string;
  editor?: DemoEditor;
}

export interface OptionGroupTexts {
  label: string;
  description: string;
  optional: string;
  rows: readonly [DemoRow, DemoRow, DemoRow];
}

export interface OptionGroupOptions {
  texts: OptionGroupTexts;
  open?: boolean;
  disabled?: boolean;
  loading?: boolean;
  size?: NphCollapsibleOptionGroupSize;
  /** Which demo rows show, and which ones are open for editing. */
  rows?: readonly number[];
  openRows?: readonly number[];
  /** The title and the description, when the story wants other texts. */
  label?: string;
  description?: string;
}

/** One demo row, built as the Summary row with action will be: an outlined card with the action at the end. */
export function demoRow(row: DemoRow, open: boolean): TemplateResult {
  const editor = row.editor;
  return html`<nph-card surface="outlined" icon=${row.icon} heading=${row.title} description=${row.second} heading-level="4">
    <nph-button
      slot="action"
      severity="secondary"
      emphasis="ghost"
      size="compact"
      icon-end=${open ? 'chevron-up' : 'chevron-right'}
      >${open && row.close !== undefined ? row.close : row.action}</nph-button
    >
    ${open && editor !== undefined
      ? html`<nph-field label=${editor.fieldLabel} error=${editor.error ?? ''}>
            <nph-input type="text" value=${editor.date} ?invalid=${editor.error !== undefined}></nph-input>
          </nph-field>
          <nph-button slot="footer" severity="secondary">${editor.cancel}</nph-button>
          <nph-button slot="footer">${editor.save}</nph-button>`
      : nothing}
  </nph-card>`;
}

/** One `nph-collapsible-option-group` with the demo rows the story asks for. */
export function optionGroup({
  texts,
  open = false,
  disabled = false,
  loading = false,
  size = 'default',
  rows = [0, 1, 2],
  openRows = [],
  label,
  description,
}: OptionGroupOptions): TemplateResult {
  return html`<nph-collapsible-option-group
    label=${label ?? texts.label}
    description=${description ?? texts.description}
    optional-label=${texts.optional}
    size=${size}
    ?open=${open}
    ?disabled=${disabled}
    ?loading=${loading}
  >
    ${rows.map((index) => demoRow(texts.rows[index] as DemoRow, openRows.includes(index)))}
  </nph-collapsible-option-group>`;
}

/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens (P67).
 * A story is never duplicated per mode.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, width: OptionGroupWidth = 'wide'): TemplateResult {
  const inline = width === 'narrow' ? 'var(--nph-layout-dialog-min-width)' : 'var(--nph-layout-max-app)';
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); inline-size: ${inline}; max-inline-size: 100%; box-sizing: border-box;"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

/** The same example in light and in dark mode, one below the other. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult, width: OptionGroupWidth = 'wide'): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), width)} ${inScheme('dark', captions.dark, content(), width)}
  </div>`;
}
