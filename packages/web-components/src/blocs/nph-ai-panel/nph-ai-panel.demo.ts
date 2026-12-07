/**
 * Demonstration frame of the `nph-ai-panel` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it.
 * The scenery here (the framed page, the `iframe`, the send form and the list of documents) is NOT
 * a precedent for component CSS: the block takes its measures from its own tokens.
 *
 * The page owns the data, the button that opens the card, the menu that opens the modal, the
 * clipboard and the toast region (AI-PD6, AI-PD7). The demo plays that page: it sets generating on
 * open, answers with a result after a while, and listens to the events of the block.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible
 * text comes from the language dictionary of the page that calls it.
 */
import { html, nothing, render } from 'lit';
import type { TemplateResult } from 'lit';
import { createRef, ref } from 'lit/directives/ref.js';
import '../../components/nph-button/nph-button';
import '../../components/nph-dropdown-menu/nph-dropdown-menu';
import '../../components/nph-notification/nph-notification';
import '../../components/nph-toast-region/nph-toast-region';
import './nph-ai-panel';
import type { NphAiPanel, NphAiPanelBlock, NphAiPanelForm, NphAiPanelItem, NphAiPanelState } from './nph-ai-panel';

export type Scheme = 'light' | 'dark';

/** What the summary holds: the usual one, a long value in a pair, a long list in the modal. */
export type DemoData = 'default' | 'long-value' | 'long-list';

/** What the frame plays: the send form with the button, or the list with the menu. */
export type DemoScenario = 'send' | 'menu';

export interface AiPanelTexts {
  heading: string;
  documentLine: string;
  badgeText: string;
  notice: string;
  detectionText: string;
  generatingText: string;
  readyText: string;
  errorHeading: string;
  retryableText: string;
  noTextText: string;
  retryLabel: string;
  regenerateLabel: string;
  copyLabel: string;
  closeLabel: string;
  pairs: readonly { key: string; value: string }[];
  longValue: string;
  blocks: readonly { heading: string; text: string; items?: readonly string[] }[];
  longPoints: readonly string[];
  openLabel: string;
  openLabelMore: string;
  moreActions: string;
  menuLabel: string;
  menuItem: string;
  menuItemOther: string;
  listTitle: string;
  documents: readonly string[];
  sendTitle: string;
  sendField: string;
  toolOne: string;
  toolTwo: string;
  sendLabel: string;
  copiedText: string;
  copyFailedText: string;
  toastRegionLabel: string;
  files: readonly string[];
  selectedFile: string;
}

export interface AiPanelOptions {
  texts: AiPanelTexts;
  form?: NphAiPanelForm;
  state?: NphAiPanelState;
  /** The detection line. On by default; it acts in the inline result only. */
  detection?: boolean;
  /** An error of a document with no text: no action. */
  noText?: boolean;
  data?: DemoData;
  open?: boolean;
  hidden?: boolean;
  /** The ref of the element, for the page that plays the demo. */
  elementRef?: ReturnType<typeof createRef<NphAiPanel>>;
}

/** The pairs of the inline result. */
export function pairsOf(texts: AiPanelTexts, data: DemoData): NphAiPanelItem[] {
  return texts.pairs.map((pair, index) => (data === 'long-value' && index === 1 ? { key: pair.key, value: texts.longValue } : { ...pair }));
}

/** The blocks of the modal result. */
export function blocksOf(texts: AiPanelTexts, data: DemoData): NphAiPanelBlock[] {
  return texts.blocks.map((block, index) =>
    data === 'long-list' && block.items !== undefined && index === 1 ? { heading: block.heading, items: texts.longPoints } : { ...block },
  );
}

/** One `nph-ai-panel`, with the data of the demo. */
export function aiPanel({
  texts,
  form = 'inline',
  state = 'result',
  detection = true,
  noText = false,
  data = 'default',
  open = false,
  hidden = false,
  elementRef,
}: AiPanelOptions): TemplateResult {
  const modal = form === 'modal';
  return html`<nph-ai-panel
    ${elementRef ? ref(elementRef) : nothing}
    form=${form}
    state=${state}
    heading=${texts.heading}
    description=${modal ? texts.documentLine : ''}
    badge-text=${texts.badgeText}
    notice=${texts.notice}
    detection-text=${!modal && detection ? texts.detectionText : ''}
    generating-text=${texts.generatingText}
    ready-text=${texts.readyText}
    error-heading=${texts.errorHeading}
    error-text=${noText ? texts.noTextText : texts.retryableText}
    retry-label=${noText ? '' : texts.retryLabel}
    regenerate-label=${texts.regenerateLabel}
    copy-label=${texts.copyLabel}
    close-label=${texts.closeLabel}
    .items=${modal ? [] : pairsOf(texts, data)}
    .blocks=${modal ? blocksOf(texts, data) : []}
    ?open=${open}
    ?hidden=${hidden}
  ></nph-ai-panel>`;
}

