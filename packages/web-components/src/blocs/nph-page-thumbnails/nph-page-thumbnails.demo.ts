/**
 * Demonstration frame of the `nph-page-thumbnails` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The scenery here
 * (the framed figure, the stand-in for the document viewer and the page pictures) is NOT a precedent for component
 * CSS and NOT shipped with the block. The pieces are the examples of the Documentation (DSA-172, required examples 1
 * to 3), each Nephos piece by its own spec.
 *
 * The page pictures are data URIs of an abstract portrait page: no real document, no binary asset and no network
 * address. `BROKEN_PAGE` is a data URI that is not an image, to draw the photo in error.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible text comes from
 * the language dictionary of the page that calls it.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';
import './nph-page-thumbnails';
import type { NphPageThumbnailsOrientation } from './nph-page-thumbnails';
export type Scheme = 'light' | 'dark';
/** The texts the block takes from the page, already localized. */
export interface ThumbnailTexts {
  heading: string;
  label: string;
  itemLabel: string;
}
/** An abstract portrait page as a data URI: the sheet and a few lines of text. */
function pagePicture(page: number): string {
  const lines = Array.from({ length: 6 }, (_unused, line) => `<rect x="8" y="${14 + line * 8}" width="${line === 5 ? 24 : 44}" height="3" fill="#5b6b7a"/>`).join('');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="80" viewBox="0 0 60 80">` +
    `<rect width="60" height="80" fill="#f4f6f8"/>` +
    `<rect x="8" y="5" width="${12 + (page % 4) * 6}" height="4" fill="#2f4858"/>${lines}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
/** A `src` that does not load: a data URI that says PNG but is not one. */
export const BROKEN_PAGE = 'data:image/png;base64,this-is-not-an-image';
/** The picture of each page of a document of `total` pages, the first for page 1. */
export function pagePictures(total: number): string[] {
  return Array.from({ length: total }, (_unused, index) => pagePicture(index + 1));
}
/**
 * Holds the photo of `page` in its loading state: once the image has been given to the thumbnail, the address leaves
 * the inner `<img>`, as a network that never answers would leave it. The block is untouched.
 */
function holdLoading(page: number): (element: Element | undefined) => void {
  return (element) => {
    const strip = element as (HTMLElement & { updateComplete: Promise<boolean> }) | undefined;
    if (strip === undefined) return;
    const hold = (): void => {
      const image = strip.shadowRoot?.querySelector(`.item[data-page="${page}"] nph-image`);
      const inner = image?.shadowRoot?.querySelector('img');
      if (inner?.getAttribute('src')) inner.removeAttribute('src');
      else if (inner === null || inner === undefined) requestAnimationFrame(hold);
    };
    void strip.updateComplete.then(() => requestAnimationFrame(hold));
  };
}
export interface StripOptions {
  orientation?: NphPageThumbnailsOrientation;
  total: number;
  current?: number;
  images?: readonly string[];
  disabled?: boolean;
  onPageChange?: (page: number) => void;
  /** A page whose photo stays loading, for the loading state. */
  loadingPage?: number;
}
/** The strip, with its texts from the dictionary. */
export function strip(text: ThumbnailTexts, options: StripOptions): TemplateResult {
  const { orientation = 'vertical', total, current = 1, images = pagePictures(Math.min(total, 40)), disabled = false, onPageChange, loadingPage } = options;
  return html`<nph-page-thumbnails
    ${ref(loadingPage === undefined ? undefined : holdLoading(loadingPage))}
    orientation=${orientation}
    total=${total}
    current=${current}
    heading=${text.heading}
    label=${text.label}
    item-label=${text.itemLabel}
    ?disabled=${disabled}
    .images=${images}
    @nph-thumbnail-change=${(event: CustomEvent<{ page: number }>) => onPageChange?.(event.detail.page)}
  ></nph-page-thumbnails>`;
}
/**
 * The strip beside (vertical) or below (horizontal) a stand-in for the document viewer, as the block is used.
 * `viewerText` is the visible text of the stand-in, already localized.
 */
export function withViewer(orientation: NphPageThumbnailsOrientation, viewerText: string, content: TemplateResult, height = '22rem'): TemplateResult {
  const vertical = orientation === 'vertical';
  return html`<div
    style="display: flex; flex-direction: ${vertical ? 'row' : 'column'}; gap: var(--nph-space-stack); block-size: ${vertical ? height : 'auto'}; max-inline-size: 100%;"
  >
    <div
      data-viewer
      style="flex: 1 1 auto; min-inline-size: 0; ${vertical ? '' : `block-size: ${height};`} display: flex; align-items: center; justify-content: center; box-sizing: border-box; padding: var(--nph-space-container-padding); border: var(--nph-border-width) solid var(--nph-color-border-subtle); border-radius: var(--nph-radius-surface); background: var(--nph-color-muted); color: var(--nph-color-muted-foreground);"
    >
      ${viewerText}
    </div>
    ${content}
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
