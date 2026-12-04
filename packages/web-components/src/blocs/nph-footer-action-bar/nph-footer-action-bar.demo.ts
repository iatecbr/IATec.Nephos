/**
 * Demonstration frame of the `nph-footer-action-bar` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not
 * index it. The scenery here — the framed figure, the width of the frame and the scroll box of
 * the fixed bar — is NOT a precedent for component CSS: the block takes its measures from its own
 * tokens and measures the width of its container.
 *
 * The functions take the visible text as arguments: this file holds none, because every
 * visible text comes from the language dictionary of the page that calls it.
 */
import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import '../../components/nph-button/nph-button';
import '../../components/nph-notification/nph-notification';
import '../../components/nph-split-button/nph-split-button';
import './nph-footer-action-bar';
import type { NphFooterActionBarBackground, NphFooterActionBarBackPosition } from './nph-footer-action-bar';

export type Scheme = 'light' | 'dark';

/** Where the container is: wide holds the row, narrow (320 px) holds the stacked layout. */
export type FooterBarWidth = 'wide' | 'narrow';

/** The Figma `Ação principal`: a button or a split button. */
export type FooterBarMain = 'button' | 'split';

export interface FooterBarTexts {
  back: string;
  /** The one secondary action, such as "View the invite". */
  secondary: string;
  /** The main action. */
  main: string;
  /** The main action of the grouped variants, such as "Send for approval". */
  mainGrouped: string;
  cancel: string;
  draft: string;
  more: string;
  /** The accessible name of the arrow of the split button. */
  menuLabel: string;
  /** The two items of the menu of the split button. */
  menuItems: readonly [string, string];
  /** The name of the bar. */
  label: string;
}

/** The optional actions; Back and the secondary action are on by default, as in the set. */
export interface FooterBarActions {
  back?: boolean;
  cancel?: boolean;
  draft?: boolean;
  secondary?: boolean;
}

export interface FooterBarOptions {
  texts: FooterBarTexts;
  backPosition?: NphFooterActionBarBackPosition;
  background?: NphFooterActionBarBackground;
  main?: FooterBarMain;
  actions?: FooterBarActions;
  /** The main action in loading, with the announcement text. */
  loading?: boolean;
  /** The text of the announcement region. */
  status?: string;
  /** The main action text, when the story wants another than the default of the variant. */
  mainText?: string;
}

/**
 * One `nph-footer-action-bar` with the given actions. The width of the frame is the container
 * the block measures, so the layout follows it and never the window.
 */
export function footerActionBar({
  texts,
  backPosition = 'isolated',
  background = 'divider',
  main = 'button',
  actions = {},
  loading = false,
  status = '',
  mainText,
}: FooterBarOptions): TemplateResult {
  const { back = true, cancel = false, draft = false, secondary = true } = actions;
  const mainLabel = mainText ?? (backPosition === 'grouped' ? texts.mainGrouped : texts.main);
  return html`<nph-footer-action-bar
    back-position=${backPosition}
    background=${background}
    more-label=${texts.more}
    status=${status}
    label=${texts.label}
  >
    ${back ? html`<nph-button slot="back" severity="secondary" icon-start="chevron-left">${texts.back}</nph-button>` : nothing}
    ${cancel ? html`<nph-button slot="cancel" severity="secondary">${texts.cancel}</nph-button>` : nothing}
    ${draft ? html`<nph-button slot="draft" severity="secondary" emphasis="ghost">${texts.draft}</nph-button>` : nothing}
    ${secondary ? html`<nph-button slot="secondary" severity="secondary" icon-start="eye">${texts.secondary}</nph-button>` : nothing}
    ${main === 'split'
      ? html`<nph-split-button
          severity="primary"
          text=${mainLabel}
          icon-start="paper-plane"
          menu-label=${texts.menuLabel}
          ?loading=${loading}
          .items=${[
            { value: 'later', text: texts.menuItems[0] },
            { value: 'template', text: texts.menuItems[1] },
          ]}
        ></nph-split-button>`
      : html`<nph-button icon-start="paper-plane" ?loading=${loading}>${mainLabel}</nph-button>`}
  </nph-footer-action-bar>`;
}

/** The notification of block 06 above the bar: the room the bar leaves for it (F-PD8). */
export function errorAbove(texts: { heading: string; description: string; retry: string; close: string }): TemplateResult {
  return html`<nph-notification
    severity="error"
    heading=${texts.heading}
    description=${texts.description}
    action=${texts.retry}
    close-label=${texts.close}
  ></nph-notification>`;
}

/**
 * The same example in a color scheme of its own, on the same element that resolves the
 * tokens (P67). A story is never duplicated per mode. The `width` is the frame of the
 * container: `narrow` is the smallest window the product supports, 320 px.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, width: FooterBarWidth = 'wide'): TemplateResult {
  const inline = width === 'narrow' ? 'var(--nph-layout-dialog-min-width)' : 'var(--nph-layout-max-app)';
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section) 0; background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); inline-size: ${inline}; max-inline-size: 100%; box-sizing: border-box;"
  >
    ${content}
    <figcaption style="padding-inline: var(--nph-space-section); color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

/** The same example in light and in dark mode, one below the other. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult, width: FooterBarWidth = 'wide'): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), width)} ${inScheme('dark', captions.dark, content(), width)}
  </div>`;
}

/**
 * A scroll box for the fixed bar: the bar sticks to its bottom and the content passes under it.
 * The box carries the bottom `scroll-padding` the consumer gives it, so a focused field is never
 * hidden by the bar (F-PD4, WCAG 2.4.11).
 */
export function scrollBox(content: TemplateResult, bar: TemplateResult, field: string): TemplateResult {
  return html`<div
    style="block-size: calc(var(--nph-control-height-large) * 6); overflow-y: auto; scroll-padding-block-end: calc(var(--nph-control-height-large) * 2); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); background: var(--nph-color-background); color: var(--nph-color-foreground);"
  >
    <div style="display: flex; flex-direction: column; gap: var(--nph-space-stack); padding: var(--nph-space-section); min-block-size: calc(var(--nph-control-height-large) * 8);">
      ${content}
      <input aria-label=${field} style="font: inherit; padding: var(--nph-space-inline); max-inline-size: var(--nph-layout-max-reading);" />
    </div>
    ${bar}
  </div>`;
}