/** The same example in a color scheme of its own, on the same element that resolves the tokens (P67). */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, width?: string): TemplateResult {
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); box-sizing: border-box; inline-size: ${width ?? 'auto'}; max-inline-size: 100%;"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

/** The same example in light and in dark mode, one below the other. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult, width?: string): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), width)} ${inScheme('dark', captions.dark, content(), width)}
  </div>`;
}

/* ----- the page that plays the demo ------------------------------------------------------------ */

/** How long the demo takes to answer a generation, longer than the 1 second the block waits. */
const ANSWER_AFTER = 1800;

const row =
  'padding: var(--nph-space-stack); border-block-end: var(--nph-border-width) solid var(--nph-color-border); font-family: var(--nph-text-body-md-font-family); font-size: var(--nph-text-body-md-font-size); line-height: var(--nph-text-body-md-line-height); color: var(--nph-color-foreground);';
const titleStyle =
  'margin: 0; padding: var(--nph-space-stack); font-family: var(--nph-text-heading-md-font-family); font-size: var(--nph-text-heading-md-font-size); line-height: var(--nph-text-heading-md-line-height); color: var(--nph-color-foreground);';

/** The page, as it plays the block: the data, the clipboard and the toast region are the page's. */
class Page {
  readonly panel = createRef<NphAiPanel>();
  readonly slot = createRef<HTMLElement>();
  readonly region = createRef<HTMLElement>();
  private trigger: HTMLElement | undefined;
  private timer: number | undefined;

  constructor(
    private readonly texts: AiPanelTexts,
    private readonly scenario: DemoScenario,
    private readonly data: DemoData,
  ) {}

