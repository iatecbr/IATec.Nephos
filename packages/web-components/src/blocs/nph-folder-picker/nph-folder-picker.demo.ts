/**
 * Demonstration frame of the `nph-folder-picker` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The
 * scenery here — the frames, the sample folders and the size of each screen — is NOT a precedent for
 * component CSS: the block takes its measures from its pieces and from tokens.
 *
 * WHY FRAMES. The block is a modal dialog: it sits in the top layer and covers the whole window it
 * opens in. A page that shows many cases, each in light and dark, cannot open them all over itself.
 * Each case is the real block, open, in a hidden story (`Blocs/nph-folder-picker/Fixtures`), and the
 * Validation page embeds it in an `<iframe>`, one per mode: each frame is a window of its own, with
 * its own veil and its own 768 px breakpoint (the wide, medium and phone screens).
 *
 * The functions take the visible text from the dictionary of the page that calls them
 * (`folderPickerValidation`): this file holds none, except the sample ids.
 */
import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';
import './nph-folder-picker';
import type {
  NphFolderPicker,
  NphFolderPickerEntity,
  NphFolderPickerFolder,
  NphFolderPickerResult,
  NphFolderPickerTexts,
  NphFolderPickerUse,
} from './nph-folder-picker';

export type Scheme = 'light' | 'dark';
/** The screens of the set `tela`. */
export const SCREENS = ['wide', 'medium', 'phone'] as const;
export type FolderPickerScreen = (typeof SCREENS)[number];
/** The cases of the set `conteúdo`, plus the two limits the page shows. */
export const CASES = [
  'items',
  'search',
  'no-result',
  'first-load',
  'empty',
  'branch-error',
  'first-load-error',
  'access-changes',
  'one-entity',
  'creating',
  'long-labels',
  'deep',
  'many',
] as const;
export type FolderPickerCase = (typeof CASES)[number];
export const USES: readonly NphFolderPickerUse[] = ['send', 'move'];

/** The texts of the examples, in the language of the page: the `folderPickerValidation` key. */
export interface FolderPickerDemoTexts extends NphFolderPickerTexts {
  sendHeading: string;
  sendDescription: string;
  moveHeading: string;
  moveDescription: string;
  sendConfirm: string;
  moveConfirm: string;
  entityOne: string;
  entityTwo: string;
  legal: string;
  suppliers: string;
  leases: string;
  contracts: string;
  services: string;
  administration: string;
  finance: string;
  archive: string;
  restricted: string;
  longLabel: string;
  search: string;
  newName: string;
  accessNotice: string;
  createError: string;
  folderN: string;
}

const ENTITIES = (t: FolderPickerDemoTexts): NphFolderPickerEntity[] => [
  { id: 'one', label: t.entityOne },
  { id: 'two', label: t.entityTwo },
];

/** The sample tree: three levels, a dimmed folder and a branch not loaded yet. */
export function sampleFolders(t: FolderPickerDemoTexts): NphFolderPickerFolder[] {
  return [
    {
      id: 'legal',
      label: t.legal,
      children: [
        { id: 'suppliers', label: t.suppliers, children: [{ id: 'leases', label: t.leases, children: [] }, { id: 'contracts', label: t.contracts, children: [] }] },
        { id: 'restricted', label: t.restricted, disabled: true, children: [] },
      ],
    },
    { id: 'services', label: t.services, children: [{ id: 'administration', label: t.administration, children: [] }] },
    { id: 'finance', label: t.finance },
    { id: 'archive', label: t.archive, disabled: true },
  ];
}

function deepFolders(t: FolderPickerDemoTexts, levels: number): NphFolderPickerFolder[] {
  let node: NphFolderPickerFolder = { id: `level-${levels}`, label: format(t.folderN, levels), children: [] };
  for (let level = levels - 1; level >= 1; level -= 1) {
    node = { id: `level-${level}`, label: format(t.folderN, level), children: [node] };
  }
  return [node];
}

function format(template: string, n: number): string {
  return template.replace('{n}', String(n));
}

function manyFolders(t: FolderPickerDemoTexts, count: number): NphFolderPickerFolder[] {
  return Array.from({ length: count }, (_, index) => ({ id: `many-${index + 1}`, label: format(t.folderN, index + 1), children: [] }));
}

function sampleResults(t: FolderPickerDemoTexts): NphFolderPickerResult[] {
  return [
    { id: 'leases', path: [t.legal, t.suppliers, t.leases] },
    { id: 'contracts', path: [t.legal, t.suppliers, t.contracts] },
    { id: 'restricted', path: [t.legal, t.restricted], disabled: true },
  ];
}

export interface FolderPickerOptions {
  texts: FolderPickerDemoTexts;
  use?: NphFolderPickerUse;
  content?: FolderPickerCase;
  open?: boolean;
}

