/**
 * Demonstration frame of the `nph-document-upload` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The
 * scenery here — the framed figure, the width of the frame and the section around the block — is NOT a
 * precedent for component CSS and NOT shipped with the block. The block is the content of the slot of
 * `nph-form-section` (DP-DU8): the section gives the card and the title `Documento`, so the stories wrap the block in
 * the block that exists. The page owns the list, the texts and the values: the functions here are a page, each
 * Nephos piece by its own spec, and the zone handlers answer the three events the zone fires, as the page must.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible text
 * comes from the language dictionary of the page that calls it.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import '../../components/nph-field/nph-field';
import '../../components/nph-file-upload/nph-file-upload';
import '../../components/nph-input/nph-input';
import '../../components/nph-option/nph-option';
import '../../components/nph-select/nph-select';
import '../nph-form-section/nph-form-section';
import './nph-document-upload';
import type { NphFileUpload, NphFileUploadAddDetail, NphFileUploadEntry } from '../../components/nph-file-upload/nph-file-upload';

export type Scheme = 'light' | 'dark';

/**
 * Where the block is: `wide` is the width of the app, so the block is at least 668 px wide; `reading` is the 560 px
 * of the reading width, where the block is narrower than 668 px; `narrow` is the 320 px of the smallest measured width.
 */
export type DocumentWidth = 'wide' | 'reading' | 'narrow';

/** The texts of the examples, from the `documentUploadValidation` dictionary. */
export interface DocumentTexts {
  heading: string;
  fileLabel: string;
  prompt: string;
  buttonText: string;
  buttonTextEmpty: string;
  draggingText: string;
  rule: string;
  limitText: string;
  limitRule: string;
  uploadingText: string;
  sentText: string;
  doneText: string;
  retryText: string;
  removeLabel: string;
  cancelLabel: string;
  addedText: string;
  sentAnnouncement: string;
  errorAnnouncement: string;
  removedAnnouncement: string;
  typeReason: string;
  countReason: string;
  sizeReason: string;
  networkReason: string;
  fileContract: string;
  fileMinutes: string;
  fileAmendment: string;
  fileLong: string;
  nameLabel: string;
  namePlaceholder: string;
  nameValue: string;
  nameError: string;
  typeLabel: string;
  typePlaceholder: string;
  typeError: string;
  types: readonly { value: string; label: string }[];
}

export interface DocumentOptions {
  files?: NphFileUploadEntry[];
  /** The reason of the error of the zone, already localized. */
  zoneError?: string;
  /** The limit of files; the zone goes to the limit state when the list reaches it. */
  maxFiles?: number;
  /** The whole block is off: the page turns `disabled` on each field. */
  disabled?: boolean;
  /** The fields `Nome` and `Tipo` come filled in. */
  filled?: boolean;
  /** The sentence under `Nome` or `Tipo`, from the page. */
  nameError?: boolean;
  typeError?: boolean;
  size?: 'default' | 'large';
}

const MAX_SIZE = 25_000_000;

/** The page answers the three events of the zone: the zone changes no list by itself. */
function answerAdd(texts: DocumentTexts, event: Event): void {
  const zone = event.currentTarget as NphFileUpload;
  const { files, rejected } = (event as CustomEvent<NphFileUploadAddDetail>).detail;
  const next = [...zone.files];
  zone.error = '';
  files.forEach((file, index) => next.push({ id: `${file.name}-${next.length + index}`, name: file.name, size: file.size, status: 'sent', file }));
  for (const item of rejected) {
    if (item.reason === 'size') {
      next.push({ id: `${item.file.name}-big`, name: item.file.name, size: item.file.size, status: 'error', reason: texts.sizeReason });
    } else {
      zone.error = item.reason === 'type' ? texts.typeReason : texts.countReason;
    }
  }
  zone.files = next;
}

function answerRemove(event: Event): void {
  const zone = event.currentTarget as NphFileUpload;
  const { id } = (event as CustomEvent<{ id: string }>).detail;
  zone.files = zone.files.filter((entry) => entry.id !== id);
  zone.error = '';
}

function answerRetry(event: Event): void {
  const zone = event.currentTarget as NphFileUpload;
  const { id } = (event as CustomEvent<{ id: string }>).detail;
  zone.files = zone.files.map((entry) => {
    if (entry.id !== id) return entry;
    const { reason: _reason, ...rest } = entry;
    return { ...rest, status: 'sent' as const };
  });
}

