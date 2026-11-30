/**
 * `nph-rich-text-editor` — a multi-line form field for text with simple formatting, with the
 * formatting toolbar at the top of the box.
 *
 * Contract accepted in Figma (documentation frame `7926:14926`, root `7742:1107`, field set `7744:282`,
 * toolbar set `7743:137`), recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-105,
 * sheet `fichas/nph-rich-text-editor.md`, `design.md` and decision D-1 of the task. It follows the form
 * pattern of `nph-textarea` (P93, P80) and the field contract of P83:
 * - `value`: the clean HTML of the text, only with the allowed marks (`nph-rich-text-editor.value.ts`):
 *   `p`, `h1` to `h3`, `strong`, `em`, `u`, `s`, `ul`, `ol`, `li`, `blockquote`, `a[href]` and `br`. The
 *   `value` ATTRIBUTE is the initial value and the value of `form.reset()`. HTML that comes in is cleaned to
 *   that list, and so is a paste (the editor keeps only the allowed marks and drops color, font, table, image
 *   and inline style). With no visible text the value is the empty string, not an empty paragraph. The
 *   server that receives it sanitizes it too;
 * - `placeholder`, `required` and `name`. `readOnly` (attribute `readonly`) takes the toolbar and the
 *   divider away and keeps the text readable and selectable; `invalid`: the `erro` state; `disabled`: the
 *   whole box at `rich-text-editor/disabled-opacity`, no focus. Disabled wins over read only, and read only
 *   wins over error. `label` and `description`: the accessible name and description that `nph-field` writes;
 * - `counter`: the footer counter text, as it comes. The editor counts nothing in it and has no limit: it
 *   gives the length of the visible text, without markup and by grapheme, in `textLength`. The actions slot
 *   takes the footer actions. The footer is never drawn in read only;
 * - `texts`: the texts the editor draws itself (button names, menu groups, the link surface), already
 *   localized, merged over the English defaults. Property only;
 * - events: `input` on every change of the text by the person (bubbles, composed); `change` when the focus
 *   leaves the text after it changed. Setting `value` from code fires nothing. Enter makes a new paragraph or
 *   list item and never submits the form; Shift+Enter breaks the line in the same block;
 * - the editing library is Lexical, bundled into the component. The text area is the `contenteditable` that
 *   Lexical drives in this shadow root, role `textbox` with `aria-multiline`;
 * - toolbar: the `nph-toolbar`, compact, with its slots (P104). Wide when the box has room, narrow otherwise:
 *   history, link and More; More is one flat `nph-dropdown-menu` with labeled groups (D-1). The toolbar is one
 *   Tab stop; Tab leaves the editor; Alt+F10 goes from the text to the toolbar. Ctrl or Cmd + B, I, U, Z,
 *   Shift + Z and K;
 * - link: an `nph-popover` below the link button with the field "Link address". Only `https:`, `http:` and
 *   `mailto:`; no protocol gets `https://`; the link opens in a new tab with `rel="noopener noreferrer"`;
 * - Ctrl or Cmd + K: with the focus in the editor the editor handles the key and calls `preventDefault`, so
 *   `nph-command` does not open; the focus goes back to the text when the link was opened this way, and to the
 *   link button otherwise;
 * - no `::part`, no color property, no size.
 *
 * There is no invalid input that draws nothing. A field with no accessible name, and a footer in read only,
 * render and warn once each in development.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import {
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  $getSelection,
  $isElementNode,
  $isRangeSelection,
  $isTextNode,
  $setSelection,
  CAN_REDO_COMMAND,
  CAN_UNDO_COMMAND,
  CLEAR_HISTORY_COMMAND,
  COMMAND_PRIORITY_LOW,
  FORMAT_TEXT_COMMAND,
  REDO_COMMAND,
  TextNode,
  UNDO_COMMAND,
  createEditor,
} from 'lexical';
import type { BaseSelection, LexicalEditor, LexicalNode, TextFormatType } from 'lexical';
import { $createHeadingNode, $createQuoteNode, $isHeadingNode, $isQuoteNode, HeadingNode, QuoteNode, registerRichText } from '@lexical/rich-text';
import {
  $isListNode,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  ListItemNode,
  ListNode,
  REMOVE_LIST_COMMAND,
  registerList,
} from '@lexical/list';
import { $createLinkNode, $isLinkNode, $toggleLink, LinkNode } from '@lexical/link';
import { createEmptyHistoryState, registerHistory } from '@lexical/history';
import { $generateNodesFromDOM } from '@lexical/html';
import { $setBlocksType } from '@lexical/selection';
import { $findMatchingParent, mergeRegister } from '@lexical/utils';

import '../nph-button/nph-button';
import '../nph-dropdown-menu/nph-dropdown-menu';
import '../nph-field/nph-field';
import '../nph-input/nph-input';
import '../nph-popover/nph-popover';
import '../nph-separator/nph-separator';
import '../nph-toolbar/nph-toolbar';
import '../nph-togglebutton/nph-togglebutton';
import '../nph-tooltip/nph-tooltip';
import type { NphDropdownMenuEntry, NphDropdownMenuItemSelectDetail } from '../nph-dropdown-menu/nph-dropdown-menu';
import type { NphPopover } from '../nph-popover/nph-popover';
import type { NphInput } from '../nph-input/nph-input';
import { $serializeRoot } from './nph-rich-text-editor.serialize';
import { graphemeLength, normalizeLinkAddress, sanitizeHtml } from './nph-rich-text-editor.value';
import editorCss from './nph-rich-text-editor.css?inline';

const TAG = 'nph-rich-text-editor';

/** Marks an update that came from code, so it fires no event. */
const SILENT_TAG = 'nph-silent';

