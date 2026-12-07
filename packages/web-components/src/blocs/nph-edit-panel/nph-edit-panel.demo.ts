/**
 * Demonstration frame of the `nph-edit-panel` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it.
 * The scenery here (the framed list behind the panel, the `iframe` and the demo bodies) is NOT a
 * precedent for component CSS: the block takes its measures from its own tokens.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible
 * text comes from the language dictionary of the page that calls it.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';
import '../../components/nph-field/nph-field';
import '../../components/nph-input/nph-input';
import '../../components/nph-notification/nph-notification';
import '../../components/nph-option/nph-option';
import '../../components/nph-select/nph-select';
import '../nph-empty-and-loading-states/nph-empty-and-loading-states';
import './nph-edit-panel';
import type { NphEditPanelState } from './nph-edit-panel';

export type Scheme = 'light' | 'dark';

/** What the body of the demo shows: the form of the Root, one field, a long body, the list open, or the load failure. */
export type DemoBody = 'form' | 'one' | 'long' | 'list' | 'failed';

export interface EditPanelTexts {
  listTitle: string;
  folders: readonly string[];
  open: string;
  heading: string;
  longHeading: string;
  description: string;
  closeLabel: string;
  backLabel: string;
  cancelLabel: string;
  saveLabel: string;
  tertiaryLabel: string;
  badgeText: string;
  loadingLabel: string;
  errorText: string;
  fieldName: string;
  nameValue: string;
  nameError: string;
  fieldOwner: string;
  ownerValue: string;
  fieldProfile: string;
  profilePlaceholder: string;
  profiles: readonly string[];
  notice: string;
  extraFields: readonly string[];
  loadFailed: string;
  retryLabel: string;
  successText: string;
}

export interface EditPanelOptions {
  texts: EditPanelTexts;
  state?: NphEditPanelState;
  open?: boolean;
  back?: boolean;
  badge?: boolean;
  headerSeparator?: boolean;
  tertiary?: boolean;
  danger?: boolean;
  longTitle?: boolean;
  body?: DemoBody;
  dirty?: boolean;
  /** Moves the focus to the tertiary action once drawn, to show its focus ring (the Matrix). */
  focusTertiary?: boolean;
}

/** The demo body: two fields and a warning notice, as the Root of the set draws; the name is in error in `save-error`. */
function bodyOf(texts: EditPanelTexts, kind: DemoBody, state: NphEditPanelState): TemplateResult {
  const nameError = state === 'save-error' ? texts.nameError : '';
  const name = html`<nph-field label=${texts.fieldName} error=${nameError}><nph-input value=${texts.nameValue}></nph-input></nph-field>`;
  switch (kind) {
    case 'one':
      return name;
    case 'long':
      return html`${name}
      <nph-field label=${texts.fieldOwner}><nph-input value=${texts.ownerValue}></nph-input></nph-field>
      ${texts.extraFields.map((label) => html`<nph-field label=${label}><nph-input></nph-input></nph-field>`)}
      <nph-notification placement="inline" severity="warning" emphasis="subtle" description=${texts.notice} hide-close></nph-notification>`;
    case 'list':
      return html`${name}
      <nph-field label=${texts.fieldProfile}>
        <nph-select placeholder=${texts.profilePlaceholder} open>
          ${texts.profiles.map((profile, position) => html`<nph-option value=${String(position)}>${profile}</nph-option>`)}
        </nph-select>
      </nph-field>`;
    case 'failed':
      return html`<nph-empty-and-loading-states state="error" error-text=${texts.loadFailed} retry-label=${texts.retryLabel}></nph-empty-and-loading-states>`;
    default:
      return html`${name}
      <nph-field label=${texts.fieldOwner}><nph-input value=${texts.ownerValue}></nph-input></nph-field>
      <nph-notification placement="inline" severity="warning" emphasis="subtle" description=${texts.notice} hide-close></nph-notification>`;
  }
}

/** Once the panel has drawn and taken its own initial focus, puts the focus on the tertiary action by keyboard. */
function focusTertiaryOnce(element?: Element): void {
  if (!(element instanceof HTMLElement) || element.hasAttribute('data-focus-done')) return;
  element.setAttribute('data-focus-done', '');
  window.setTimeout(() => {
    const tertiary = element.shadowRoot?.querySelector<HTMLElement>('.tertiary');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    tertiary?.focus();
  }, 800);
}

