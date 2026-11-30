/**
 * Demonstration frame shared by the `nph-split-button` Validation stories.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it.
 * The scenery here (the framed figure, the room under the group for the menu) is NOT a
 * precedent for component CSS: the group takes its measures from the `split-button/*` tokens and
 * each part takes the rest from the `nph-button`.
 *
 * The three examples are the required ones of the accepted documentation (`7995:6038`): the
 * form, the header of a list and the deletion. The functions take the visible text as arguments:
 * this file holds none, because every visible text comes from the language dictionary of the page
 * that calls it.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';

import './nph-split-button';
import type { NphSplitButton } from './nph-split-button';
import type { NphDropdownMenuEntry } from '../nph-dropdown-menu/nph-dropdown-menu';

export type Scheme = 'light' | 'dark';

/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens
 * (P67). A story is never duplicated per mode.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult): TemplateResult {
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); inline-size: fit-content; min-inline-size: var(--nph-layout-field-width); max-inline-size: 100%; box-sizing: border-box;"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

export interface SplitOptions {
  text: string;
  menuLabel: string;
  items: readonly NphDropdownMenuEntry[];
  severity?: NphSplitButton['severity'];
  emphasis?: NphSplitButton['emphasis'];
  size?: NphSplitButton['size'];
  iconStart?: string;
  disabled?: boolean;
  mainDisabled?: boolean;
  menuDisabled?: boolean;
  loading?: boolean;
  /** Opens the menu once the group is drawn, to show the open state. */
  open?: boolean;
}

/** Opens the menu of a group that has just been drawn, through its arrow, as a click does. */
function openOnShow(element: Element | undefined): void {
  if (element === undefined) {
    return;
  }
  const split = element as unknown as NphSplitButton;
  void split.updateComplete.then(() => {
    const arrow = split.shadowRoot?.querySelector<HTMLElement>('.arrow');
    arrow?.click();
  });
}

/** A group. The tags and attributes are the contract; the text comes in. */
export function split(options: SplitOptions): TemplateResult {
  const {
    text,
    menuLabel,
    items,
    severity = 'secondary',
    emphasis = 'solid',
    size = 'default',
    iconStart = '',
    disabled = false,
    mainDisabled = false,
    menuDisabled = false,
    loading = false,
    open = false,
  } = options;
  return html`<nph-split-button
    ${ref(open ? openOnShow : undefined)}
    severity=${severity}
    emphasis=${emphasis}
    size=${size}
    text=${text}
    icon-start=${iconStart}
    menu-label=${menuLabel}
    ?disabled=${disabled}
    ?main-disabled=${mainDisabled}
    ?menu-disabled=${menuDisabled}
    ?loading=${loading}
    .items=${items}
  ></nph-split-button>`;
}

export interface SaveText {
  save: string;
  saveMenuLabel: string;
  saveAsDraft: string;
  saveAndClose: string;
  saveAndCreateAnother: string;
}

export function saveItems(d: SaveText): NphDropdownMenuEntry[] {
  return [
    { value: 'draft', text: d.saveAsDraft },
    { value: 'close', text: d.saveAndClose },
    { value: 'another', text: d.saveAndCreateAnother },
  ];
}

/** Form: Save on the main part, its variations in the menu. */
export function form(d: SaveText, open = false): TemplateResult {
  return split({ text: d.save, menuLabel: d.saveMenuLabel, items: saveItems(d), severity: 'primary', open });
}

export interface ExportText {
  export: string;
  exportMenuLabel: string;
  exportAsPdf: string;
  exportAsCsv: string;
}

/** Header of a list: Export on the main part, compact, outline. */
export function listHeader(d: ExportText): TemplateResult {
  return split({
    text: d.export,
    menuLabel: d.exportMenuLabel,
    items: [
      { value: 'pdf', text: d.exportAsPdf },
      { value: 'csv', text: d.exportAsCsv },
    ],
    emphasis: 'outline',
    size: 'compact',
  });
}

export interface DeleteText {
  delete: string;
  deleteMenuLabel: string;
  deletePermanently: string;
  deleteAndEmptyTrash: string;
}

/** Deletion: every action of the menu is destructive, so danger in outline. */
export function deletion(d: DeleteText): TemplateResult {
  return split({
    text: d.delete,
    menuLabel: d.deleteMenuLabel,
    items: [
      { value: 'permanent', text: d.deletePermanently, severity: 'destructive' },
      { value: 'empty', text: d.deleteAndEmptyTrash, severity: 'destructive' },
    ],
    severity: 'danger',
    emphasis: 'outline',
  });
}