/** The texts the editor draws itself. English by default; the application passes its own. */
export interface NphRichTextEditorTexts {
  toolbar: string;
  undo: string;
  redo: string;
  blockStyle: string;
  paragraph: string;
  heading1: string;
  heading2: string;
  heading3: string;
  bold: string;
  italic: string;
  underline: string;
  strikethrough: string;
  bulletedList: string;
  numberedList: string;
  quote: string;
  link: string;
  clearFormatting: string;
  more: string;
  groupBlockStyle: string;
  groupFormatting: string;
  groupListsAndQuote: string;
  linkTitle: string;
  linkAddress: string;
  removeLink: string;
  apply: string;
  linkInvalid: string;
  valueMissing: string;
}

export const NPH_RICH_TEXT_EDITOR_DEFAULT_TEXTS: Readonly<NphRichTextEditorTexts> = {
  toolbar: 'Text formatting',
  undo: 'Undo',
  redo: 'Redo',
  blockStyle: 'Block style',
  paragraph: 'Paragraph',
  heading1: 'Heading 1',
  heading2: 'Heading 2',
  heading3: 'Heading 3',
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  strikethrough: 'Strikethrough',
  bulletedList: 'Bulleted list',
  numberedList: 'Numbered list',
  quote: 'Quote',
  link: 'Link',
  clearFormatting: 'Clear formatting',
  more: 'More',
  groupBlockStyle: 'Block style',
  groupFormatting: 'Formatting',
  groupListsAndQuote: 'Lists and quote',
  linkTitle: 'Link',
  linkAddress: 'Link address',
  removeLink: 'Remove link',
  apply: 'Apply',
  linkInvalid: 'Enter an address that starts with https://, http:// or mailto:.',
  valueMissing: 'Please fill out this field.',
};

type BlockType = 'paragraph' | 'h1' | 'h2' | 'h3' | 'quote' | 'ul' | 'ol';

/** What the toolbar shows about the selection. */
interface SelectionState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  block: BlockType;
  link: string | null;
}

const NO_SELECTION: SelectionState = { bold: false, italic: false, underline: false, strikethrough: false, block: 'paragraph', link: null };

/** The width the wide toolbar needs is measured; before the first measure the editor assumes it fits. */
const LINK_ATTRIBUTES = { target: '_blank', rel: 'noopener noreferrer' } as const;

/** Development warning, for a composition that still renders. */
function devWarn(message: string): void {
  if (import.meta.env?.DEV) {
    console.warn(`[${TAG}] ${message}`);
  }
}

/** The platform key of the shortcut: Cmd on Apple platforms, Ctrl elsewhere. */
function isApple(): boolean {
  const platform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform ?? '';
  return /mac|iphone|ipad|ipod/i.test(platform);
}

function shortcut(key: string, shift = false): string {
  return isApple() ? `⌘${shift ? '⇧' : ''}${key}` : `Ctrl+${shift ? 'Shift+' : ''}${key}`;
}

/** The name of a button and its shortcut, as the tooltip writes them: `Bold · Ctrl+B`. */
function named(name: string, keys?: string): string {
  return keys === undefined ? name : `${name} · ${keys}`;
}

/** The icon-only buttons and the menu triggers that the narrow layout changes. */
const BLOCK_TEXT_KEYS: Readonly<Record<'paragraph' | 'h1' | 'h2' | 'h3', keyof NphRichTextEditorTexts>> = {
  paragraph: 'paragraph',
  h1: 'heading1',
  h2: 'heading2',
  h3: 'heading3',
};

/**
 * The textarea that wrote last on each action, shared by every instance (the rule of `nph-field`, P83): an
 * action moved from one editor to another is released by the old one only while it still owns it.
 */
const owners = new WeakMap<Element, NphRichTextEditor>();
const forcedDisabled = new WeakSet<Element>();

export class NphRichTextEditor extends LitElement {
  static override styles = unsafeCSS(editorCss);

  /* The host takes part in the form: labelable, with a value and a validity of its own. */
  static formAssociated = true;

  static override properties = {
    value: { attribute: false, noAccessor: true },
    placeholder: { type: String },
    name: { type: String, reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, reflect: true, attribute: 'readonly' },
    invalid: { type: Boolean, reflect: true },
    label: { type: String },
    description: { type: String },
    counter: { type: String },
    texts: { attribute: false },
    /* Internal state that redraws the toolbar: not API. */
    narrow: { state: true },
    selectionState: { state: true },
    canUndo: { state: true },
    canRedo: { state: true },
    linkError: { state: true },
    linkHasAddress: { state: true },
  };

  declare placeholder: string;
  declare name: string | null;
  declare required: boolean;
  declare disabled: boolean;
  /** The Figma `leitura`: a text the person reads and does not edit. */
  declare readOnly: boolean;
  declare invalid: boolean;
  /** Accessible name in text, never visible. An associated label wins over it. */
  declare label: string;
  /** Accessible description in text, never visible: the help or the error sentence. */
  declare description: string;
  /** The footer counter text, shown as it comes. Already localized. */
  declare counter: string;
  /** The texts the editor draws, merged over the English defaults. */
  declare texts: Partial<NphRichTextEditorTexts>;

  declare private narrow: boolean;
  declare private selectionState: SelectionState;
  declare private canUndo: boolean;
  declare private canRedo: boolean;
  declare private linkError: string;
  declare private linkHasAddress: boolean;

