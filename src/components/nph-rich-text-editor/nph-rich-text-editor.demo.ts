/**
 * Demonstration frame shared by the `nph-rich-text-editor` Validation stories.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The scenery
 * here (the framed figure, the room under the box for an open menu) is NOT a precedent for component CSS:
 * the editor takes its measures from the `rich-text-editor/*` tokens.
 *
 * The three examples are the required ones of the accepted documentation (`7926:14926`): the task
 * description still empty, meeting notes in a wide box with the footer, and the description with an error.
 * The functions take the visible text as arguments: this file holds none, because every visible text comes
 * from the language dictionary of the page that calls it.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';

import '../nph-button/nph-button';
import '../nph-field/nph-field';
import './nph-rich-text-editor';
import type { NphRichTextEditor } from './nph-rich-text-editor';
import { escapeText } from './nph-rich-text-editor.value';

export type Scheme = 'light' | 'dark';

/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens (P67). A story
 * is never duplicated per mode.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult): TemplateResult {
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); inline-size: 100%; max-inline-size: calc(var(--nph-layout-input-width) * 3); box-sizing: border-box;"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

export interface FormattedText {
  summary: string;
  paragraph: string;
  itemOne: string;
  itemTwo: string;
  quoteText: string;
  linkText: string;
}

/** The formatted example of the documentation: heading, paragraph with a link inside it, list and quote. */
export function formattedValue(d: FormattedText): string {
  return `<h1>${escapeText(d.summary)}</h1><p>${escapeText(d.paragraph)} <a href="https://example.com/agenda">${escapeText(d.linkText)}</a></p><ul><li>${escapeText(d.itemOne)}</li><li>${escapeText(d.itemTwo)}</li></ul><blockquote>${escapeText(d.quoteText)}</blockquote>`;
}

export interface EditorOptions {
  /** The visible name; it goes to the field that wraps the editor, or to `label` without one. */
  label: string;
  value?: string;
  placeholder?: string;
  counter?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  required?: boolean;
  /** The box width in px: below the wide toolbar it draws the narrow one. */
  width?: number;
  /** The footer actions, as text. */
  actions?: readonly { text: string; primary?: boolean }[];
  help?: string;
  error?: string;
  /** Opens a layer once the box is drawn, to show it: the link surface or the More menu. */
  open?: 'link' | 'more' | 'block';
}

/** Opens a layer of a box that has just been drawn, through the button that opens it, as a click does. */
function openOnShow(which: 'link' | 'more' | 'block') {
  return (element: Element | undefined): void => {
    if (element === undefined) {
      return;
    }
    const editor = element as NphRichTextEditor;
    void editor.updateComplete.then(() => {
      requestAnimationFrame(() => {
        const trigger = editor.shadowRoot?.querySelector<HTMLElement>(`#${which === 'link' ? 'link' : which === 'more' ? 'more' : 'block'}`);
        trigger?.click();
      });
    });
  };
}

/** An editor inside its field, as the documentation draws it. */
export function editor(options: EditorOptions): TemplateResult {
  const { label, value = '', placeholder = '', counter = '', disabled = false, readOnly = false, invalid = false, required = false, width, actions = [], help = '', error = '', open } = options;
  const style = width === undefined ? '' : `inline-size: ${width}px; max-inline-size: 100%;`;
  return html`<nph-field label=${label} help=${help} error=${invalid ? error : ''} ?required=${required} ?disabled=${disabled}>
    <nph-rich-text-editor
      ${ref(open === undefined ? undefined : openOnShow(open))}
      style=${style}
      placeholder=${placeholder}
      counter=${counter}
      ?readonly=${readOnly}
      .value=${value}
    >
      ${actions.map(
        (action) =>
          html`<nph-button slot="actions" size="default" severity=${action.primary === true ? 'primary' : 'secondary'} emphasis=${action.primary === true ? 'solid' : 'ghost'} text=${action.text}></nph-button>`,
      )}
    </nph-rich-text-editor>
  </nph-field>`;
}