/** One panel, open by default, with the body of the demo. */
export function editPanel({
  texts,
  state = 'rest',
  open = true,
  back = false,
  badge = false,
  headerSeparator = false,
  tertiary = true,
  danger = false,
  longTitle = false,
  body = 'form',
  dirty = true,
  focusTertiary = false,
}: EditPanelOptions): TemplateResult {
  return html`<nph-edit-panel
    heading=${longTitle ? texts.longHeading : texts.heading}
    description=${texts.description}
    close-label=${texts.closeLabel}
    back-label=${texts.backLabel}
    cancel-label=${texts.cancelLabel}
    save-label=${texts.saveLabel}
    tertiary-label=${tertiary ? texts.tertiaryLabel : ''}
    badge-text=${badge ? texts.badgeText : ''}
    loading-label=${texts.loadingLabel}
    error-text=${texts.errorText}
    state=${state}
    ?open=${open}
    ?back=${back}
    ?header-separator=${headerSeparator}
    ?tertiary-danger=${danger}
    ?dirty=${dirty}
    ${ref(focusTertiary ? focusTertiaryOnce : undefined)}
  >
    ${bodyOf(texts, body, state)}
  </nph-edit-panel>`;
}

/** The list behind the panel: the page the person keeps while editing (required example 1). */
export function listBehind(texts: EditPanelTexts): TemplateResult {
  const row =
    'padding: var(--nph-space-stack); border-block-end: var(--nph-border-width) solid var(--nph-color-border); font-family: var(--nph-text-body-md-font-family); font-size: var(--nph-text-body-md-font-size); line-height: var(--nph-text-body-md-line-height); color: var(--nph-color-foreground);';
  return html`<div style="display: flex; flex-direction: column;">
    <h1
      style="margin: 0; padding: var(--nph-space-stack); font-family: var(--nph-text-heading-md-font-family); font-size: var(--nph-text-heading-md-font-size); line-height: var(--nph-text-heading-md-line-height); color: var(--nph-color-foreground);"
    >
      ${texts.listTitle}
    </h1>
    ${texts.folders.map((folder) => html`<div style=${row}>${folder}</div>`)}
  </div>`;
}

/**
 * The parameters the `iframe` carries to the frame story, as Storybook URL args: strings made of
 * letters, digits and hyphens only.
 */
export interface FrameParameters {
  scheme: Scheme;
  state: NphEditPanelState;
  parts: 'on' | 'off';
  body: DemoBody;
  title: 'short' | 'long';
  danger: 'on' | 'off';
  focus: 'tertiary' | 'none';
}

export const DEFAULT_FRAME: FrameParameters = { scheme: 'light', state: 'rest', parts: 'off', body: 'form', title: 'short', danger: 'off', focus: 'none' };

/**
 * The panel is modal and covers the window, so it can only be shown at a window of its own: an
 * `iframe` of the `edit-panel-frame` story, at the width and height asked. The path is relative to
 * the `iframe.html` of Storybook, which holds the story.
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

/** The page of the frame story: the list behind and the panel open over it, in the scheme asked. */
export function framePage(texts: EditPanelTexts, parameters: Partial<Record<keyof FrameParameters, unknown>>): TemplateResult {
  const pick = <K extends keyof FrameParameters>(name: K, allowed: readonly FrameParameters[K][]): FrameParameters[K] => {
    const value = parameters[name];
    return allowed.includes(value as FrameParameters[K]) ? (value as FrameParameters[K]) : DEFAULT_FRAME[name];
  };
  const scheme = pick('scheme', ['light', 'dark']);
  const state = pick('state', ['rest', 'loading', 'saving', 'save-error']);
  const parts = pick('parts', ['on', 'off']);
  const body = pick('body', ['form', 'one', 'long', 'list', 'failed']);
  const title = pick('title', ['short', 'long']);
  const danger = pick('danger', ['on', 'off']);
  const focus = pick('focus', ['tertiary', 'none']);
  return html`<div data-nph-color-scheme=${scheme} style="background: var(--nph-color-background); min-block-size: 100vh; box-sizing: border-box;">
    ${listBehind(texts)}
    ${editPanel({
      texts,
      state,
      body,
      back: parts === 'on',
      badge: parts === 'on',
      headerSeparator: parts === 'on',
      longTitle: title === 'long',
      danger: danger === 'on',
      focusTertiary: focus === 'tertiary',
    })}
  </div>`;
}

/** The same example in a color scheme of its own, on the same element that resolves the tokens (P67). */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult): TemplateResult {
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); box-sizing: border-box;"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}
