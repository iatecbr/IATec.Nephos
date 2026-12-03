/**
 * Demonstration frame of the `nph-page-header` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not
 * index it. The scenery here — the framed figure, the room kept for the open menu and the
 * width of the frame — is NOT a precedent for component CSS: the block takes its measures
 * from its own tokens and measures the width of its container.
 *
 * The functions take the visible text as arguments: this file holds none, because every
 * visible text comes from the language dictionary of the page that calls it.
 */
import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import '../../components/nph-badge/nph-badge';
import '../../components/nph-button/nph-button';
import '../../components/nph-dropdown-menu/nph-dropdown-menu';
import './nph-page-header';
import type { NphPageHeaderSize } from './nph-page-header';

export type Scheme = 'light' | 'dark';

/** The Figma `ações`: none, two, or the primary plus the More actions trigger. */
export type PageHeaderActions = 'none' | 'two' | 'menu';

/** Where the container is: from 768 px the header is side by side, below it stacked. */
export type PageHeaderWidth = 'wide' | 'narrow';

export interface PageHeaderTexts {
  title: string;
  subtitle: string;
  status: string;
  /** The secondary ghost action, such as Cancel. */
  secondary: string;
  /** The primary solid action, the last on the right. */
  primary: string;
  /** The More actions trigger. */
  more: string;
  /** The items of the More actions menu. */
  menuItems: readonly [string, string];
}

export interface PageHeaderOptions {
  texts: PageHeaderTexts;
  size?: NphPageHeaderSize;
  actions?: PageHeaderActions;
  /** The item header: the subtitle and the status. */
  item?: boolean;
  /** The More actions menu shown open. */
  open?: boolean;
  /** The title, when the story wants another text than `texts.title`. */
  title?: string;
}

let nextId = 0;

/**
 * One `nph-page-header` with the given regions. The width of the frame is the container the
 * block measures, so the layout follows it and never the window.
 */
export function pageHeader({ texts, size = 'default', actions = 'none', item = false, open = false, title }: PageHeaderOptions): TemplateResult {
  const id = `nph-page-header-demo-${++nextId}`;
  const buttons: TemplateResult | typeof nothing =
    actions === 'none'
      ? nothing
      : actions === 'two'
        ? html`<nph-button slot="actions" severity="secondary" emphasis="ghost">${texts.secondary}</nph-button>
            <nph-button slot="actions">${texts.primary}</nph-button>`
        : html`<nph-button slot="actions" id=${id} severity="secondary" emphasis="ghost">${texts.more}</nph-button>
            <nph-dropdown-menu
              slot="actions"
              for=${id}
              align="end"
              ?open=${open}
              .items=${[
                { value: 'first', text: texts.menuItems[0] },
                { value: 'second', text: texts.menuItems[1] },
              ]}
            ></nph-dropdown-menu>
            <nph-button slot="actions">${texts.primary}</nph-button>`;
  return html`<nph-page-header size=${size}>
    ${title ?? texts.title}
    ${item ? html`<span slot="subtitle">${texts.subtitle}</span>` : nothing}
    ${item ? html`<nph-badge slot="status" severity="secondary" emphasis="light" text=${texts.status}></nph-badge>` : nothing}
    ${buttons}
  </nph-page-header>`;
}

/**
 * The same example in a color scheme of its own, on the same element that resolves the
 * tokens (P67). A story is never duplicated per mode. The `width` is the frame of the
 * container: `narrow` is the smallest window the product supports, 320 px, below the
 * 768 px breakpoint.
 */
export function inScheme(
  scheme: Scheme,
  caption: string,
  content: TemplateResult,
  width: PageHeaderWidth = 'wide',
  room = false,
): TemplateResult {
  const inline = width === 'narrow' ? 'var(--nph-layout-dialog-min-width)' : 'var(--nph-layout-max-app)';
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); inline-size: ${inline}; max-inline-size: 100%; box-sizing: border-box; min-block-size: ${room ? 'calc(var(--nph-space-section) * 6)' : 'auto'};"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

/** The same example in light and in dark mode, one below the other. */
export function bothModes(
  captions: { light: string; dark: string },
  content: () => TemplateResult,
  width: PageHeaderWidth = 'wide',
  room = false,
): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), width, room)} ${inScheme('dark', captions.dark, content(), width, room)}
  </div>`;
}