  /** Sets generating and answers with the result after a while. */
  generate = (): void => {
    const panel = this.panel.value;
    if (panel === undefined) return;
    panel.state = 'generating';
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      panel.state = 'result';
    }, ANSWER_AFTER);
  };

  /**
   * The button `Resumo com IA` of the send form opens and closes the card (AI-PD7). The block is
   * rendered the first time it opens, already generating: without the AI the page renders neither the
   * button nor the block, and a second opening shows the last result, with no new generation.
   */
  toggle = (): void => {
    const trigger = this.trigger;
    const slot = this.slot.value;
    if (trigger === undefined || slot === undefined) return;
    let panel = this.panel.value;
    if (panel === undefined) {
      render(aiPanel({ texts: this.texts, form: 'inline', state: 'generating', data: this.data, elementRef: this.panel }), slot);
      panel = this.panel.value as NphAiPanel;
      (trigger as HTMLElement & { controls: Element | null }).controls = panel;
      trigger.setAttribute('aria-expanded', 'true');
      this.answer();
      return;
    }
    const opening = panel.hidden;
    panel.hidden = !opening;
    trigger.setAttribute('aria-expanded', String(opening));
  };

  /** The answer of the first generation: the result, after a while. */
  private answer(): void {
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      const panel = this.panel.value;
      if (panel !== undefined) panel.state = 'result';
    }, ANSWER_AFTER);
  }

  /** The item of the menu opens the modal after the menu has closed and given the focus back (AI-PD8). */
  select = (event: Event): void => {
    const detail = (event as CustomEvent<{ value: string }>).detail;
    if (detail.value !== 'summary') return;
    window.setTimeout(() => {
      const panel = this.panel.value;
      if (panel === undefined) return;
      panel.open = true;
      this.generate();
    }, 0);
  };

  /** The page owns the clipboard and the toast region (AI-PD6). */
  copy = async (): Promise<void> => {
    const region = this.region.value;
    if (region === undefined) return;
    let copied = true;
    try {
      await navigator.clipboard.writeText(this.texts.blocks.map((block) => block.text).join('\n'));
    } catch {
      copied = false;
    }
    /* Over the modal the toast is under the scrim and not announced: the block says it (AI-PD11). */
    const panel = this.panel.value;
    if (panel !== undefined && panel.form === 'modal') {
      panel.copiedText = '';
      await panel.updateComplete;
      panel.copiedText = copied ? this.texts.copiedText : this.texts.copyFailedText;
    }
    const toast = document.createElement('nph-notification');
    toast.setAttribute('placement', 'toast');
    toast.setAttribute('severity', copied ? 'success' : 'error');
    toast.setAttribute('description', copied ? this.texts.copiedText : this.texts.copyFailedText);
    toast.setAttribute('hide-close', '');
    toast.addEventListener('nph-close', () => toast.remove());
    region.append(toast);
  };

  render(): TemplateResult {
    const texts = this.texts;
    const modal = this.scenario === 'menu';
    const block = aiPanel({ texts, form: 'modal', state: 'result', data: this.data, elementRef: this.panel });
    return html`<div @nph-regenerate=${this.generate} @nph-retry=${this.generate} @nph-copy=${() => void this.copy()}>
      ${modal
        ? html`<div style="display: flex; flex-direction: column;">
            <h1 style=${titleStyle}>${texts.listTitle}</h1>
            ${texts.documents.map(
              (name, index) =>
                html`<div style="${row} display: flex; align-items: center; justify-content: space-between; gap: var(--nph-space-inline);">
                  <span>${name}</span>
                  ${index === 0
                    ? html`<nph-button id="more" severity="secondary" emphasis="ghost" size="compact" icon-start="ellipsis" label=${texts.moreActions}></nph-button>
                        <nph-dropdown-menu
                          for="more"
                          label=${texts.menuLabel}
                          align="end"
                          .items=${[
                            { value: 'summary', text: texts.menuItem },
                            { value: 'other', text: texts.menuItemOther },
                          ]}
                          @nph-item-select=${this.select}
                        ></nph-dropdown-menu>`
                    : nothing}
                </div>`,
            )}
          </div>`
        : html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack); padding: var(--nph-space-stack);">
            <h1 style="${titleStyle} padding: 0;">${texts.sendTitle}</h1>
            <p style="margin: 0; ${row} border: 0; padding: 0;">${texts.sendField}</p>
            <div style="display: flex; flex-wrap: wrap; gap: var(--nph-space-inline);">
              <nph-button severity="secondary" emphasis="outline">${texts.toolOne}</nph-button>
              <nph-button severity="secondary" emphasis="outline">${texts.toolTwo}</nph-button>
              <nph-button
                ${ref((element) => {
                  this.trigger = element as HTMLElement | undefined;
                })}
                severity="secondary"
                emphasis="outline"
                aria-expanded="false"
                @click=${this.toggle}
                >${texts.openLabel}</nph-button
              >
            </div>
            <div ${ref(this.slot)}></div>
            <div style="display: flex; justify-content: flex-end;"><nph-button>${texts.sendLabel}</nph-button></div>
          </div>`}
      ${modal ? block : nothing}
      <nph-toast-region ${ref(this.region)} label=${texts.toastRegionLabel}></nph-toast-region>
    </div>`;
  }
}

/** The parameters the `iframe` carries to the frame story, as Storybook URL args: letters, digits and hyphens only. */
export interface FrameParameters {
  scheme: Scheme;
  form: NphAiPanelForm;
  state: NphAiPanelState;
  detection: 'on' | 'off';
  noText: 'on' | 'off';
  data: DemoData;
  scenario: DemoScenario | 'none';
}

export const DEFAULT_FRAME: FrameParameters = { scheme: 'light', form: 'inline', state: 'result', detection: 'on', noText: 'off', data: 'default', scenario: 'none' };

/**
 * The modal covers the window, so it can only be shown at a window of its own: an `iframe` of the
 * `ai-panel-frame` story, at the width and height asked. The path is relative to the `iframe.html`
 * of Storybook, which holds the story.
 */
export function panelFrame(
  width: number,
  height: number,
  parameters: Partial<FrameParameters>,
  title: string,
  storyId: string,
): TemplateResult {
  const merged = { ...DEFAULT_FRAME, ...parameters };
  const args = Object.entries(merged)
    .map(([name, value]) => `${name}:${value}`)
    .join(';');
  const source = `iframe.html?id=${storyId}&viewMode=story&args=${args}`;
  return html`<iframe
    title=${title}
    src=${source}
    loading="lazy"
    style="inline-size: ${width}px; max-inline-size: 100%; block-size: ${height}px; border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); background: var(--nph-color-background);"
  ></iframe>`;
}

/** The page of the frame story: the page behind and the block over it, in the scheme asked. */
export function framePage(texts: AiPanelTexts, parameters: Partial<Record<keyof FrameParameters, unknown>>): TemplateResult {
  const pick = <K extends keyof FrameParameters>(name: K, allowed: readonly FrameParameters[K][]): FrameParameters[K] => {
    const value = parameters[name];
    return allowed.includes(value as FrameParameters[K]) ? (value as FrameParameters[K]) : DEFAULT_FRAME[name];
  };
  const scheme = pick('scheme', ['light', 'dark']);
  const form = pick('form', ['inline', 'modal']);
  const state = pick('state', ['result', 'generating', 'error']);
  const detection = pick('detection', ['on', 'off']);
  const noText = pick('noText', ['on', 'off']);
  const data = pick('data', ['default', 'long-value', 'long-list']);
  const scenario = pick('scenario', ['send', 'menu', 'none']);
  const content =
    scenario === 'send' || scenario === 'menu'
      ? new Page(texts, scenario, data).render()
      : html`<div style="display: flex; flex-direction: column;">
          <h1 style=${titleStyle}>${texts.listTitle}</h1>
          ${texts.documents.map((name) => html`<div style=${row}>${name}</div>`)}
        </div>
        ${aiPanel({ texts, form, state, detection: detection === 'on', noText: noText === 'on', data, open: form === 'modal' })}`;
  return html`<div data-nph-color-scheme=${scheme} style="background: var(--nph-color-background); min-block-size: 100vh; box-sizing: border-box;">${content}</div>`;
}
