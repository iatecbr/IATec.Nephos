/**
 * Demonstration frame of the `nph-document-viewer` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The scenery here (the
 * framed figure and the drawing of a page) is NOT a precedent for component CSS and NOT shipped with the block. The
 * block brings no PDF engine: the page drawings are data URIs of an abstract sheet with a few lines, put in the slot
 * `page-N`, where a product would put what its engine draws. There is no real document, no binary asset and no network
 * address.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible text comes from the
 * language dictionary of the page that calls it.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import './nph-document-viewer';
import type {
  NphDocumentViewerField,
  NphDocumentViewerFieldState,
  NphDocumentViewerLoadingShape,
  NphDocumentViewerMode,
  NphDocumentViewerNavigation,
  NphDocumentViewerState,
  NphDocumentViewerTexts,
} from './nph-document-viewer';

export type Scheme = 'light' | 'dark';

/** The texts of the stories: the texts of the block and the visible words of the boxes. */
export interface ViewerStoryTexts extends NphDocumentViewerTexts {
  fileName: string;
  person: string;
  otherPerson: string;
  stateToSign: string;
  statePlaced: string;
  stateSelected: string;
  stateSigned: string;
  stateMissing: string;
  stateReadOnly: string;
  signature: string;
  initials: string;
}

/** The sheet of the document, drawn by the demo as an engine would: a title, lines of text and a closing line. */
function pageDrawing(page: number): TemplateResult {
  const lines = Array.from({ length: 18 }, (_unused, line) => `<rect x="48" y="${96 + line * 24}" width="${line % 7 === 6 ? 220 : 516}" height="6" fill="#c9d1d9"/>`).join('');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="612" height="792" viewBox="0 0 612 792">` +
    `<rect width="612" height="792" fill="#ffffff"/>` +
    `<rect x="48" y="48" width="${180 + (page % 3) * 40}" height="14" fill="#5b6b7a"/>${lines}</svg>`;
  return html`<img alt="" style="display: block; inline-size: 100%; block-size: 100%;" src=${`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`} />`;
}

/** The fields of the three modes, over pages 1 and 2. */
export function fieldsOf(text: ViewerStoryTexts, mode: NphDocumentViewerMode): NphDocumentViewerField[] {
  const make = (
    id: string,
    page: number,
    x: number,
    y: number,
    state: NphDocumentViewerFieldState,
    stateText: string,
    type: string,
    name: string,
  ): NphDocumentViewerField => ({ id, page, x, y, width: 36, height: 7, state, stateText, name, label: `${stateText} ${name}, ${type}` });
  if (mode === 'reading') return [];
  if (mode === 'setup') {
    return [
      make('a', 1, 10, 62, 'placed', text.statePlaced, text.signature, text.person),
      make('b', 1, 54, 62, 'selected', text.stateSelected, text.initials, text.person),
      make('c', 2, 10, 30, 'placed', text.statePlaced, text.signature, text.otherPerson),
    ];
  }
  return [
    make('a', 1, 10, 62, 'to-sign', text.stateToSign, text.signature, text.person),
    make('b', 1, 54, 62, 'signed', text.stateSigned, text.initials, text.person),
    make('c', 2, 10, 30, 'missing', text.stateMissing, text.signature, text.person),
  ];
}

/** Every state of the box, one under the other on one page. */
export function allFieldStates(text: ViewerStoryTexts): NphDocumentViewerField[] {
  const states: [NphDocumentViewerFieldState, string][] = [
    ['to-sign', text.stateToSign],
    ['placed', text.statePlaced],
    ['selected', text.stateSelected],
    ['signed', text.stateSigned],
    ['missing', text.stateMissing],
    ['read-only', text.stateReadOnly],
  ];
  return states.map(([state, stateText], index) => ({
    id: state,
    page: 1,
    x: 8,
    y: 8 + index * 13,
    width: 44,
    height: 8,
    state,
    stateText,
    name: text.person,
    label: `${stateText} ${text.person}, ${text.signature}`,
  }));
}

export interface ViewerOptions {
  mode?: NphDocumentViewerMode;
  navigation?: NphDocumentViewerNavigation;
  state?: NphDocumentViewerState;
  shape?: NphDocumentViewerLoadingShape;
  total?: number;
  current?: number;
  zoom?: number;
  fit?: 'width' | 'page' | '';
  fileName?: string;
  fields?: NphDocumentViewerField[];
  /** The block takes the height the screen gives it. */
  height?: string;
  /** How many pages the demo draws: a product draws only the pages in view. */
  drawn?: number;
  onDrop?: (detail: { type: string; person: string; page: number; x: number; y: number }) => void;
}

/** The viewer, with its texts from the dictionary and the page drawings in the slots. */
export function viewer(text: ViewerStoryTexts, options: ViewerOptions = {}): TemplateResult {
  const { mode = 'sign', navigation = 'continuous', state = 'ready', shape = 'known', total = 3, current = 1, zoom = 50, fit = '', fileName = text.fileName, fields, height = '30rem', drawn = 6, onDrop } = options;
  const shown = fields ?? fieldsOf(text, mode);
  const count = state === 'ready' ? Math.min(total, drawn) : 0;
  return html`<div style="block-size: ${height}; max-inline-size: 100%;">
    <nph-document-viewer
      mode=${mode}
      navigation=${navigation}
      state=${state}
      loading-shape=${shape}
      file-name=${fileName}
      .total=${total}
      .current=${current}
      .zoom=${zoom}
      .fit=${fit}
      .fields=${shown}
      .texts=${text}
      @nph-viewer-field-drop=${(event: CustomEvent<{ type: string; person: string; page: number; x: number; y: number }>) => onDrop?.(event.detail)}
    >
      ${Array.from({ length: count }, (_unused, index) => html`<div slot=${`page-${index + 1}`} style="inline-size: 100%; block-size: 100%;">${pageDrawing(index + 1)}</div>`)}
    </nph-document-viewer>
  </div>`;
}

/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens (P67).
 * A story is never duplicated per mode.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, width = '56rem'): TemplateResult {
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); max-inline-size: 100%; box-sizing: border-box;"
  >
    <div style="inline-size: ${width}; max-inline-size: 100%;">${content}</div>
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

/** The same example in light and in dark mode, one below the other. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult, width?: string): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), width)} ${inScheme('dark', captions.dark, content(), width)}
  </div>`;
}
