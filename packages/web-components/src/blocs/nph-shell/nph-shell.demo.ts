/**
 * Demonstration frame of the `nph-shell` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The
 * scenery here — the framed figure and the size of each screen — is NOT a precedent for component
 * CSS and is NOT shipped with the block: the block takes its measures from tokens and measures
 * its own width. The Shell fills the height its parent gives it, so each frame gives one.
 *
 * The pieces in the slots are the ones the Shell frames: `nph-sidebar`, `nph-top-bar` and
 * `nph-footer-action-bar`, each by its own spec; the content is the Page header and the Form
 * section of required example 1. Until the User menu block and a notifications block exist, the
 * account menu is a demo `nph-dropdown-menu` in the root of the page, as in the Top bar stories.
 *
 * The mobile drawer is a modal `<dialog>` in the top layer, so a page draws it closed, with the
 * menu button of the narrow top that opens it, and never holds two at once (as the `nph-sidebar`
 * stories do).
 *
 * The functions take the visible text as arguments: this file holds none, because every visible
 * text comes from the language dictionary of the page that calls it.
 */
import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import '../../components/nph-avatar/nph-avatar';
import '../../components/nph-breadcrumb/nph-breadcrumb';
import '../../components/nph-button/nph-button';
import '../../components/nph-field/nph-field';
import '../../components/nph-input/nph-input';
import '../../components/nph-dropdown-menu/nph-dropdown-menu';
import '../../components/nph-option/nph-option';
import '../../components/nph-select/nph-select';
import '../../components/nph-skeleton/nph-skeleton';
import '../nph-footer-action-bar/nph-footer-action-bar';
import '../nph-page-header/nph-page-header';
import '../nph-top-bar/nph-top-bar';
import { defaultContent, formSection } from '../nph-form-section/nph-form-section.demo';
import type { DefaultTexts } from '../nph-form-section/nph-form-section.demo';
import { entries } from '../../components/nph-sidebar/nph-sidebar.demo';
import type { SidebarText } from '../../components/nph-sidebar/nph-sidebar.demo';
import type { TopBarTexts } from '../nph-top-bar/nph-top-bar.demo';
import type { FooterBarTexts } from '../nph-footer-action-bar/nph-footer-action-bar.demo';
import './nph-shell';
import type { NphShellMenu, NphShellScreen } from './nph-shell';
export type Scheme = 'light' | 'dark';
/** The window of each screen, as drawn in Figma: 1280 by 800, 768 by 1024 and 375 by 800. */
const SIZE: Record<NphShellScreen, { width: string; height: string }> = {
  wide: { width: '1280px', height: '800px' },
  medium: { width: '768px', height: '1024px' },
  phone: { width: '375px', height: '800px' },
};
/** The texts of the Shell itself; the pieces bring their own dictionaries. */
export interface ShellTexts {
  skipLabel: string;
  description: string;
  longTitle: string;
  longEntity: string;
  sidebar: SidebarText;
  topBar: TopBarTexts;
  footer: Pick<FooterBarTexts, 'back' | 'secondary' | 'main' | 'more' | 'label'>;
  form: DefaultTexts;
}
export interface ShellOptions {
  texts: ShellTexts;
  screen?: NphShellScreen;
  /** Empty is the default of the screen. */
  menu?: NphShellMenu | '';
  loading?: boolean;
  /** The Footer action bar in its slot; on by default, as the Figma boolean. */
  actions?: boolean;
  /** The short description under the title (the subtitle of the Page header). */
  description?: boolean;
  /** A long entity name and a long title. */
  long?: boolean;
  /** Many menu items: the middle of the menu scrolls. */
  many?: boolean;
  /** The height of the window: the short window of the matrix is 1280 by 560. */
  height?: string;
  /** Content that is taller than the area: it scrolls inside, with the menu, the top and the action bar in place. */
  tall?: boolean;
  /** Extra width of the window, such as the 1920 of the matrix. */
  width?: string;
}
let nextId = 0;
function menuEntries(texts: ShellTexts, many: boolean): ReturnType<typeof entries> {
  const base = entries(texts.sidebar);
  if (!many) return base;
  const more = Array.from({ length: 4 }, () => entries(texts.sidebar)).flat();
  return [...base, ...more];
}
/** The side menu: neutral, with no corner button; the Shell owns `mode`, `open`, `loading` and `background`. */
function sideMenu(texts: ShellTexts, many: boolean): TemplateResult {
  const s = texts.sidebar;
  return html`<nph-sidebar
    slot="menu"
    label=${s.label}
    collapse-label=${s.collapseLabel}
    expand-label=${s.expandLabel}
    close-label=${s.closeLabel}
    search-label=${s.searchLabel}
    search-placeholder=${s.searchPlaceholder}
    .items=${menuEntries(texts, many)}
  ></nph-sidebar>`;
}
/** The Top bar with every part in its slot; the Shell sets `phone` and `menu-open`. */
function top(texts: ShellTexts, long: boolean): TemplateResult {
  const t = texts.topBar;
  const id = `nph-shell-demo-account-${(nextId += 1)}`;
  return html`<nph-top-bar slot="top" page-title=${long ? texts.longTitle : t.send} menu-label=${t.menuLabel}>
    <nph-breadcrumb
      slot="breadcrumb"
      label=${t.breadcrumbLabel}
      ellipsis-label=${t.ellipsisLabel}
      .levels=${[{ label: t.home, href: '#home' }, { label: t.signatures, href: '#signatures' }, { label: t.send }]}
    ></nph-breadcrumb>
    <nph-select slot="entity" label=${t.entityLabel} start="icon" icon="globe" value="first">
      <nph-option value="first">${long ? texts.longEntity : t.entity}</nph-option>
      <nph-option value="second">${t.entityOther}</nph-option>
    </nph-select>
    <nph-button slot="notifications" severity="secondary" emphasis="ghost" icon-start="bell" label=${t.notificationsLabel}></nph-button>
    <nph-button slot="apps" severity="secondary" emphasis="ghost" icon-start="grid-2" label=${t.appsLabel}></nph-button>
    <button slot="account" id=${id} type="button" aria-label=${t.accountLabel}>
      <nph-avatar size="md" aria-hidden="true"></nph-avatar>
    </button>
    <nph-dropdown-menu
      slot="account"
      for=${id}
      align="end"
      .items=${[
        { value: 'profile', text: t.menuProfile },
        { value: 'sign-out', text: t.menuSignOut },
      ]}
    ></nph-dropdown-menu>
  </nph-top-bar>`;
}
/** The action bar: Back, the secondary action and the main one; the Shell sets its background. */
function actionBar(texts: ShellTexts): TemplateResult {
  const f = texts.footer;
  return html`<nph-footer-action-bar slot="actions" label=${f.label} more-label=${f.more}>
    <nph-button slot="back" severity="secondary" icon-start="chevron-left">${f.back}</nph-button>
    <nph-button slot="secondary" severity="secondary" icon-start="eye">${f.secondary}</nph-button>
    <nph-button icon-start="paper-plane">${f.main}</nph-button>
  </nph-footer-action-bar>`;
}
/** The content of the screen, ready: the Page header and the Form section card. */
function readyContent(texts: ShellTexts, description: boolean, long: boolean, tall: boolean): TemplateResult {
  return html`<nph-page-header>
      ${long ? texts.longTitle : texts.topBar.send}
      ${description ? html`<span slot="subtitle">${texts.description}</span>` : nothing}
    </nph-page-header>
    ${tall
      ? html`${formSection(
            texts.form.heading,
            html`<nph-field label=${texts.form.inputLabel}><nph-input type="text" value=${texts.form.inputValue}></nph-input></nph-field>`,
          )}
          <div aria-hidden="true" style="block-size: calc(var(--nph-layout-max-list-height) * 2);"></div>`
      : formSection(texts.form.heading, defaultContent(texts.form))}`;
}
/**
 * The content of the screen, loading (DP-SH9, DP-SH16): no skeleton title line straight on the page
 * background, so the height of the title is reserved and the card does not move when it is ready;
 * the card keeps its skeleton lines inside. The skeleton is decorative.
 */
