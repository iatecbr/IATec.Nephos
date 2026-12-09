/**
 * Demonstration frame of the `nph-top-bar` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The
 * scenery here — the framed figure, the width of each screen and the room kept for an open menu —
 * is NOT a precedent for component CSS: the block takes its measures from tokens and does not read
 * the window: the Shell sets `phone`.
 *
 * Until the User menu block and a notifications block exist, the account menu and the notifications
 * panel are a demo `nph-dropdown-menu` and a demo `nph-popover`, written here and not shipped with
 * the block. Each panel sits in the same root as its trigger, because `for` looks the trigger up in
 * that root (DP-TB10).
 *
 * The functions take the visible text as arguments: this file holds none, because every visible
 * text comes from the language dictionary of the page that calls it.
 */
import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import '../../components/nph-avatar/nph-avatar';
import '../../components/nph-breadcrumb/nph-breadcrumb';
import '../../components/nph-button/nph-button';
import '../../components/nph-dropdown-menu/nph-dropdown-menu';
import '../../components/nph-option/nph-option';
import '../../components/nph-select/nph-select';
import './nph-top-bar';
export type Scheme = 'light' | 'dark';
/** The screens of the Figma set `tela`: wide, medium and phone. */
export type TopBarScreen = 'wide' | 'wide-closed' | 'medium' | 'phone';
/** The depth of the breadcrumb: the short trail, the full one, or the collapsed one. */
export type TopBarTrail = 'short' | 'full' | 'collapsed';
/** The width of the strip of each screen, as drawn in Figma: the side menu open, closed, 768 and a 375 phone. */
const WIDTH: Record<TopBarScreen, string> = {
  wide: '1072px',
  'wide-closed': '1252px',
  medium: '616px',
  phone: '343px',
};
export interface TopBarTexts {
  home: string;
  signatures: string;
  folders: string;
  manage: string;
  track: string;
  send: string;
  entity: string;
  entityOther: string;
  entityLabel: string;
  notificationsLabel: string;
  appsLabel: string;
  accountLabel: string;
  menuLabel: string;
  breadcrumbLabel: string;
  ellipsisLabel: string;
  menuProfile: string;
  menuSignOut: string;
}
export interface TopBarOptions {
  texts: TopBarTexts;
  /** The frame decides the width; the phone screen also sets `phone`, as the Shell does. */
  screen?: TopBarScreen;
  trail?: TopBarTrail;
  /** The account menu drawn open. */
  open?: boolean;
  /** The drawer of the Shell is open: `aria-expanded` of the menu button. */
  menuOpen?: boolean;
}
let nextId = 0;
function levelsOf(t: TopBarTexts, trail: TopBarTrail): Array<{ label: string; href?: string }> {
  switch (trail) {
    case 'short':
      return [{ label: t.signatures, href: '#signatures' }, { label: t.send }];
    case 'collapsed':
      return [
        { label: t.home, href: '#home' },
        { label: t.signatures, href: '#signatures' },
        { label: t.folders, href: '#folders' },
        { label: t.manage, href: '#manage' },
        { label: t.track },
      ];
    default:
      return [{ label: t.home, href: '#home' }, { label: t.signatures, href: '#signatures' }, { label: t.send }];
  }
}
/** The last level of the trail, which is the title of the phone screen. */
function titleOf(t: TopBarTexts, trail: TopBarTrail): string {
  return trail === 'collapsed' ? t.track : t.send;
}
/** One `nph-top-bar` with every part in its slot. The frame decides the width; the phone sets `phone`. */
export function topBar({ texts, screen = 'wide', trail = 'full', open = false, menuOpen = false }: TopBarOptions): TemplateResult {
  const id = (nextId += 1);
  const accountId = `nph-top-bar-demo-account-${id}`;
  const levels = levelsOf(texts, trail);
  return html`<nph-top-bar ?phone=${screen === 'phone'} page-title=${titleOf(texts, trail)} menu-label=${texts.menuLabel} ?menu-open=${menuOpen}>
    <nph-breadcrumb
      slot="breadcrumb"
      label=${texts.breadcrumbLabel}
      ellipsis-label=${texts.ellipsisLabel}
      ?collapsed=${trail === 'collapsed'}
      .levels=${levels}
    ></nph-breadcrumb>
    <nph-select slot="entity" label=${texts.entityLabel} start="icon" icon="globe" value="first">
      <nph-option value="first">${texts.entity}</nph-option>
      <nph-option value="second">${texts.entityOther}</nph-option>
    </nph-select>
    <nph-button slot="notifications" severity="secondary" emphasis="ghost" icon-start="bell" label=${texts.notificationsLabel}></nph-button>
    <nph-button slot="apps" severity="secondary" emphasis="ghost" icon-start="grid-2" label=${texts.appsLabel}></nph-button>
    <button slot="account" id=${accountId} type="button" aria-label=${texts.accountLabel}>
      <nph-avatar size="md" aria-hidden="true"></nph-avatar>
    </button>
    <nph-dropdown-menu
      slot="account"
      for=${accountId}
      align="end"
      ?open=${open}
      .items=${[
        { value: 'profile', text: texts.menuProfile },
        { value: 'sign-out', text: texts.menuSignOut },
      ]}
    ></nph-dropdown-menu>
  </nph-top-bar>`;
}
/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens (P67).
 * A story is never duplicated per mode. The `screen` is the width of the frame the block measures.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, screen: TopBarScreen, room = false): TemplateResult {
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); inline-size: calc(${WIDTH[screen]} + 2 * var(--nph-space-section)); max-inline-size: 100%; box-sizing: border-box; ${room ? 'min-block-size: calc(var(--nph-space-section) * 8);' : ''}"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}
/** The same example in light and in dark mode, one below the other. */
export function bothModes(
  captions: { light: string; dark: string },
  content: () => TemplateResult,
  screen: TopBarScreen,
  room = false,
): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), screen, room)} ${inScheme('dark', captions.dark, content(), screen, room)}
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
