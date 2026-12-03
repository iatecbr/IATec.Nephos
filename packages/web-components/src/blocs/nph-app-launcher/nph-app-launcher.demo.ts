/**
 * Demonstration frame of the `nph-app-launcher` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it.
 * The scenery here — the framed figure, the room kept below the trigger for the open panel and the
 * way the panels are opened one after the other — is NOT a precedent for component CSS: the block
 * takes its measures from the tokens of its own pieces, and its place from the trigger, in the top
 * layer.
 *
 * WHY ONE AFTER THE OTHER (as in `nph-popover`, P111). On open, a popover takes the focus into
 * itself, and the focus leaving a popover closes it. A page that shows many panels open at once
 * opens them in turn: each one is opened and then the focus is released, so the next one does not
 * take it away from a panel that stays open. A person opens one at a time.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible
 * text comes from the language dictionary of the page that calls it.
 */
import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';
import '../../components/nph-button/nph-button';
import './nph-app-launcher';
import type { NphAppLauncher, NphAppLauncherArea, NphAppLauncherState } from './nph-app-launcher';

export type Scheme = 'light' | 'dark';

/** The texts of the examples, from the `appLauncherValidation` dictionary. */
export interface LauncherTexts {
  trigger: string;
  heading: string;
  footerLabel: string;
  emptyHeading: string;
  emptyDescription: string;
  errorText: string;
  retryLabel: string;
  loadingLabel: string;
  areaDocuments: string;
  areaPeople: string;
  areaFinance: string;
  appSignature: string;
  appContracts: string;
  appArchive: string;
  appDirectory: string;
  appTimeOff: string;
  appPayroll: string;
  appInvoices: string;
  appBudget: string;
  appReports: string;
  appAudit: string;
}

/** The areas of the example. The app marked `current` is the one the person is in. */
export function areasOf(t: LauncherTexts, current: string | null = null): NphAppLauncherArea[] {
  const app = (label: string, href: string, icon: string) => ({ label, href, icon, ...(current === label ? { current: true } : {}) });
  return [
    {
      label: t.areaDocuments,
      apps: [app(t.appSignature, '#signature', 'file-lines'), app(t.appContracts, '#contracts', 'folder'), app(t.appArchive, '#archive', 'inbox')],
    },
    {
      label: t.areaPeople,
      apps: [app(t.appDirectory, '#directory', 'user'), app(t.appTimeOff, '#time-off', 'calendar'), app(t.appPayroll, '#payroll', 'clipboard')],
    },
    {
      label: t.areaFinance,
      apps: [app(t.appInvoices, '#invoices', 'file'), app(t.appBudget, '#budget', 'tag'), app(t.appReports, '#reports', 'list'), app(t.appAudit, '#audit', 'lock')],
    },
  ];
}

/** Areas that overflow the body, so it scrolls. */
export function manyAreas(t: LauncherTexts): NphAppLauncherArea[] {
  const once = areasOf(t);
  return [...once, ...once.map((area) => ({ ...area, label: `${area.label} 2` })), ...once.map((area) => ({ ...area, label: `${area.label} 3` }))];
}

/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens
 * (P67). A story is never duplicated per mode. The open panel is a descendant of the figure, so it
 * takes the scheme too.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult): TemplateResult {
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); inline-size: fit-content; min-inline-size: calc(var(--nph-popover-width-lg) + var(--nph-popover-width-sm)); max-inline-size: 100%; box-sizing: border-box;"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

/** The same example in light and in dark mode, side by side. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult): TemplateResult {
  return html`<div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content())} ${inScheme('dark', captions.dark, content())}
  </div>`;
}

/* ----- opening in turn ---------------------------------------------------------- */

let nextId = 0;
let queue: Promise<void> = Promise.resolve();
/** A press or a key means the person is in charge of the focus: the openings still waiting are dropped. */
let turn = 0;
if (typeof document !== 'undefined') {
  for (const type of ['pointerdown', 'keydown']) {
    document.addEventListener(type, () => (turn += 1), true);
  }
}
const frame = (): Promise<void> => new Promise((resolve) => requestAnimationFrame(() => resolve()));

function deepActive(): Element | null {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

/** `node` is `ancestor` or sits inside it, going up across shadow roots. */
function within(node: Node | null, ancestor: Node): boolean {
  let current: Node | null = node;
  while (current !== null) {
    if (current === ancestor) return true;
    current = current.parentNode ?? (current instanceof ShadowRoot ? current.host : null);
  }
  return false;
}

/** Opens the block once it has rendered and the popover found its trigger, then releases the focus it took. */
async function openOne(block: NphAppLauncher): Promise<void> {
  if (!block.isConnected) return;
  await block.updateComplete;
  /* The popover looks its trigger up one frame after it connects. */
  await frame();
  await frame();
  if (!block.isConnected) return;
  block.open = true;
  await block.updateComplete;
  await frame();
  await frame();
  const active = deepActive();
  if (block.isConnected && active !== null && within(active, block)) (active as HTMLElement).blur();
}

const openInTurn = (element: Element | undefined): void => {
  if (element === undefined) return;
  const asked = turn;
  queue = queue.then(() => (turn === asked ? openOne(element as NphAppLauncher) : undefined)).catch(() => undefined);
};

/* ----- the cell ----------------------------------------------------------------- */

export interface LauncherOptions {
  texts: LauncherTexts;
  /** The label of the current app: the Figma `atual`. `null`: the Figma `default`. */
  current?: string | null;
  state?: NphAppLauncherState;
  /** Areas other than the example ones, such as the ones that scroll. */
  areas?: NphAppLauncherArea[];
  /** The panel is drawn open. Closed, the cell keeps no room. */
  open?: boolean;
}

/**
 * The apps button of a top bar and the block that opens from it, in a frame that keeps the room
 * below the trigger for the open panel, so an open panel never covers the next example.
 */
export function launcher({ texts, current = null, state = 'ready', areas, open = true }: LauncherOptions): TemplateResult {
  const id = `nph-app-launcher-demo-${(nextId += 1)}`;
  const room = open ? 'min-block-size: calc(var(--nph-popover-width-lg) + var(--nph-popover-width-md));' : '';
  return html`<div style="display: flex; align-items: flex-start; justify-content: flex-end; box-sizing: border-box; inline-size: 100%; ${room}">
    <nph-button id=${id} severity="secondary" emphasis="ghost" icon-start="grid-2" label=${texts.trigger}></nph-button>
    <nph-app-launcher
      for=${id}
      heading=${texts.heading}
      state=${state}
      footer-label=${texts.footerLabel}
      footer-href="#apps"
      empty-heading=${texts.emptyHeading}
      empty-description=${texts.emptyDescription}
      error-text=${texts.errorText}
      retry-label=${texts.retryLabel}
      loading-label=${texts.loadingLabel}
      .areas=${areas ?? areasOf(texts, current)}
      ${ref(open ? openInTurn : undefined)}
    ></nph-app-launcher>
  </div>`;
}

/** A caption above an example. */
export function caption(text: string): TemplateResult | typeof nothing {
  return text === '' ? nothing : html`<p style="margin: 0; font-family: var(--nph-text-body-sm-font-family); font-size: var(--nph-text-body-sm-font-size); line-height: var(--nph-text-body-sm-line-height); color: var(--nph-color-muted-foreground);">${text}</p>`;
}