function loadingContent(): TemplateResult {
  const reserve = 'min-block-size: var(--nph-text-heading-lg-line-height); margin-block-end: var(--nph-space-section);';
  return html`<div aria-hidden="true" style=${reserve}></div>
    <div
      style="display: flex; flex-direction: column; gap: var(--nph-space-stack); padding: var(--nph-space-surface-padding); border: var(--nph-border-width) solid var(--nph-color-border-subtle); border-radius: var(--nph-radius-surface); background: var(--nph-color-card); box-shadow: var(--nph-elevation-raised);"
    >
      <nph-skeleton shape="line"></nph-skeleton>
      <nph-skeleton shape="line"></nph-skeleton>
      <nph-skeleton shape="line"></nph-skeleton>
      <nph-skeleton shape="block"></nph-skeleton>
    </div>`;
}
/** One `nph-shell` in a frame of the size of its screen, with every piece in its slot. */
export function shell({
  texts,
  screen = 'wide',
  menu = '',
  loading = false,
  actions = true,
  description = false,
  long = false,
  many = false,
  tall = false,
  height,
  width,
}: ShellOptions): TemplateResult {
  const size = SIZE[screen];
  return html`<div style="inline-size: ${width ?? size.width}; block-size: ${height ?? size.height};">
    <nph-shell screen=${screen} menu=${menu} ?loading=${loading} skip-label=${texts.skipLabel}>
      ${sideMenu(texts, many)} ${top(texts, long)} ${loading ? loadingContent() : readyContent(texts, description, long, tall)}
      ${actions ? actionBar(texts) : nothing}
    </nph-shell>
  </div>`;
}
/** The same example in a color scheme of its own, on the same element that resolves the tokens (P67). */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult): TemplateResult {
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-inline); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); box-sizing: border-box;"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}
/** The same example in light and in dark mode, one below the other. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content())} ${inScheme('dark', captions.dark, content())}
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
