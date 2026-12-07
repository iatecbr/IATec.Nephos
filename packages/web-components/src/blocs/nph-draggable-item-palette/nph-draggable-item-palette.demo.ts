/**
 * Demonstration frame of the `nph-draggable-item-palette` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The scenery here
 * (the framed figure, the stand-in for the document sheet and the drop target) is NOT a precedent for component CSS and
 * NOT shipped with the block. The pieces are the examples of the Documentation (DSA-173, required examples 1 to 3),
 * each Nephos piece by its own spec.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible text comes from the
 * language dictionary of the page that calls it.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';
import './nph-draggable-item-palette';
import { NPH_FIELD_DRAG_TYPE } from './nph-draggable-item-palette';
import type { NphDraggableItemGroup, NphFieldDragPayload, NphFieldInsertDetail } from './nph-draggable-item-palette';

export type Scheme = 'light' | 'dark';

/** The visible texts of the field types and groups, already localized. */
export interface PaletteTexts {
  heading: string;
  emptyHeading: string;
  notice: string;
  groupSignature: string;
  groupSigner: string;
  groupFill: string;
  signature: string;
  initials: string;
  approve: string;
  name: string;
  email: string;
  signatureDate: string;
  freeText: string;
  date: string;
  number: string;
  cpfCnpj: string;
  checkbox: string;
  optionList: string;
  attachment: string;
}

/** Every field type, in the three groups of the prototype (Documentation, maximum). */
export function allGroups(text: PaletteTexts): NphDraggableItemGroup[] {
  return [
    {
      title: text.groupSignature,
      items: [
        { id: 'signature', label: text.signature, icon: 'pen' },
        { id: 'initials', label: text.initials, icon: 'pen-to-square' },
        { id: 'approve', label: text.approve, icon: 'thumbs-up' },
      ],
    },
    {
      title: text.groupSigner,
      items: [
        { id: 'name', label: text.name, icon: 'user' },
        { id: 'email', label: text.email, icon: 'envelope' },
        { id: 'signature-date', label: text.signatureDate, icon: 'calendar-check' },
      ],
    },
    {
      title: text.groupFill,
      items: [
        { id: 'free-text', label: text.freeText, icon: 'input-text' },
        { id: 'date', label: text.date, icon: 'calendar-days' },
        { id: 'number', label: text.number, icon: 'hashtag' },
        { id: 'cpf-cnpj', label: text.cpfCnpj, icon: 'id-card' },
        { id: 'checkbox', label: text.checkbox, icon: 'square-check' },
        { id: 'option-list', label: text.optionList, icon: 'list' },
        { id: 'attachment', label: text.attachment, icon: 'paperclip' },
      ],
    },
  ];
}

/** The label of a field type, to write the answer of the page after an insertion. */
export function labelOf(text: PaletteTexts, id: string): string {
  return (
    allGroups(text)
      .flatMap((group) => group.items)
      .find((item) => item.id === id)?.label ?? id
  );
}

export interface PaletteOptions {
  person?: string;
  groups?: NphDraggableItemGroup[];
  announcement?: string;
  /** An item shown as the source of a drag in progress, for the story of the states of the item. */
  dragging?: string;
  /** The page's answer to an insertion: the text the block says in its status region, already localized. */
  announce?: (detail: NphFieldInsertDetail) => string;
}

/** The palette, with its texts from the dictionary. */
export function palette(text: PaletteTexts, options: PaletteOptions = {}): TemplateResult {
  const { person = '', groups = allGroups(text), announcement, dragging, announce } = options;
  const hold =
    dragging === undefined
      ? undefined
      : (element: Element | undefined): void => {
          if (element !== undefined) (element as unknown as { draggingId: string }).draggingId = dragging;
        };
  return html`<nph-draggable-item-palette
    ${ref(hold)}
    person=${person}
    heading=${text.heading}
    empty-heading=${text.emptyHeading}
    notice=${text.notice}
    announcement=${announcement ?? ''}
    .groups=${groups}
    @nph-field-insert=${(event: CustomEvent<NphFieldInsertDetail>) => {
      if (announce !== undefined) (event.currentTarget as unknown as { announcement: string }).announcement = announce(event.detail);
    }}
  ></nph-draggable-item-palette>`;
}

/**
 * The palette beside a stand-in for the sheet of the document viewer, as the block is used. The sheet is the drop
 * target of the stand-in only: it reads the payload of the drag and writes where it landed. `sheetText` and `landedText`
 * are already localized; `{type}` and `{person}` in `landedText` are filled in.
 */
export function withSheet(sheetText: string, landedText: string, content: TemplateResult, height = '34rem'): TemplateResult {
  const onDragover = (event: DragEvent): void => {
    if (event.dataTransfer?.types.includes(NPH_FIELD_DRAG_TYPE)) event.preventDefault();
  };
  const onDrop = (event: DragEvent): void => {
    const raw = event.dataTransfer?.getData(NPH_FIELD_DRAG_TYPE);
    if (raw === undefined || raw === '') return;
    event.preventDefault();
    const payload = JSON.parse(raw) as NphFieldDragPayload;
    const sheet = event.currentTarget as HTMLElement;
    sheet.textContent = landedText.replace('{type}', payload.type).replace('{person}', payload.person);
  };
  return html`<div style="display: flex; flex-direction: row; gap: var(--nph-space-stack); block-size: ${height}; max-inline-size: 100%;">
    <div
      data-sheet
      style="flex: 1 1 auto; min-inline-size: 0; display: flex; align-items: center; justify-content: center; text-align: center; box-sizing: border-box; padding: var(--nph-space-container-padding); border: var(--nph-border-width) solid var(--nph-color-border-subtle); border-radius: var(--nph-radius-surface); background: var(--nph-color-muted); color: var(--nph-color-muted-foreground);"
      @dragover=${onDragover}
      @drop=${onDrop}
    >
      ${sheetText}
    </div>
    <div style="flex: none; inline-size: 18rem; max-inline-size: 60%; min-block-size: 0;">${content}</div>
  </div>`;
}

/**
 * The preview that follows the pointer while dragging, drawn still: the type and the name of the person in a secondary
 * solid button, in the theme of the application, with the shadow of a floating layer.
 */
export function previewMock(label: string, person: string, icon: string): TemplateResult {
  return html`<div style="display: inline-block; padding: var(--nph-space-inline);">
    <nph-button severity="secondary" emphasis="solid" icon-start=${icon} style="border-radius: var(--nph-radius-control); box-shadow: var(--nph-elevation-dropdown);"
      >${label} · ${person}</nph-button
    >
  </div>`;
}

/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens (P67).
 * A story is never duplicated per mode.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, width = '36rem'): TemplateResult {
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