/** One `nph-folder-picker`, open unless the page opens it itself, with the data of a case. */
export function folderPicker({ texts, use = 'send', content = 'items', open = true }: FolderPickerOptions): TemplateResult {
  const move = use === 'move';
  const initial = move ? 'suppliers' : 'legal';
  const apply = (element: Element | undefined): void => {
    if (element === undefined) return;
    const picker = element as NphFolderPicker;
    picker.texts = { ...texts, confirmLabel: move ? texts.moveConfirm : texts.sendConfirm };
    picker.entities = content === 'one-entity' ? [ENTITIES(texts)[0]!] : ENTITIES(texts);
    picker.entity = 'one';
    let folders: NphFolderPickerFolder[] = sampleFolders(texts);
    if (content === 'long-labels') {
      folders = [{ id: 'long', label: texts.longLabel, children: [{ id: 'long-child', label: texts.longLabel, children: [] }] }, ...folders];
    }
    if (content === 'deep') folders = deepFolders(texts, 7);
    if (content === 'many') folders = manyFolders(texts, 60);
    if (content === 'empty' || content === 'first-load' || content === 'first-load-error') folders = [];
    if (content === 'branch-error') {
      folders = [{ id: 'legal', label: texts.legal, error: true, branch: true }, ...folders.slice(1)];
    }
    picker.folders = folders;
    picker.results = content === 'search' ? sampleResults(texts) : [];
    picker.loading = content === 'first-load';
    picker.loadError = content === 'first-load-error';
    picker.canCreate = move;
    picker.initialFolder = content === 'deep' || content === 'many' || content === 'empty' || content === 'first-load' || content === 'first-load-error' ? '' : initial;
    picker.expanded = content === 'deep' ? ['level-1', 'level-2', 'level-3', 'level-4', 'level-5', 'level-6'] : ['legal', 'suppliers'];
    picker.query = content === 'search' || content === 'no-result' ? texts.search : '';
    picker.accessNotice = content === 'access-changes' ? texts.accessNotice : '';
    picker.creating = content === 'creating';
    if (content === 'access-changes') picker.selected = move ? 'administration' : 'services';
    else if (content === 'creating') picker.selected = 'suppliers';
    else if (content === 'items' && move) picker.selected = 'leases';
  };
  return html`<nph-folder-picker
    use=${use}
    heading=${move ? texts.moveHeading : texts.sendHeading}
    description=${move ? texts.moveDescription : texts.sendDescription}
    ?open=${open}
    ${ref(apply)}
  ></nph-folder-picker>`;
}

/** Story id of the hidden page that shows one case, open, in the window of a frame. */
export const FIXTURE_STORY = 'blocs-nph-folder-picker-fixtures--example';

/** The address of the frame of a case, in a mode and a language. */
export function fixtureSrc(use: NphFolderPickerUse, content: FolderPickerCase, scheme: Scheme, locale: string): string {
  const args = [`use:${use}`, `content:${content}`].join(';');
  const globals = `colorScheme:${scheme};locale:${locale}`;
  return `iframe.html?id=${FIXTURE_STORY}&viewMode=story&args=${encodeURIComponent(args)}&globals=${encodeURIComponent(globals)}`;
}

/*
 * The size of each frame is the window the screen draws in: the wide and the medium screens are at or past the
 * 768 px breakpoint, the phone is 375 px. The window of the frame is what the media query of the dialog reads.
 */
const FRAME: Record<FolderPickerScreen, { width: string; height: string }> = {
  wide: { width: '1024px', height: '760px' },
  medium: { width: '768px', height: '720px' },
  phone: { width: '375px', height: '720px' },
};

/** One case in a mode, in a window of its own, with a caption below. The mode is pinned on the window. */
export function framed(
  use: NphFolderPickerUse,
  content: FolderPickerCase,
  screen: FolderPickerScreen,
  scheme: Scheme,
  locale: string,
  title: string,
  caption: string,
): TemplateResult {
  const size = FRAME[screen];
  return html`<figure
    data-nph-folder-picker-use=${use}
    data-nph-folder-picker-content=${content}
    data-nph-folder-picker-screen=${screen}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); max-inline-size: 100%;"
  >
    <iframe
      data-nph-color-scheme=${scheme}
      title=${title}
      src=${fixtureSrc(use, content, scheme, locale)}
      loading="lazy"
      style="display: block; inline-size: ${size.width}; max-inline-size: 100%; block-size: ${size.height}; border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); background: var(--nph-color-background);"
    ></iframe>
    ${caption === ''
      ? nothing
      : html`<figcaption style="color: var(--nph-color-muted-foreground); font-family: var(--nph-text-caption-font-family); font-size: var(--nph-text-caption-font-size); line-height: var(--nph-text-caption-line-height);">${caption}</figcaption>`}
  </figure>`;
}

/** The same case in light and in dark mode, side by side. */
export function bothModes(
  use: NphFolderPickerUse,
  content: FolderPickerCase,
  screen: FolderPickerScreen,
  locale: string,
  title: string,
  captions: { light: string; dark: string },
): TemplateResult {
  return html`<div style="display: flex; flex-wrap: wrap; gap: var(--nph-space-stack);">
    ${framed(use, content, screen, 'light', locale, title, captions.light)} ${framed(use, content, screen, 'dark', locale, title, captions.dark)}
  </div>`;
}

export function caption(text: string): TemplateResult | typeof nothing {
  return text === ''
    ? nothing
    : html`<p style="margin: 0; font-family: var(--nph-text-body-sm-font-family); font-size: var(--nph-text-body-sm-font-size); line-height: var(--nph-text-body-sm-line-height); color: var(--nph-color-muted-foreground);">${text}</p>`;
}