  private readonly internals: ElementInternals;
  private readonly labelObserver = new MutationObserver(() => this.syncName());
  private readonly sizeObserver = new ResizeObserver(() => this.measure());
  private editor: LexicalEditor | undefined;
  private unregister: (() => void) | undefined;
  private current = '';
  private dirty = false;
  private changedSinceFocus = false;
  private wideWidth = 0;
  private hasActions = false;
  private managedActions = new Set<Element>();
  private readonly awaited = new Set<string>();
  private settled = false;
  private warnedNoName = false;
  private warnedReadOnlyFooter = false;
  /** The selection when the link surface opened, so Apply acts on it after the focus moved. */
  private savedSelection: BaseSelection | null = null;
  /** The link surface was opened by the shortcut: its focus goes back to the text. */
  private linkFromKeyboard = false;
  private linkDraft = '';

  constructor() {
    super();
    this.internals = this.attachInternals();
    this.placeholder = '';
    this.name = null;
    this.required = false;
    this.disabled = false;
    this.readOnly = false;
    this.invalid = false;
    this.label = '';
    this.description = '';
    this.counter = '';
    this.texts = {};
    this.narrow = false;
    this.selectionState = NO_SELECTION;
    this.canUndo = false;
    this.canRedo = false;
    this.linkError = '';
    this.linkHasAddress = false;
    this.addEventListener('focusin', () => this.syncName());
  }

  /* --- The native surface of a form control --------------------------------- */

  get form(): HTMLFormElement | null {
    return this.internals.form;
  }

  get labels(): NodeList {
    return this.internals.labels;
  }

  get validity(): ValidityState {
    return this.internals.validity;
  }

  get validationMessage(): string {
    return this.internals.validationMessage;
  }

  get willValidate(): boolean {
    return this.internals.willValidate;
  }

  checkValidity(): boolean {
    return this.internals.checkValidity();
  }

  reportValidity(): boolean {
    return this.internals.reportValidity();
  }

  /** The current value, clean HTML. Setting it from code fires nothing. */
  get value(): string {
    return this.current;
  }

  set value(next: string) {
    this.dirty = true;
    this.applyValue(next === null || next === undefined ? '' : String(next));
  }

