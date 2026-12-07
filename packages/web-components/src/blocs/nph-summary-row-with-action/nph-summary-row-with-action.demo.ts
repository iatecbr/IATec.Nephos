/**
 * Demonstration frame of the `nph-summary-row-with-action` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The
 * scenery here — the framed figure, the width of the frame and the stack of rows — is NOT a precedent
 * for component CSS and NOT shipped with the block. The editor in the slots is the author's: the pieces here
 * are the examples of the Documentation (DSA-177, required examples 1 to 3), each Nephos piece by its own
 * spec. The row closes by the page: `Cancel` and the save action set `open` to false, as a successful save does.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible text
 * comes from the language dictionary of the page that calls it.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import '../../components/nph-button/nph-button';
import '../../components/nph-field/nph-field';
import '../../components/nph-textarea/nph-textarea';
import './nph-summary-row-with-action';
import type { NphSummaryRowLayout, NphSummaryRowWithAction } from './nph-summary-row-with-action';

export type Scheme = 'light' | 'dark';

/**
 * Where the row is: `wide` is the width of the app, `reading` is below the 600 px of the width rule, and `narrow`
 * is the 320 px of the smallest measured width (DSA-177, behavior and responsive).
 */
export type RowWidth = 'wide' | 'reading' | 'narrow';

/** The texts of the examples, from the `summaryRowValidation` dictionary. */
export interface RowTexts {
  label: string;
  value: string;
  action: string;
  collapse: string;
  cancel: string;
  save: string;
  fieldLabel: string;
  fieldValue: string;
  emptyValue: string;
  pendingValue: string;
  longLabel: string;
  longValue: string;
  longWord: string;
  secondLabel: string;
  secondValue: string;
  thirdLabel: string;
  thirdValue: string;
}

export interface RowOptions {
  /** The row opens with the editor in view. */
  open?: boolean;
  /** A core name of nph-icon; empty draws none. */
  icon?: string;
  /** The row has the action; false is the row the person cannot change. */
  action?: boolean;
  layout?: NphSummaryRowLayout;
  /** The action in its loading state. */
  actionLoading?: boolean;
  /** The save action in its loading state. */
  saveLoading?: boolean;
  /** A skeleton takes the place of the value. */
  valueLoading?: boolean;
  /** The value states a pending item or an error. */
  valueError?: boolean;
  label?: string;
  value?: string;
  /** The editor, `Cancel` and the save action go in the slots. */
  editor?: boolean;
  size?: 'auto' | 'default' | 'large';
}

/** The page closes the row: what `Cancel` and a successful save do. */
function closeRow(event: Event): void {
  const row = (event.currentTarget as HTMLElement).closest<NphSummaryRowWithAction>('nph-summary-row-with-action');
  if (row !== null) row.open = false;
}

/** The example editor: a field with a text area, `Cancel` in secondary solid and the save action in primary solid. */
export function editor(texts: RowTexts, saveLoading = false): TemplateResult {
  return html`<nph-field label=${texts.fieldLabel}>
      <nph-textarea value=${texts.fieldValue}></nph-textarea>
    </nph-field>
    <nph-button slot="cancel" severity="secondary" emphasis="solid" @click=${closeRow}>${texts.cancel}</nph-button>
    <nph-button slot="save" severity="primary" emphasis="solid" ?loading=${saveLoading} @click=${closeRow}>${texts.save}</nph-button>`;
}

/** One row with the options the story asks for. */
export function row(texts: RowTexts, options: RowOptions = {}): TemplateResult {
  const {
    open = false,
    icon = 'envelope',
    action = true,
    layout = 'stacked',
    actionLoading = false,
    saveLoading = false,
    valueLoading = false,
    valueError = false,
    label = texts.label,
    value = texts.value,
    editor: withEditor = action,
    size = 'auto',
  } = options;
  return html`<nph-summary-row-with-action
    label=${label}
    value=${value}
    icon=${icon}
    action-text=${action ? texts.action : ''}
    collapse-text=${texts.collapse}
    layout=${layout}
    size=${size}
    ?open=${open}
    ?action-loading=${actionLoading}
    ?value-loading=${valueLoading}
    ?value-error=${valueError}
    >${withEditor ? editor(texts, saveLoading) : ''}</nph-summary-row-with-action
  >`;
}

/** Several rows stacked in a parent column, with `space/stack-snug` between them and no divider. */
export function rows(texts: RowTexts): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack-snug);">
    ${row(texts)} ${row(texts, { label: texts.secondLabel, value: texts.secondValue, icon: 'clock' })}
    ${row(texts, { label: texts.thirdLabel, value: texts.thirdValue, icon: 'globe' })}
  </div>`;
}

/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens (P67).
 * A story is never duplicated per mode.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, width: RowWidth = 'wide'): TemplateResult {
  const inline =
    width === 'narrow' ? 'var(--nph-layout-dialog-min-width)' : width === 'reading' ? 'var(--nph-layout-max-reading)' : 'var(--nph-layout-max-app)';
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); max-inline-size: 100%; box-sizing: border-box;"
  >
    <div style="inline-size: ${inline}; max-inline-size: 100%;">${content}</div>
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

/** The same example in light and in dark mode, one below the other. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult, width: RowWidth = 'wide'): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), width)} ${inScheme('dark', captions.dark, content(), width)}
  </div>`;
}