/** The file field: the zone in the compact format inside `nph-field`, with every text the page owes it. */
export function fileField(texts: DocumentTexts, options: DocumentOptions = {}): TemplateResult {
  const { files = [], zoneError = '', maxFiles = 5, disabled = false, size = 'default' } = options;
  return html`<nph-field slot="file" label=${texts.fileLabel} ?disabled=${disabled}>
    <nph-file-upload
      format="compact"
      size=${size}
      .files=${files}
      .error=${zoneError}
      .maxFiles=${maxFiles}
      .maxSize=${MAX_SIZE}
      accept=".pdf,.doc,.docx"
      prompt=${texts.prompt}
      button-text=${files.length === 0 ? texts.buttonTextEmpty : texts.buttonText}
      dragging-text=${texts.draggingText}
      rule=${texts.rule}
      limit-text=${texts.limitText}
      limit-rule=${texts.limitRule}
      uploading-text=${texts.uploadingText}
      sent-text=${texts.sentText}
      done-text=${texts.doneText}
      retry-text=${texts.retryText}
      remove-label=${texts.removeLabel}
      cancel-label=${texts.cancelLabel}
      added-text=${texts.addedText}
      sent-announcement=${texts.sentAnnouncement}
      error-announcement=${texts.errorAnnouncement}
      removed-announcement=${texts.removedAnnouncement}
      @nph-file-upload-add=${(event: Event) => answerAdd(texts, event)}
      @nph-file-upload-remove=${answerRemove}
      @nph-file-upload-retry=${answerRetry}
    ></nph-file-upload>
  </nph-field>`;
}

/** `Nome` and `Tipo`: one pair per section, describing the document of the section (DP-DU11). */
export function nameAndType(texts: DocumentTexts, options: DocumentOptions = {}): TemplateResult {
  const { disabled = false, filled = false, nameError = false, typeError = false, size = 'default' } = options;
  return html`<nph-field slot="name" label=${texts.nameLabel} error=${nameError ? texts.nameError : ''} ?disabled=${disabled}>
      <nph-input type="text" size=${size} placeholder=${texts.namePlaceholder} value=${filled ? texts.nameValue : ''}></nph-input>
    </nph-field>
    <nph-field slot="type" label=${texts.typeLabel} error=${typeError ? texts.typeError : ''} ?disabled=${disabled}>
      <nph-select size=${size} placeholder=${texts.typePlaceholder} value=${filled ? (texts.types[0]?.value ?? '') : ''}>
        ${texts.types.map((choice) => html`<nph-option value=${choice.value}>${choice.label}</nph-option>`)}
      </nph-select>
    </nph-field>`;
}

/** The block, inside the Form section with the title of the subject. */
export function documentUpload(texts: DocumentTexts, options: DocumentOptions = {}): TemplateResult {
  return html`<nph-form-section heading=${texts.heading}>
    <nph-document-upload>${fileField(texts, options)} ${nameAndType(texts, options)}</nph-document-upload>
  </nph-form-section>`;
}

/** A sent file: the item the first required example shows, a done file with the name as a link. */
export function doneFiles(texts: DocumentTexts): NphFileUploadEntry[] {
  return [{ id: 'contract', name: texts.fileContract, size: 1_200_000, format: 'PDF', status: 'done', href: '#contract' }];
}

/** Every status of an item, one by one. */
export function statusFiles(texts: DocumentTexts): NphFileUploadEntry[] {
  return [
    { id: 'ready', name: texts.fileAmendment, size: 800_000, status: 'ready' },
    { id: 'uploading', name: texts.fileMinutes, size: 2_400_000, status: 'uploading', progress: 64 },
    { id: 'sent', name: texts.fileMinutes, size: 120_000, status: 'sent' },
    { id: 'error', name: texts.fileAmendment, size: 800_000, status: 'error', reason: texts.networkReason },
    { id: 'done', name: texts.fileContract, size: 1_200_000, status: 'done', href: '#contract' },
  ];
}

/** Five files, the limit of the rule: the zone is in the limit state. */
export function limitFiles(texts: DocumentTexts): NphFileUploadEntry[] {
  return [
    { id: 'a', name: texts.fileContract, size: 1_200_000, status: 'sent' },
    { id: 'b', name: texts.fileAmendment, size: 800_000, status: 'sent' },
    { id: 'c', name: texts.fileMinutes, size: 120_000, status: 'done', href: '#minutes' },
    { id: 'd', name: texts.fileContract, size: 1_200_000, status: 'sent' },
    { id: 'e', name: texts.fileAmendment, size: 800_000, status: 'done', href: '#amendment' },
  ];
}

/** Many items: the list grows downward and scrolls with the page. */
export function manyFiles(texts: DocumentTexts): NphFileUploadEntry[] {
  return Array.from({ length: 5 }, (_unused, index) => ({
    id: `many-${index}`,
    name: `${index + 1} - ${texts.fileContract}`,
    size: 1_200_000,
    status: 'sent' as const,
  }));
}

/** A file name that does not fit is cut on one line, and the whole name stays in the accessible name. */
export function longFiles(texts: DocumentTexts): NphFileUploadEntry[] {
  return [{ id: 'long', name: texts.fileLong, size: 2_400_000, status: 'sent' }];
}

/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens (P67).
 * A story is never duplicated per mode.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, width: DocumentWidth = 'wide'): TemplateResult {
  const inline =
    width === 'narrow' ? 'var(--nph-layout-dialog-min-width)' : width === 'reading' ? 'var(--nph-layout-max-reading)' : 'var(--nph-layout-max-app)';
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); max-inline-size: 100%; box-sizing: border-box;"
  >
    <div style="inline-size: ${inline}; max-inline-size: 100%;">${content}</div>
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

/** The same example in light and in dark mode, one below the other. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult, width: DocumentWidth = 'wide'): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), width)} ${inScheme('dark', captions.dark, content(), width)}
  </div>`;
}