  /** The length of the visible text, by grapheme, with no markup: what a counter shows. */
  get textLength(): number {
    return graphemeLength(this.editable?.textContent ?? this.plain(this.current));
  }

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'value'];
  }

  override attributeChangedCallback(name: string, old: string | null, next: string | null): void {
    super.attributeChangedCallback(name, old, next);
    if (name === 'value' && !this.dirty) {
      this.applyValue(next ?? '');
    }
  }

  formResetCallback(): void {
    this.dirty = false;
    this.applyValue(this.getAttribute('value') ?? '');
  }

  formDisabledCallback(): void {
    this.requestUpdate();
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') {
      this.value = state;
    }
  }

  /** The field label sends the focus to the text area, not to the first button of the toolbar. */
  override focus(options?: FocusOptions): void {
    this.editable?.focus(options);
  }

  /* --- Lifecycle --------------------------------------------------------------- */

  override connectedCallback(): void {
    super.connectedCallback();
    this.labelObserver.observe(this.getRootNode(), { subtree: true, childList: true, attributes: true, attributeFilter: ['for', 'id'] });
    this.sizeObserver.observe(this);
    if (this.hasUpdated) {
      this.requestUpdate();
      this.start();
    }
  }

  override disconnectedCallback(): void {
    this.labelObserver.disconnect();
    this.sizeObserver.disconnect();
    this.stop();
    super.disconnectedCallback();
  }

  private get editable(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.editable') ?? null;
  }

  private get toolbar(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('nph-toolbar') ?? null;
  }

  private get linkPopover(): NphPopover | null {
    return this.renderRoot?.querySelector<NphPopover>('nph-popover') ?? null;
  }

  private text(key: keyof NphRichTextEditorTexts): string {
    const own = this.texts?.[key];
    return own === undefined || own.trim() === '' ? NPH_RICH_TEXT_EDITOR_DEFAULT_TEXTS[key] : own;
  }

  private get inactive(): boolean {
    return this.disabled || this.disabledByFieldset;
  }

  private get disabledByFieldset(): boolean {
    let ancestor = this.parentElement;
    while (ancestor !== null) {
      if (ancestor.localName === 'fieldset' && ancestor.hasAttribute('disabled')) {
        const firstLegend = [...ancestor.children].find((child) => child.localName === 'legend');
        if (firstLegend === undefined || !firstLegend.contains(this)) {
          return true;
        }
      }
      ancestor = ancestor.parentElement;
    }
    return false;
  }

  private get editing(): boolean {
    return !this.inactive && !this.readOnly;
  }

  /* --- Lexical -------------------------------------------------------------------- */

  /** Starts the editor on the `contenteditable` of this shadow root. Called once the DOM exists. */
  private start(): void {
    const root = this.editable;
    if (root === null || this.editor !== undefined) {
      return;
    }
    const editor = createEditor({
      namespace: TAG,
      nodes: [HeadingNode, QuoteNode, ListNode, ListItemNode, LinkNode],
      theme: {
        paragraph: 'p',
        quote: 'quote',
        heading: { h1: 'h1', h2: 'h2', h3: 'h3' },
        list: { ul: 'ul', ol: 'ol', listitem: 'li', nested: { listitem: 'nested' } },
        link: 'link',
        text: { bold: 'bold', italic: 'italic', underline: 'underline', strikethrough: 'strikethrough', underlineStrikethrough: 'underline-strikethrough' },
      },
      editable: this.editing,
      onError: (error) => {
        throw error;
      },
    });
    editor.setRootElement(root);
    this.editor = editor;
    this.unregister = mergeRegister(
      registerRichText(editor),
      registerList(editor),
      registerHistory(editor, createEmptyHistoryState(), 300),
      /* A style that came with a paste (color, font) is dropped: the value only knows the allowed marks. */
      editor.registerNodeTransform(TextNode, (node) => {
        if (node.getStyle() !== '') {
          node.setStyle('');
        }
      }),
      /* A link opens in a new tab with `noopener noreferrer`, whether it came by value, paste or the surface. */
      editor.registerNodeTransform(LinkNode, (node) => {
        if (node.getTarget() !== LINK_ATTRIBUTES.target) node.setTarget(LINK_ATTRIBUTES.target);
        if (node.getRel() !== LINK_ATTRIBUTES.rel) node.setRel(LINK_ATTRIBUTES.rel);
      }),
      editor.registerCommand(
        CAN_UNDO_COMMAND,
        (value) => {
          this.canUndo = value;
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
      editor.registerCommand(
        CAN_REDO_COMMAND,
        (value) => {
          this.canRedo = value;
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
      editor.registerUpdateListener(({ dirtyElements, dirtyLeaves, tags }) => {
        this.readSelection();
        if (dirtyElements.size === 0 && dirtyLeaves.size === 0) {
          return;
        }
        const text = editor.getEditorState().read($serializeRoot);
        const changed = text !== this.current;
        this.current = text;
        this.syncFormState();
        this.requestUpdate();
        if (changed && !tags.has(SILENT_TAG)) {
          this.dirty = true;
          this.changedSinceFocus = true;
          this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        }
      }),
    );
    this.applyValue(this.current);
  }

  private stop(): void {
    this.unregister?.();
    this.unregister = undefined;
    this.editor?.setRootElement(null);
    this.editor = undefined;
  }

  /** Puts a value in the editor, cleaned. It fires nothing and keeps no history. */
  private applyValue(html: string): void {
    const clean = sanitizeHtml(html);
    const editor = this.editor;
    if (editor === undefined) {
      this.current = clean;
      return;
    }
    editor.update(
      () => {
        const root = $getRoot();
        root.clear();
        const dom = new DOMParser().parseFromString(`<body>${clean}</body>`, 'text/html');
        const imported = $generateNodesFromDOM(editor, dom);
        let paragraph: ReturnType<typeof $createParagraphNode> | null = null;
        for (const node of imported) {
          if (isBlock(node)) {
            paragraph = null;
            root.append(node);
          } else {
            paragraph ??= $createParagraphNode();
            if (paragraph.getParent() === null) root.append(paragraph);
            paragraph.append(node);
          }
        }
        if (root.getFirstChild() === null) {
          root.append($createParagraphNode());
        }
      },
      { discrete: true, tag: [SILENT_TAG, 'history-merge'] },
    );
    this.current = editor.getEditorState().read($serializeRoot);
    editor.dispatchCommand(CLEAR_HISTORY_COMMAND, undefined);
    this.syncFormState();
    this.requestUpdate();
  }

  private plain(html: string): string {
    return new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').body.textContent ?? '';
  }

  /** What the toolbar shows about the selection; with no selection the last one stays. */
  private readSelection(): void {
    const editor = this.editor;
    if (editor === undefined) {
      return;
    }
    const next = editor.getEditorState().read((): SelectionState | null => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) {
        return null;
      }
      const anchor = selection.anchor.getNode();
      const top = anchor.getTopLevelElement();
      let block: BlockType = 'paragraph';
      if ($isHeadingNode(top)) {
        block = top.getTag() === 'h1' ? 'h1' : top.getTag() === 'h2' ? 'h2' : 'h3';
      } else if ($isQuoteNode(top)) {
        block = 'quote';
      } else if ($isListNode(top)) {
        block = top.getListType() === 'number' ? 'ol' : 'ul';
      }
      const link = $findMatchingParent(anchor, $isLinkNode);
      return {
        bold: selection.hasFormat('bold'),
        italic: selection.hasFormat('italic'),
        underline: selection.hasFormat('underline'),
        strikethrough: selection.hasFormat('strikethrough'),
        block,
        link: link === null ? null : link.getURL(),
      };
    });
    if (next !== null && JSON.stringify(next) !== JSON.stringify(this.selectionState)) {
      this.selectionState = next;
    }
  }

  /* --- Commands -------------------------------------------------------------------- */

  /**
   * Runs a command on the editor. When the focus is not in the text (a menu is open, the keyboard is on the
   * toolbar), the update carries `skip-dom-selection`: Lexical would otherwise move the focus to the text, which
   * closes a menu that keeps itself open on a multiple choice.
   */
  private run(work: () => void): void {
    const editor = this.editor;
    if (editor === undefined) return;
    if (this.shadowRoot?.activeElement === this.editable) {
      work();
    } else {
      editor.update(work, { tag: 'skip-dom-selection' });
    }
  }

  private format(kind: TextFormatType): void {
    this.run(() => this.editor?.dispatchCommand(FORMAT_TEXT_COMMAND, kind));
  }

  private setBlock(block: 'paragraph' | 'h1' | 'h2' | 'h3'): void {
    const editor = this.editor;
    if (editor === undefined) return;
    this.run(() => {
      if (this.selectionState.block === 'ul' || this.selectionState.block === 'ol') {
        editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
      }
      editor.update(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          $setBlocksType(selection, () => (block === 'paragraph' ? $createParagraphNode() : $createHeadingNode(block)));
        }
      });
    });
  }

  private toggleList(kind: 'ul' | 'ol'): void {
    const editor = this.editor;
    if (editor === undefined) return;
    this.run(() => {
      if (this.selectionState.block === kind) {
        editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
      } else {
        editor.dispatchCommand(kind === 'ul' ? INSERT_UNORDERED_LIST_COMMAND : INSERT_ORDERED_LIST_COMMAND, undefined);
      }
    });
  }

  private toggleQuote(): void {
    const editor = this.editor;
    if (editor === undefined) return;
    const unquote = this.selectionState.block === 'quote';
    this.run(() => {
      if (this.selectionState.block === 'ul' || this.selectionState.block === 'ol') {
        editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
      }
      editor.update(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          $setBlocksType(selection, () => (unquote ? $createParagraphNode() : $createQuoteNode()));
        }
      });
    });
  }

  /** Takes away the marks, the link and the block style of the selection. */
  private clearFormatting(): void {
    const editor = this.editor;
    if (editor === undefined) return;
    this.run(() => {
      if (this.selectionState.block === 'ul' || this.selectionState.block === 'ol') {
        editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
      }
      editor.update(() => {
        const selection = $getSelection();
        if (!$isRangeSelection(selection)) return;
        for (const node of selection.getNodes()) {
          if ($isTextNode(node)) {
            node.setFormat(0);
            node.setStyle('');
          }
        }
        selection.format = 0;
        $toggleLink(null);
        $setBlocksType(selection, () => $createParagraphNode());
      });
    });
  }

  private undo(): void {
    this.editor?.dispatchCommand(UNDO_COMMAND, undefined);
  }

  private redo(): void {
    this.editor?.dispatchCommand(REDO_COMMAND, undefined);
  }

  /* --- The link ---------------------------------------------------------------------- */

  /** Remembers the selection and the address of the link under it, before the focus moves to the surface. */
  private prepareLink(): void {
    const editor = this.editor;
    this.savedSelection = editor?.getEditorState().read(() => $getSelection()?.clone() ?? null) ?? null;
    this.linkDraft = this.selectionState.link ?? '';
    this.linkHasAddress = this.selectionState.link !== null;
    this.linkError = '';
    this.fillLinkInput();
  }

  private fillLinkInput(): void {
    const input = this.renderRoot.querySelector<NphInput>('nph-popover nph-input');
    if (input !== null) {
      input.value = this.linkDraft;
    }
  }

  /** Ctrl or Cmd + K: opens the link surface, as the link button does, and gives the focus back to the text. */
  private openLinkFromKeyboard(event: KeyboardEvent): void {
    /* preventDefault, not stopPropagation: `nph-command` still hears the key and ignores it, as it is already handled. */
    event.preventDefault();
    if (!this.editing) return;
    const fromText = event.composedPath().includes(this.editable as EventTarget);
    this.linkFromKeyboard = fromText;
    this.prepareLink();
    const popover = this.linkPopover;
    if (popover !== null) {
      popover.open = true;
    }
  }

  private applyLink(): void {
    const editor = this.editor;
    const input = this.renderRoot.querySelector<NphInput>('nph-popover nph-input');
    const address = normalizeLinkAddress(input?.value ?? '');
    if (editor === undefined || address === null) {
      this.linkError = this.text('linkInvalid');
      return;
    }
    this.linkError = '';
    if (this.savedSelection !== null) {
      const saved = this.savedSelection;
      editor.update(() => $setSelection(saved.clone()), { discrete: true });
    }
    editor.update(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) return;
      const existing = $findMatchingParent(selection.anchor.getNode(), $isLinkNode);
      if (existing !== null) {
        existing.setURL(address);
        existing.setTarget(LINK_ATTRIBUTES.target);
        existing.setRel(LINK_ATTRIBUTES.rel);
      } else if (selection.isCollapsed()) {
        const link = $createLinkNode(address, LINK_ATTRIBUTES);
        link.append($createTextNode(address));
        selection.insertNodes([link]);
      } else {
        $toggleLink(address, LINK_ATTRIBUTES);
      }
    });
    this.closeLink();
  }

  private removeLink(): void {
    const editor = this.editor;
    if (editor === undefined) return;
    if (this.savedSelection !== null) {
      const saved = this.savedSelection;
      editor.update(() => $setSelection(saved.clone()), { discrete: true });
    }
    editor.update(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) return;
      const existing = $findMatchingParent(selection.anchor.getNode(), $isLinkNode);
      if (existing !== null && selection.isCollapsed()) {
        const children = existing.getChildren();
        for (const child of children) existing.insertBefore(child);
        existing.remove();
      } else {
        $toggleLink(null);
      }
    });
    this.closeLink();
  }

  /** Closes the surface and puts the focus where the rule says: the text, when the shortcut opened it. */
  private closeLink(): void {
    const popover = this.linkPopover;
    if (popover !== null) popover.open = false;
    this.afterLinkClosed();
  }

  private afterLinkClosed(): void {
    if (this.linkFromKeyboard) {
      this.linkFromKeyboard = false;
      /* The popover gives the focus back to its trigger on close; the rule here is the text, at the selection. */
      void this.updateComplete.then(() => requestAnimationFrame(() => this.focusEditorAtSelection()));
    }
  }

  private focusEditorAtSelection(): void {
    const editor = this.editor;
    if (editor === undefined) return;
    const saved = this.savedSelection;
    if (saved !== null) {
      editor.update(() => $setSelection(saved.clone()), { discrete: true });
    }
    editor.focus(undefined, { defaultSelection: 'rootEnd' });
  }

  private onPopoverClose = (): void => {
    this.afterLinkClosed();
  };

  /* --- Toolbar layout ------------------------------------------------------------------ */

  /**
   * Wide when the box has room for every group, narrow otherwise; two states only. The width the wide toolbar
   * needs is measured while it is drawn, and remembered while the narrow one is.
   */
  private measure(): void {
    const toolbar = this.toolbar;
    if (toolbar === null || !this.editing) {
      return;
    }
    const available = this.getBoundingClientRect().width;
    if (!this.narrow) {
      const needed = toolbar.scrollWidth;
      this.wideWidth = needed;
      if (needed > Math.ceil(toolbar.clientWidth)) {
        this.narrow = true;
      }
    } else if (this.wideWidth > 0 && available >= this.wideWidth) {
      this.narrow = false;
    }
  }

  /* --- Form value, validity and accessible name ----------------------------------------- */

  private syncFormState(): void {
    const area = this.editable;
    this.internals.setFormValue(this.current === '' ? null : this.current, this.current);
    if (this.required && this.current === '' && area !== null) {
      this.internals.setValidity({ valueMissing: true }, this.text('valueMissing'), area);
    } else {
      this.internals.setValidity({});
    }
    this.syncName();
  }

  private syncName(): void {
    const area = this.editable;
    if (area === null) {
      return;
    }
    const labels = [...this.internals.labels] as Element[];
    const text = (this.label ?? '').trim();
    if (labels.length > 0) {
      area.ariaLabelledByElements = labels;
      area.removeAttribute('aria-label');
    } else {
      area.ariaLabelledByElements = null;
      if (text === '') {
        area.removeAttribute('aria-label');
      } else {
        area.setAttribute('aria-label', text);
      }
    }
    const named = labels.length > 0 || text !== '';
    if (named) {
      this.warnedNoName = false;
    } else if (this.settled && !this.warnedNoName) {
      this.warnedNoName = true;
      devWarn('the field has no accessible name: associate a label (nph-label for, or nph-field) or set label. The placeholder is not a name.');
    }
  }

  /* --- Footer actions ---------------------------------------------------------------------- */

  private get actions(): Element[] {
    return [...this.children].filter((child) => child.getAttribute('slot') === 'actions');
  }

  private get counterText(): string {
    return (this.counter ?? '').trim();
  }

  private get footerContent(): boolean {
    return this.counterText !== '' || this.hasActions;
  }

  private onActionsChange(): void {
    this.requestUpdate();
  }

  private syncActions(): void {
    const inactive = this.inactive;
    const next = new Set(this.actions);
    for (const element of this.managedActions) {
      if (!next.has(element)) {
        this.release(element);
      }
    }
    for (const element of next) {
      owners.set(element, this);
      if (element.localName.includes('-') && customElements.get(element.localName) !== undefined) {
        customElements.upgrade(element);
      }
      if (!('disabled' in element)) {
        this.await(element);
        continue;
      }
      const target = element as unknown as { disabled: unknown };
      if (inactive) {
        if (target.disabled !== true) {
          target.disabled = true;
          forcedDisabled.add(element);
        }
      } else if (forcedDisabled.has(element)) {
        target.disabled = false;
        forcedDisabled.delete(element);
      }
    }
    this.managedActions = next;
  }

  private await(element: Element): void {
    const name = element.localName;
    if (!name.includes('-') || customElements.get(name) !== undefined || this.awaited.has(name)) {
      return;
    }
    this.awaited.add(name);
    void customElements.whenDefined(name).then(() => {
      customElements.upgrade(this);
      this.requestUpdate();
    });
  }

  private release(element: Element): void {
    if (owners.get(element) !== this) {
      return;
    }
    owners.delete(element);
    if (forcedDisabled.has(element)) {
      (element as unknown as { disabled: boolean }).disabled = false;
      forcedDisabled.delete(element);
    }
  }

  /* --- Events ---------------------------------------------------------------------------------- */

  private onKeydown(event: KeyboardEvent): void {
    const mod = isApple() ? event.metaKey : event.ctrlKey;
    if (mod && !event.altKey && event.key.toLowerCase() === 'k') {
      this.openLinkFromKeyboard(event);
      return;
    }
    if (event.altKey && event.key === 'F10' && event.composedPath().includes(this.editable as EventTarget)) {
      event.preventDefault();
      const target = [...(this.toolbar?.children ?? [])].find(
        (child) => child.getAttribute('tabindex') !== '-1' && 'focus' in child && !(child as { disabled?: boolean }).disabled && child.localName !== 'nph-separator',
      ) as HTMLElement | undefined;
      target?.focus();
    }
  }

  /** The toolbar does not take the focus on a press, so the text keeps its selection; the keyboard is not touched. */
  private onToolbarMousedown(event: MouseEvent): void {
    if (this.shadowRoot?.activeElement === this.editable) {
      event.preventDefault();
    }
  }

  private onFocusout(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next !== null && this.renderRoot.contains(next)) {
      return;
    }
    if (this.changedSinceFocus && event.target === this.editable) {
      this.changedSinceFocus = false;
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  private onMenuSelect(event: CustomEvent<NphDropdownMenuItemSelectDetail>): void {
    event.stopPropagation();
    switch (event.detail.value) {
      case 'paragraph':
      case 'h1':
      case 'h2':
      case 'h3':
        this.setBlock(event.detail.value);
        break;
      case 'bold':
      case 'italic':
      case 'underline':
      case 'strikethrough':
        this.format(event.detail.value);
        break;
      case 'ul':
      case 'ol':
        this.toggleList(event.detail.value);
        break;
      case 'quote':
        this.toggleQuote();
        break;
      case 'clear':
        this.clearFormatting();
        break;
    }
  }

  /* --- Lifecycle of the render ------------------------------------------------------------------- */

  protected override willUpdate(_changed: PropertyValues): void {
    this.hasActions = this.actions.length > 0;
    if (this.readOnly && this.footerContent) {
      if (!this.warnedReadOnlyFooter) {
        this.warnedReadOnlyFooter = true;
        devWarn('the footer does not apply to readonly: there is nothing to send. The counter and the actions were not drawn.');
      }
    } else {
      this.warnedReadOnlyFooter = false;
    }
  }

  protected override firstUpdated(): void {
    this.start();
    requestAnimationFrame(() => {
      this.settled = true;
      this.syncName();
      this.measure();
    });
  }

  protected override updated(changed: PropertyValues): void {
    const editor = this.editor;
    if (editor !== undefined && editor.isEditable() !== this.editing) {
      editor.setEditable(this.editing);
    }
    /* A toggle that flipped itself on a press shows what the editor says. */
    for (const [id, value] of Object.entries({
      bold: this.selectionState.bold,
      italic: this.selectionState.italic,
      underline: this.selectionState.underline,
      strikethrough: this.selectionState.strikethrough,
      ul: this.selectionState.block === 'ul',
      ol: this.selectionState.block === 'ol',
      quote: this.selectionState.block === 'quote',
    })) {
      const toggle = this.renderRoot.querySelector<HTMLElement & { pressed: boolean }>(`nph-togglebutton#${id}`);
      if (toggle !== null && toggle.pressed !== value) {
        toggle.pressed = value;
      }
    }
    this.syncFormState();
    this.syncActions();
    if (changed.has('narrow') || changed.has('selectionState') || changed.has('texts')) {
      requestAnimationFrame(() => this.measure());
    }
  }

  /* --- Drawing ---------------------------------------------------------------------------------------- */

  /** An action of the toolbar: an icon-only secondary ghost compact square `nph-button`. */
  private action(id: string, icon: string, name: string, keys: string | undefined, onPress: () => void, disabled = false): TemplateResult {
    return html`<nph-button
      id=${id}
      severity="secondary"
      emphasis="ghost"
      size="compact"
      shape="square"
      icon-start=${icon}
      label=${named(name, keys)}
      ?disabled=${disabled || !this.editing}
      @click=${onPress}
    ></nph-button>`;
  }

  /** A formatting toggle: the square icon-only `nph-togglebutton`, with its tooltip next to it. */
  private toggle(id: string, icon: string, name: string, keys: string | undefined, pressed: boolean, onPress: () => void): TemplateResult {
    return html`<nph-togglebutton
        id=${id}
        size="compact"
        shape="square"
        icon-start=${icon}
        label=${name}
        .pressed=${live(pressed)}
        ?disabled=${!this.editing}
        @nph-change=${() => {
          onPress();
          this.requestUpdate();
        }}
      ></nph-togglebutton
      ><nph-tooltip for=${id} text=${named(name, keys)}></nph-tooltip>`;
  }

  private divider(): TemplateResult {
    return html`<nph-separator orientation="vertical"></nph-separator>`;
  }

  private blockText(): string {
    const block = this.selectionState.block;
    return this.text(block === 'h1' || block === 'h2' || block === 'h3' ? BLOCK_TEXT_KEYS[block] : BLOCK_TEXT_KEYS.paragraph);
  }

  private blockItems(): NphDropdownMenuEntry[] {
    const block = this.selectionState.block;
    return (['paragraph', 'h1', 'h2', 'h3'] as const).map((value) => ({
      value,
      text: this.text(BLOCK_TEXT_KEYS[value]),
      selection: 'single' as const,
      checked: block === value,
    }));
  }

  private moreItems(): NphDropdownMenuEntry[] {
    const state = this.selectionState;
    return [
      { type: 'label', text: this.text('groupBlockStyle') },
      ...this.blockItems(),
      { type: 'separator' },
      { type: 'label', text: this.text('groupFormatting') },
      { value: 'bold', text: this.text('bold'), selection: 'multiple', checked: state.bold },
      { value: 'italic', text: this.text('italic'), selection: 'multiple', checked: state.italic },
      { value: 'underline', text: this.text('underline'), selection: 'multiple', checked: state.underline },
      { value: 'strikethrough', text: this.text('strikethrough'), selection: 'multiple', checked: state.strikethrough },
      { type: 'separator' },
      { type: 'label', text: this.text('groupListsAndQuote') },
      { value: 'ul', text: this.text('bulletedList') },
      { value: 'ol', text: this.text('numberedList') },
      { value: 'quote', text: this.text('quote') },
      { type: 'separator' },
      { value: 'clear', text: this.text('clearFormatting') },
    ];
  }

  /** The items of the toolbar, each with a key, so the elements outlive the change from wide to narrow. */
  private toolbarItems(): Array<{ key: string; template: TemplateResult }> {
    const state = this.selectionState;
    const history = [
      { key: 'undo', template: this.action('undo', 'rotate-left', this.text('undo'), shortcut('Z'), () => this.undo(), !this.canUndo) },
      { key: 'redo', template: this.action('redo', 'rotate-right', this.text('redo'), shortcut('Z', true), () => this.redo(), !this.canRedo) },
    ];
    const link = { key: 'link', template: this.action('link', 'link', this.text('link'), shortcut('K'), () => this.prepareLink()) };
    const divider = (key: string) => ({ key, template: this.divider() });
    if (this.narrow) {
      return [
        ...history,
        divider('divider-history'),
        link,
        divider('divider-link'),
        {
          key: 'more',
          template: html`<nph-button
            id="more"
            severity="secondary"
            emphasis="ghost"
            size="compact"
            shape="square"
            icon-start="ellipsis"
            label=${this.text('more')}
            ?disabled=${!this.editing}
          ></nph-button>`,
        },
      ];
    }
    return [
      ...history,
      divider('divider-history'),
      {
        key: 'block',
        template: html`<nph-button
          id="block"
          severity="secondary"
          emphasis="ghost"
          size="compact"
          text=${this.blockText()}
          icon-end="chevron-down"
          ?disabled=${!this.editing}
        ></nph-button>`,
      },
      divider('divider-block'),
      { key: 'bold', template: this.toggle('bold', 'bold', this.text('bold'), shortcut('B'), state.bold, () => this.format('bold')) },
      { key: 'italic', template: this.toggle('italic', 'italic', this.text('italic'), shortcut('I'), state.italic, () => this.format('italic')) },
      { key: 'underline', template: this.toggle('underline', 'underline', this.text('underline'), shortcut('U'), state.underline, () => this.format('underline')) },
      { key: 'strikethrough', template: this.toggle('strikethrough', 'strikethrough', this.text('strikethrough'), undefined, state.strikethrough, () => this.format('strikethrough')) },
      divider('divider-format'),
      { key: 'ul', template: this.toggle('ul', 'list-ul', this.text('bulletedList'), undefined, state.block === 'ul', () => this.toggleList('ul')) },
      { key: 'ol', template: this.toggle('ol', 'list-ol', this.text('numberedList'), undefined, state.block === 'ol', () => this.toggleList('ol')) },
      divider('divider-lists'),
      { key: 'quote', template: this.toggle('quote', 'block-quote', this.text('quote'), undefined, state.block === 'quote', () => this.toggleQuote()) },
      divider('divider-quote'),
      link,
      divider('divider-link'),
      { key: 'clear', template: this.action('clear', 'text-slash', this.text('clearFormatting'), undefined, () => this.clearFormatting()) },
    ];
  }

  protected override render(): TemplateResult {
    const inactive = this.inactive;
    const readOnly = this.readOnly && !inactive;
    const description = (this.description ?? '').trim();
    const placeholder = this.placeholder ?? '';
    const footer = this.footerContent && !this.readOnly;
    const empty = this.current === '';
    const editing = this.editing;

    return html`<div class="box" @keydown=${this.onKeydown} @focusout=${this.onFocusout}>
      ${readOnly
        ? nothing
        : html`<nph-toolbar
              class="toolbar"
              type="tools"
              size="compact"
              label=${this.text('toolbar')}
              aria-controls="editable"
              @mousedown=${this.onToolbarMousedown}
            >
              ${repeat(this.toolbarItems(), (item) => item.key, (item) => item.template)}
            </nph-toolbar>
            <nph-separator class="divider"></nph-separator>`}
      <div class="body">
        <div class="scroll">
          ${empty && placeholder !== '' ? html`<div class="placeholder" aria-hidden="true">${placeholder}</div>` : nothing}
          <div
            class="editable"
            id="editable"
            role="textbox"
            aria-multiline="true"
            aria-placeholder=${placeholder === '' ? nothing : placeholder}
            aria-invalid=${this.invalid && !inactive && !readOnly ? 'true' : nothing}
            aria-required=${this.required ? 'true' : nothing}
            aria-readonly=${readOnly ? 'true' : nothing}
            aria-disabled=${inactive ? 'true' : nothing}
            aria-describedby=${description === '' ? nothing : 'description'}
            contenteditable=${editing ? 'true' : 'false'}
            tabindex=${inactive ? nothing : '0'}
          ></div>
        </div>
        <div class="footer" ?hidden=${!footer} aria-disabled=${inactive ? 'true' : nothing}>
          ${this.counterText === '' ? nothing : html`<span class="counter">${this.counterText}</span>`}
          <div class="actions"><slot name="actions" @slotchange=${this.onActionsChange}></slot></div>
        </div>
      </div>
      ${description === '' ? nothing : html`<span class="description" id="description">${description}</span>`}
      ${editing && !this.narrow
        ? html`<nph-dropdown-menu
            for="block"
            .items=${this.blockItems()}
            @nph-item-select=${this.onMenuSelect}
          ></nph-dropdown-menu>`
        : nothing}
      ${editing && this.narrow
        ? html`<nph-dropdown-menu
            for="more"
            align="end"
            .items=${this.moreItems()}
            @nph-item-select=${this.onMenuSelect}
          ></nph-dropdown-menu>`
        : nothing}
      ${editing
        ? html`<nph-popover
            for="link"
            heading=${this.text('linkTitle')}
            side="bottom"
            align="center"
            size="md"
            @nph-close=${this.onPopoverClose}
          >
            <nph-field label=${this.text('linkAddress')} error=${this.linkError}>
              <nph-input
                type="text"
                @keydown=${(event: KeyboardEvent) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    this.applyLink();
                  }
                }}
              ></nph-input>
            </nph-field>
            <div slot="footer" class="link-actions">
              ${this.linkHasAddress
                ? html`<nph-button severity="secondary" emphasis="ghost" size="compact" text=${this.text('removeLink')} @click=${() => this.removeLink()}></nph-button>`
                : nothing}
              <nph-button severity="primary" size="compact" text=${this.text('apply')} @click=${() => this.applyLink()}></nph-button>
            </div>
          </nph-popover>`
        : nothing}
    </div>`;
  }
}

/** A node that can sit at the root of the editor. */
function isBlock(node: LexicalNode): boolean {
  return $isElementNode(node) && !node.isInline();
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphRichTextEditor);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-rich-text-editor': NphRichTextEditor;
  }
}
