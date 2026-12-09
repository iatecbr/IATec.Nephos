/**
 * Demonstration frame of the `nph-app-grid` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The
 * scenery here (the framed figure and the width of each screen) is NOT a precedent for component
 * CSS: the block takes its measures from tokens and measures its own width, so the frame is the
 * width the page gives it.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible
 * text comes from the language dictionary of the page that calls it.
 */
import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import { IMAGE_A, IMAGE_B } from '../../components/nph-image/nph-image.demo';
import './nph-app-grid';
import type { NphAppGridApp, NphAppGridArea, NphAppGridState } from './nph-app-grid';
export type Scheme = 'light' | 'dark';
/** The screens of the Figma set `tela`: wide, medium and phone. The frame decides the width of the block. */
export type AppGridScreen = 'wide' | 'wider' | 'medium' | 'phone';
/** The width of the block of each screen, as drawn in Figma: 1160, 768 and 343 px; `wider` is the 1280 px of four columns. */
const WIDTH: Record<AppGridScreen, string> = {
  wide: '1160px',
  wider: '1280px',
  medium: '768px',
  phone: '343px',
};
/** The core icon of each of the six areas. */
const AREA_ICONS = ['house', 'star', 'calendar-days', 'gear', 'list', 'user'] as const;
/** How many of the twelve apps each of the six areas takes. */
const AREA_SIZES = [3, 2, 2, 2, 1, 2] as const;
export interface AppGridTexts {
  areas: Array<{ label: string; description: string }>;
  apps: Array<{ label: string; description: string }>;
  countOne: string;
  countMany: string;
  newBadge: string;
  detail: string;
  meta: string;
  listLabel: string;
  loadingLabel: string;
  emptyHeading: string;
  emptyDescription: string;
  noResultsHeading: string;
  noResultsDescription: string;
  clearLabel: string;
  errorText: string;
  retryLabel: string;
  longTitle: string;
  longDescription: string;
}
export type AppGridStart = 'logo' | 'icon';
export type AppGridContent = 'grouped' | 'flat';
export interface AppGridOptions {
  texts: AppGridTexts;
  content?: AppGridContent;
  state?: NphAppGridState;
  /** The start of every card: one kind for the whole grid. */
  start?: AppGridStart;
  /** The first cards show the optional body and footer, as in the drawing. */
  body?: boolean;
  /** The number of cards of the flat grid. */
  flatCount?: number;
  /** The number of areas of the grouped grid. */
  areaCount?: number;
  /** A long title and a long description on the first card. */
  long?: boolean;
  /** The id of the search field of the page, for the focus after `Clear filters`. */
  searchFor?: string;
}
function countOf(t: AppGridTexts, n: number): string {
  return (n === 1 ? t.countOne : t.countMany).replace('{n}', String(n));
}
function appOf(t: AppGridTexts, index: number, options: AppGridOptions, first: boolean): NphAppGridApp {
  const source = t.apps[index % t.apps.length] ?? { label: '', description: '' };
  const { start = 'logo', body = true, long = false } = options;
  return {
    label: long && first ? t.longTitle : source.label,
    href: `#app-${index}`,
    description: long && first ? t.longDescription : source.description,
    ...(start === 'logo' ? { logo: index % 2 === 0 ? IMAGE_A : IMAGE_B } : { icon: 'folder' }),
    ...(index === 1 ? { badge: t.newBadge } : {}),
    ...(body && index < 2 ? { detail: t.detail, meta: t.meta } : {}),
  };
}
export function areasOf(t: AppGridTexts, options: AppGridOptions): NphAppGridArea[] {
  const total = options.areaCount ?? AREA_SIZES.length;
  let cursor = 0;
  return AREA_SIZES.slice(0, total).map((size, index) => {
    const apps = Array.from({ length: size }, (_, offset) => appOf(t, cursor + offset, options, cursor + offset === 0));
    cursor += size;
    const area = t.areas[index] ?? { label: '', description: '' };
    return { label: area.label, description: area.description, count: countOf(t, size), icon: AREA_ICONS[index] ?? 'folder', apps };
  });
}
export function flatAppsOf(t: AppGridTexts, options: AppGridOptions): NphAppGridApp[] {
  return Array.from({ length: options.flatCount ?? 3 }, (_, index) => appOf(t, index, { ...options, body: false }, index === 0));
}
/** One `nph-app-grid`. The frame decides the width; the block measures it. */
export function appGrid(options: AppGridOptions): TemplateResult {
  const { texts, content = 'grouped', state = 'ready', searchFor } = options;
  return html`<nph-app-grid
    state=${state}
    list-label=${texts.listLabel}
    search-for=${searchFor ?? nothing}
    loading-label=${texts.loadingLabel}
    empty-heading=${texts.emptyHeading}
    empty-description=${texts.emptyDescription}
    no-results-heading=${texts.noResultsHeading}
    no-results-description=${texts.noResultsDescription}
    clear-label=${texts.clearLabel}
    error-text=${texts.errorText}
    retry-label=${texts.retryLabel}
    .areas=${content === 'grouped' ? areasOf(texts, options) : []}
    .apps=${content === 'flat' ? flatAppsOf(texts, options) : []}
  ></nph-app-grid>`;
}
/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens (P67).
 * A story is never duplicated per mode.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, screen: AppGridScreen): TemplateResult {
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); inline-size: calc(${WIDTH[screen]} + 2 * var(--nph-space-section)); max-inline-size: 100%; box-sizing: border-box;"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}
/** The same example in light and in dark mode, one below the other. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult, screen: AppGridScreen): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), screen)} ${inScheme('dark', captions.dark, content(), screen)}
  </div>`;
}
export function caption(text: string): TemplateResult | typeof nothing {
  return text === ''
    ? nothing
    : html`<p
        style="margin: 0; font-family: var(--nph-text-body-sm-font-family); font-size: var(--nph-text-body-sm-font-size); line-height: var(--nph-text-body-sm-line-height); color: var(--nph-color-muted-foreground);"
      >
        ${text}
      </p>`;
}
