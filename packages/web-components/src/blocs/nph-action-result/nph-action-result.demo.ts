/**
 * Demonstration frame of the `nph-action-result` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The
 * scenery here — the framed figure and the width of the frame — is NOT a precedent for component
 * CSS: the block takes its measures from its own tokens.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible
 * text comes from the language dictionary of the page that calls it.
 */
import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import '../../components/nph-button/nph-button';
import '../../components/nph-timeline/nph-timeline';
import './nph-action-result';
import type { NphActionResultContainer, NphActionResultType } from './nph-action-result';
import type { NphTimelineItem } from '../../components/nph-timeline/nph-timeline';

export type Scheme = 'light' | 'dark';

/** Where the container is: wide holds the actions in a row, narrow (320 px) stacks them. */
export type ActionResultWidth = 'wide' | 'narrow';

/** The three results of the set, with their own words. */
export interface ActionResultCase {
  heading: string;
  description: string;
  text: string;
  secondary: string;
  main: string;
}

export interface ActionResultTexts {
  success: ActionResultCase;
  warning: ActionResultCase;
  error: ActionResultCase;
  orderLabel: string;
  closeLabel: string;
  /** The five people of the order, the first one the current one. */
  order: readonly string[];
  orderWhoSuffix: string;
  currentLabel: string;
  completedLabel: string;
  pendingLabel: string;
  warningLabel: string;
  timelineLabel: string;
}

export interface ActionResultOptions {
  texts: ActionResultTexts;
  type?: NphActionResultType;
  container?: NphActionResultContainer;
  /** The order below the card. Never in an error. */
  order?: boolean;
  open?: boolean;
  /** The title, when the story wants another text. */
  heading?: string;
}

/** The order of the queue the action created: the first item is the current one. */
function orderItems(texts: ActionResultTexts, type: NphActionResultType): NphTimelineItem[] {
  return texts.order.map((title, index) => ({
    id: `person-${index}`,
    title,
    status: index === 0 ? (type === 'warning' ? 'warning' : 'current') : 'pending',
  }));
}

/** One `nph-action-result`. */
export function actionResult({ texts, type = 'success', container = 'region', order = false, open = false, heading }: ActionResultOptions): TemplateResult {
  const result = texts[type];
  const timeline = html`<nph-timeline
    slot="order"
    type="process"
    label=${texts.timelineLabel}
    current-label=${texts.currentLabel}
    completed-label=${texts.completedLabel}
    pending-label=${texts.pendingLabel}
    warning-label=${texts.warningLabel}
    .items=${orderItems(texts, type)}
  ></nph-timeline>`;
  return html`<nph-action-result
    type=${type}
    container=${container}
    heading=${heading ?? result.heading}
    description=${result.description}
    order-label=${texts.orderLabel}
    close-label=${texts.closeLabel}
    ?open=${open}
  >
    ${result.text}
    <nph-button slot="secondary" severity="secondary">${result.secondary}</nph-button>
    <nph-button slot="main">${result.main}</nph-button>
    ${order && type !== 'error' ? timeline : nothing}
  </nph-action-result>`;
}

/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens (P67).
 * A story is never duplicated per mode.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, width: ActionResultWidth = 'wide'): TemplateResult {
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
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult, width: ActionResultWidth = 'wide'): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), width)} ${inScheme('dark', captions.dark, content(), width)}
  </div>`;
}
