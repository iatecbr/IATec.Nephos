/**
 * Tests of `nph-button` (P68, amended by P86), in a real browser (P21, item 5):
 * resolved color, real hover, keyboard focus and measurements only exist where there
 * is layout. P86 adds the shape of the icon-only button and its built-in tooltip,
 * whose name the browser itself computes, read through the accessibility tree. P88 adds
 * the solid icon in hover-active, with text and, since its amendment, in the icon only.
 *
 * Color schemes are switched at the root (`data-nph-color-scheme` on `html`).
 * In a part of the screen with another brand and another scheme, `status/on-solid` and
 * `focus/halo` resolve the local value (P67).
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cdp, userEvent } from 'vitest/browser';

import '@fontsource/noto-sans/latin-500.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-button.css?raw';
import { NPH_BUTTON_EMPHASES, NPH_BUTTON_SEVERITIES, NPH_BUTTON_SHAPES, NPH_BUTTON_SIZES, NphButton } from './nph-button';
import type { NphButtonEmphasis, NphButtonSeverity, NphButtonShape, NphButtonSize } from './nph-button';
import type { NphIcon } from '../nph-icon/nph-icon';
import type { NphTooltip } from '../nph-tooltip/nph-tooltip';

type Props = Partial<
  Pick<NphButton, 'severity' | 'emphasis' | 'size' | 'text' | 'iconStart' | 'iconEnd' | 'label' | 'disabled' | 'loading' | 'shape' | 'description'>
>;

/** Tokens of each pair, read variant by variant in `461:13009`. */
interface Pair {
  bg: string | null;
  bgHover: string;
  fg: string;
  fgHover?: string;
  border?: string;
  borderHover?: string;
}

const SOLID: Readonly<Record<NphButtonSeverity, Pair>> = {
  primary: { bg: '--nph-color-primary', bgHover: '--nph-color-primary-hover', fg: '--nph-color-primary-foreground' },
  secondary: { bg: '--nph-button-secondary-solid-background', bgHover: '--nph-button-secondary-solid-background-hover', fg: '--nph-color-secondary-foreground' },
  info: { bg: '--nph-status-info', bgHover: '--nph-status-info-hover', fg: '--nph-status-on-solid' },
  warn: { bg: '--nph-status-warning', bgHover: '--nph-status-warning-hover', fg: '--nph-status-on-solid' },
  help: { bg: '--nph-status-help', bgHover: '--nph-status-help-hover', fg: '--nph-status-on-solid' },
  danger: { bg: '--nph-color-destructive', bgHover: '--nph-color-destructive-hover', fg: '--nph-color-destructive-foreground' },
  success: { bg: '--nph-status-success', bgHover: '--nph-status-success-hover', fg: '--nph-status-on-solid' },
};

const LIGHT_AND_OUTLINE = {
  primary: {
    bg: '--nph-color-primary-surface',
    bgHover: '--nph-color-primary-surface-hover',
    fg: '--nph-color-primary-on-surface',
    fgHover: '--nph-color-primary-on-surface-hover',
  },
  danger: {
    bg: '--nph-color-destructive-surface',
    bgHover: '--nph-color-destructive-surface-hover',
    fg: '--nph-color-destructive-on-surface',
    fgHover: '--nph-color-destructive-on-surface-hover',
  },
} as const;

const PAIRS: ReadonlyArray<readonly [NphButtonSeverity, NphButtonEmphasis, Pair]> = [
  ...NPH_BUTTON_SEVERITIES.map((severity) => [severity, 'solid', SOLID[severity]] as const),
  ['primary', 'outline', { ...LIGHT_AND_OUTLINE.primary, border: LIGHT_AND_OUTLINE.primary.fg, borderHover: LIGHT_AND_OUTLINE.primary.fgHover }],
  ['secondary', 'outline', { bg: '--nph-color-muted', bgHover: '--nph-button-secondary-outline-background-hover', fg: '--nph-color-secondary-foreground', border: '--nph-button-secondary-outline-border', borderHover: '--nph-button-secondary-outline-border-hover' }],
  ['danger', 'outline', { ...LIGHT_AND_OUTLINE.danger, border: LIGHT_AND_OUTLINE.danger.fg, borderHover: LIGHT_AND_OUTLINE.danger.fgHover }],
  ['primary', 'light', LIGHT_AND_OUTLINE.primary],
  ['danger', 'light', LIGHT_AND_OUTLINE.danger],
  ['primary', 'ghost', { bg: null, bgHover: '--nph-color-primary-surface', fg: '--nph-color-primary-on-surface' }],
  ['secondary', 'ghost', { bg: null, bgHover: '--nph-button-secondary-ghost-background-hover', fg: '--nph-color-secondary-foreground' }],
  ['danger', 'ghost', { bg: null, bgHover: '--nph-color-destructive-surface', fg: '--nph-color-destructive-on-surface' }],
];

/** The same pairs in the icon only: secondary solid and outline read the icon-button tokens (DSA-64). */
const ICON_ONLY_PAIRS: ReadonlyArray<readonly [NphButtonEmphasis, Pair]> = [
  ['solid', { bg: '--nph-icon-button-secondary-solid-background', bgHover: '--nph-icon-button-secondary-solid-background-hover', fg: '--nph-color-secondary-foreground' }],
  ['outline', { bg: '--nph-color-muted', bgHover: '--nph-icon-button-secondary-outline-background-hover', fg: '--nph-color-secondary-foreground', border: '--nph-icon-button-secondary-outline-border', borderHover: '--nph-icon-button-secondary-outline-border-hover' }],
];

/** Focus per severity, the same in all emphases. */
const FOCUS: Readonly<Record<NphButtonSeverity, readonly [string, string]>> = {
  primary: ['--nph-color-primary', '--nph-focus-halo'],
  secondary: ['--nph-focus-border', '--nph-focus-halo'],
  info: ['--nph-status-info', '--nph-focus-halo-info'],
  warn: ['--nph-status-warning', '--nph-focus-halo-warn'],
  help: ['--nph-status-help', '--nph-focus-halo-help'],
  danger: ['--nph-color-destructive', '--nph-focus-halo-danger'],
  success: ['--nph-status-success', '--nph-focus-halo-success'],
};

const HEIGHT: Readonly<Record<NphButtonSize, string>> = {
  compact: '--nph-control-height-compact',
  default: '--nph-control-height-default',
  large: '--nph-control-height-large',
};

beforeAll(async () => {
  await document.fonts.load('500 14px "Noto Sans"');
  await document.fonts.ready;
});

afterEach(async () => {
  await userEvent.unhover(document.body, { force: true }).catch(() => {});
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  vi.restoreAllMocks();
});

/** The text goes where the consumer writes it: the default slot (DSA-166). `fallback` is the deprecated property. */
async function mount(props: Props = { text: 'Save' }, fallback = false): Promise<NphButton> {
  const element = document.createElement('nph-button');
  const { text, ...rest } = props;
  Object.assign(element, rest);
  if (text !== undefined) {
    if (fallback) element.text = text;
    else element.textContent = text;
  }
  document.body.append(element);
  await element.updateComplete;
  return element;
}

function control_or_null(element: NphButton): HTMLButtonElement | null {
  return element.shadowRoot?.querySelector<HTMLButtonElement>('button') ?? null;
}
function control(element: NphButton): HTMLButtonElement {
  const button = element.shadowRoot?.querySelector<HTMLButtonElement>('button');
  if (!button) throw new Error('no inner <button>');
  return button;
}

function resolved(property: string, token: string): string {
  const probe = document.createElement('div');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

/** A brand that is not the default, read from the generated CSS. */
const DEFAULT_BRAND = /:root,\s*\[data-nph-brand="([\w-]+)"\]/.exec(tokensCss)?.[1] ?? '';
const OTHER_BRAND =
  [...tokensCss.matchAll(/\[data-nph-brand="([\w-]+)"\]/g)].map((m) => m[1] ?? '').find((brand) => brand !== DEFAULT_BRAND) ?? '';

/** A part of the screen with another brand and another scheme, on the same element (P67). */
function scope(): HTMLElement {
  const part = document.createElement('div');
  part.setAttribute('data-nph-brand', OTHER_BRAND);
  part.setAttribute('data-nph-color-scheme', 'dark');
  document.body.append(part);
  return part;
}

/** The value of a token inside an element. */
function resolvedIn(parent: HTMLElement, property: string, token: string): string {
  const probe = document.createElement('div');
  probe.style.setProperty(property, `var(${token})`);
  parent.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

/** The balloon the icon-only button renders next to its native button. */
function tooltipOf(element: NphButton): NphTooltip {
  const tooltip = element.shadowRoot?.querySelector('nph-tooltip');
  if (!tooltip) throw new Error('no nph-tooltip');
  return tooltip;
}

const isShown = (tooltip: NphTooltip): boolean =>
  tooltip.shadowRoot?.querySelector('.bubble')?.matches(':popover-open') ?? false;

const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Tab from a field placed before the button, so the focus is the keyboard's. A real Tab
 * key: `userEvent.tab()` moves the focus without a key event in the page.
 */
async function tabInto(element: NphButton): Promise<void> {
  const before = document.createElement('input');
  element.before(before);
  before.focus();
  await userEvent.keyboard('{Tab}');
  expect(element.shadowRoot?.activeElement).toBe(control(element));
}

interface AxNode {
  name?: { value?: unknown };
  description?: { value?: unknown };
}

/**
 * The name and the description the browser itself computes, from its accessibility
 * tree, as in the tests of `nph-tooltip`: a DOM library does not follow the
 * `aria-labelledby` into the shadow root of the tooltip.
 */
async function axNode(element: Element): Promise<AxNode | undefined> {
  const session = cdp();
  await session.send('Accessibility.enable');
  element.setAttribute('data-ax-probe', '');
  try {
    /* The tests run in a frame: look the element up through the DOM domain, piercing into it. */
    await session.send('DOM.getDocument', { depth: -1, pierce: true });
    const { searchId, resultCount } = await session.send('DOM.performSearch', { query: '[data-ax-probe]' });
    expect(resultCount).toBe(1);
    const { nodeIds } = await session.send('DOM.getSearchResults', { searchId, fromIndex: 0, toIndex: 1 });
    await session.send('DOM.discardSearchResults', { searchId });
    const { nodes } = await session.send('Accessibility.getPartialAXTree', { nodeId: nodeIds[0] as number, fetchRelatives: false });
    return nodes[0] as AxNode | undefined;
  } finally {
    element.removeAttribute('data-ax-probe');
  }
}

async function axName(element: Element): Promise<string> {
  return String((await axNode(element))?.name?.value ?? '');
}

async function axDescription(element: Element): Promise<string> {
  return String((await axNode(element))?.description?.value ?? '');
}

/**
 * The icons the button draws, after they render: each icon is a light and solid pair,
 * with text and in the icon only, and the CSS hides the one of the other state (P88).
 */
async function visibleIcons(button: HTMLButtonElement): Promise<NphIcon[]> {
  const icons = [...button.querySelectorAll('nph-icon')];
  await Promise.all(icons.map((icon) => icon.updateComplete));
  return icons.filter((icon) => getComputedStyle(icon).display !== 'none');
}

async function visibleVariants(button: HTMLButtonElement): Promise<string[]> {
  return (await visibleIcons(button)).map((icon) => icon.getAttribute('variant') ?? 'light');
}

/** Outline stroke color, taken from the `inset` `box-shadow`. */
function insetColor(button: HTMLButtonElement): string {
  const shadow = getComputedStyle(button).boxShadow;
  return shadow === 'none' ? 'none' : (shadow.match(/rgba?\([^)]*\)/)?.[0] ?? shadow);
}

describe('registration and API', () => {
  it('defines nph-button only once', () => {
    expect(customElements.get('nph-button')).toBe(NphButton);
  });

  it('the public API is exactly the one in P68 and P86, plus `controls` of P121 and `description` of P127', () => {
    const declared = [...(NphButton as unknown as { elementProperties: Map<string, unknown> }).elementProperties.keys()];
    expect(declared).toEqual(['severity', 'emphasis', 'size', 'text', 'iconStart', 'iconEnd', 'label', 'disabled', 'loading', 'shape', 'controls', 'description']);
  });

  it('the defaults are primary, solid and default (size default by decision of 05-10-2026)', async () => {
    const element = await mount();
    expect([element.severity, element.emphasis, element.size]).toEqual(['primary', 'solid', 'default']);
    expect(getComputedStyle(control(element)).height).toBe(resolved('height', '--nph-control-height-default'));
    expect(element.disabled).toBe(false);
    expect(element.loading).toBe(false);
    expect(element.shape).toBe('square');
    expect(element.getAttribute('shape')).toBe('square');
  });

  it('the values are the Figma ones, nothing more', () => {
    expect([...NPH_BUTTON_SEVERITIES]).toEqual(['primary', 'secondary', 'info', 'warn', 'help', 'danger', 'success']);
    expect([...NPH_BUTTON_EMPHASES]).toEqual(['solid', 'outline', 'light', 'ghost']);
    expect([...NPH_BUTTON_SIZES]).toEqual(['compact', 'default', 'large']);
    expect([...NPH_BUTTON_SHAPES]).toEqual(['square', 'circular']);
  });

  it('the icon attributes are icon-start and icon-end', async () => {
    const element = document.createElement('nph-button');
    element.setAttribute('text', 'New');
    element.setAttribute('icon-start', 'plus');
    element.setAttribute('icon-end', 'chevron-down');
    document.body.append(element);
    await element.updateComplete;
    expect([element.iconStart, element.iconEnd]).toEqual(['plus', 'chevron-down']);
  });
});

describe('colors per severity and emphasis, at rest and on hover, in both schemes', () => {
  for (const scheme of ['light', 'dark'] as const) {
    for (const [severity, emphasis, pair] of PAIRS) {
      it(`${scheme} · ${severity} ${emphasis}`, async () => {
        document.documentElement.setAttribute('data-nph-color-scheme', scheme);
        const element = await mount({ severity, emphasis, size: 'default', text: 'Save', iconStart: 'plus' });
        const button = control(element);
        const icon = button.querySelector('nph-icon');
        const rest = getComputedStyle(button);
        expect(rest.backgroundColor).toBe(pair.bg ? resolved('background-color', pair.bg) : 'rgba(0, 0, 0, 0)');
        expect(rest.color).toBe(resolved('color', pair.fg));
        expect(icon && getComputedStyle(icon).color).toBe(resolved('color', pair.fg));
        expect(insetColor(button)).toBe(pair.border ? resolved('color', pair.border) : 'none');

        await userEvent.hover(button);
        const hover = getComputedStyle(button);
        expect(hover.backgroundColor).toBe(resolved('background-color', pair.bgHover));
        expect(hover.color).toBe(resolved('color', pair.fgHover ?? pair.fg));
        expect(insetColor(button)).toBe(pair.borderHover ? resolved('color', pair.borderHover) : 'none');
      });
    }
  }
});

describe('secondary ghost hover, on the component tokens (DSA-60)', () => {
  const GHOST = { severity: 'secondary', emphasis: 'ghost', size: 'default' } as const;

  /** A wrapper that points each component token at a different color, so the two can be told apart. */
  function overridden(): HTMLElement {
    const part = document.createElement('div');
    part.style.setProperty('--nph-button-secondary-ghost-background-hover', 'var(--nph-color-primary)');
    part.style.setProperty('--nph-icon-button-secondary-ghost-background-hover', 'var(--nph-color-destructive)');
    document.body.append(part);
    return part;
  }

  async function mountIn(parent: HTMLElement, props: Props): Promise<NphButton> {
    const element = document.createElement('nph-button');
    Object.assign(element, props);
    parent.append(element);
    await element.updateComplete;
    return element;
  }

  for (const scheme of ['light', 'dark'] as const) {
    it(`${scheme} · icon only: no background at rest, icon-button/secondary-ghost-background-hover on hover`, async () => {
      document.documentElement.setAttribute('data-nph-color-scheme', scheme);
      const element = await mount({ ...GHOST, iconStart: 'xmark', label: 'Close' });
      const button = control(element);
      expect(getComputedStyle(button).backgroundColor).toBe('rgba(0, 0, 0, 0)');
      await userEvent.hover(button);
      expect(getComputedStyle(button).backgroundColor).toBe(
        resolved('background-color', '--nph-icon-button-secondary-ghost-background-hover'),
      );
      expect(getComputedStyle(button).color).toBe(resolved('color', '--nph-color-secondary-foreground'));
    });
  }

  it('with text, the hover reads button/secondary-ghost-background-hover, not the icon-button token', async () => {
    const element = await mountIn(overridden(), { ...GHOST, text: 'Cancel', iconStart: 'xmark' });
    const button = control(element);
    await userEvent.hover(button);
    expect(getComputedStyle(button).backgroundColor).toBe(resolved('background-color', '--nph-color-primary'));
  });

  for (const shape of NPH_BUTTON_SHAPES) {
    it(`icon only, ${shape}: the hover reads icon-button/secondary-ghost-background-hover, not the button token`, async () => {
      const element = await mountIn(overridden(), { ...GHOST, iconStart: 'xmark', label: 'Close', shape });
      const button = control(element);
      await userEvent.hover(button);
      expect(getComputedStyle(button).backgroundColor).toBe(resolved('background-color', '--nph-color-destructive'));
    });
  }

  for (const severity of ['primary', 'danger'] as const) {
    it(`${severity} ghost, with text and icon only, does not read the secondary tokens`, async () => {
      const part = overridden();
      const surface = resolved('background-color', severity === 'primary' ? '--nph-color-primary-surface' : '--nph-color-destructive-surface');
      for (const props of [{ text: 'Save' }, { iconStart: 'plus', label: 'Add' }]) {
        const element = await mountIn(part, { severity, emphasis: 'ghost', ...props });
        const button = control(element);
        await userEvent.hover(button);
        expect(getComputedStyle(button).backgroundColor).toBe(surface);
        await userEvent.unhover(button);
      }
    });
  }
});

describe('secondary solid and outline, on the component tokens (DSA-64)', () => {
  const TEXT = { size: 'default', text: 'Cancel', iconStart: 'xmark' } as const;
  const ICON_ONLY = { size: 'default', iconStart: 'xmark', label: 'Close' } as const;

  /** A wrapper that points each component token at a different color, so the button and the icon-button ones can be told apart. */
  function overridden(): HTMLElement {
    const part = document.createElement('div');
    const tokens: ReadonlyArray<readonly [string, string]> = [
      ['solid-background', '--nph-color-primary'],
      ['solid-background-hover', '--nph-status-info'],
      ['outline-border', '--nph-color-primary'],
      ['outline-border-hover', '--nph-status-info'],
      ['outline-background-hover', '--nph-color-primary'],
    ];
    for (const [name, color] of tokens) {
      part.style.setProperty(`--nph-button-secondary-${name}`, `var(${color})`);
      part.style.setProperty(`--nph-icon-button-secondary-${name}`, `var(${color === '--nph-color-primary' ? '--nph-color-destructive' : '--nph-status-warning'})`);
    }
    document.body.append(part);
    return part;
  }

  async function mountIn(parent: HTMLElement, props: Props): Promise<NphButton> {
    const element = document.createElement('nph-button');
    Object.assign(element, props);
    parent.append(element);
    await element.updateComplete;
    return element;
  }

  for (const scheme of ['light', 'dark'] as const) {
    for (const [emphasis, pair] of ICON_ONLY_PAIRS) {
      it(`${scheme} · icon only · secondary ${emphasis}: the icon-button tokens, at rest and on hover`, async () => {
        document.documentElement.setAttribute('data-nph-color-scheme', scheme);
        const element = await mount({ severity: 'secondary', emphasis, ...ICON_ONLY });
        const button = control(element);
        expect(getComputedStyle(button).backgroundColor).toBe(resolved('background-color', pair.bg ?? ''));
        expect(insetColor(button)).toBe(pair.border ? resolved('color', pair.border) : 'none');
        await userEvent.hover(button);
        expect(getComputedStyle(button).backgroundColor).toBe(resolved('background-color', pair.bgHover));
        expect(insetColor(button)).toBe(pair.borderHover ? resolved('color', pair.borderHover) : 'none');
        expect(getComputedStyle(button).color).toBe(resolved('color', pair.fg));
      });
    }
  }

  it('the outline border changes on hover, with text and icon only', async () => {
    for (const props of [TEXT, ICON_ONLY]) {
      document.documentElement.setAttribute('data-nph-color-scheme', 'light');
      const element = await mount({ severity: 'secondary', emphasis: 'outline', ...props });
      const button = control(element);
      const rest = insetColor(button);
      await userEvent.hover(button);
      expect(insetColor(button)).not.toBe(rest);
      await userEvent.unhover(button);
      expect(insetColor(button)).toBe(rest);
    }
  });

  it('in light, the icon-only outline border hover is a different color from the one with text (slate/300 and slate/400)', () => {
    document.documentElement.setAttribute('data-nph-color-scheme', 'light');
    expect(resolved('color', '--nph-icon-button-secondary-outline-border-hover')).not.toBe(
      resolved('color', '--nph-button-secondary-outline-border-hover'),
    );
  });

  for (const emphasis of ['solid', 'outline'] as const) {
    it(`${emphasis}: with text it reads the button tokens, icon only reads the icon-button ones`, async () => {
      const part = overridden();
      const withText = control(await mountIn(part, { severity: 'secondary', emphasis, ...TEXT }));
      const iconOnly = control(await mountIn(part, { severity: 'secondary', emphasis, ...ICON_ONLY }));
      await userEvent.hover(withText);
      if (emphasis === 'solid') {
        expect(getComputedStyle(withText).backgroundColor).toBe(resolved('background-color', '--nph-status-info'));
      } else {
        expect(getComputedStyle(withText).backgroundColor).toBe(resolved('background-color', '--nph-color-primary'));
        expect(insetColor(withText)).toBe(resolved('color', '--nph-status-info'));
      }
      await userEvent.unhover(withText);
      await userEvent.hover(iconOnly);
      if (emphasis === 'solid') {
        expect(getComputedStyle(iconOnly).backgroundColor).toBe(resolved('background-color', '--nph-status-warning'));
      } else {
        expect(getComputedStyle(iconOnly).backgroundColor).toBe(resolved('background-color', '--nph-color-destructive'));
        expect(insetColor(iconOnly)).toBe(resolved('color', '--nph-status-warning'));
      }
    });
  }

  it('the secondary outline keeps color/muted at rest', async () => {
    const element = await mount({ severity: 'secondary', emphasis: 'outline', ...TEXT });
    expect(getComputedStyle(control(element)).backgroundColor).toBe(resolved('background-color', '--nph-color-muted'));
  });

  for (const severity of ['primary', 'danger'] as const) {
    for (const emphasis of ['solid', 'outline'] as const) {
      it(`${severity} ${emphasis}, with text and icon only, does not read the secondary tokens`, async () => {
        const part = overridden();
        const base = await mount({ severity, emphasis, ...TEXT });
        const expectedRest = getComputedStyle(control(base)).backgroundColor;
        for (const props of [TEXT, ICON_ONLY]) {
          const element = await mountIn(part, { severity, emphasis, ...props });
          expect(getComputedStyle(control(element)).backgroundColor).toBe(expectedRest);
        }
      });
    }
  }
});

describe('sizes and anatomy', () => {
  for (const size of NPH_BUTTON_SIZES) {
    it(`${size}: token height, padding, gap, radius and label-md text`, async () => {
      const element = await mount({ size, text: 'Save', iconStart: 'plus', iconEnd: 'chevron-down' });
      const button = control(element);
      const style = getComputedStyle(button);
      expect(style.height).toBe(resolved('height', HEIGHT[size]));
      expect(style.paddingLeft).toBe(resolved('padding-left', '--nph-space-control-padding'));
      expect(style.columnGap).toBe(resolved('column-gap', '--nph-space-inline-tight'));
      expect(style.borderTopLeftRadius).toBe(resolved('border-top-left-radius', '--nph-radius-control'));
      expect(style.fontSize).toBe(resolved('font-size', '--nph-text-label-md-font-size'));
      expect(style.fontWeight).toBe(resolved('font-weight', '--nph-text-label-md-font-weight'));
      expect(style.whiteSpace).toBe('nowrap');
      const icons = await visibleIcons(button);
      expect(icons.map((icon) => icon.getAttribute('size'))).toEqual(['sm', 'sm']);
      const drawn = [...button.children].filter((node) => getComputedStyle(node).display !== 'none');
      expect(drawn.map((node) => node.tagName.toLowerCase())).toEqual(['nph-icon', 'span', 'nph-icon']);
    });

    it(`${size}: icon only is square and the icon follows the box`, async () => {
      const element = await mount({ size, iconStart: 'plus', label: 'Add' });
      const box = control(element).getBoundingClientRect();
      const height = Number.parseFloat(resolved('height', HEIGHT[size]));
      expect([box.width, box.height]).toEqual([height, height]);
      const expected = { compact: 'sm', default: 'md', large: 'lg' }[size];
      const icons = [...control(element).querySelectorAll('nph-icon')];
      expect(icons.map((icon) => icon.getAttribute('size'))).toEqual([expected, expected]);
    });
  }

  it('with text, at its own width: the native button keeps the width of its content', async () => {
    const element = await mount({ text: 'Save', iconStart: 'plus' });
    const button = control(element);
    const content = [...button.children]
      .filter((node) => getComputedStyle(node).display !== 'none')
      .reduce((sum, node) => sum + node.getBoundingClientRect().width, 0);
    const style = getComputedStyle(button);
    const chrome =
      Number.parseFloat(style.paddingLeft) + Number.parseFloat(style.paddingRight) + Number.parseFloat(style.columnGap);
    expect(button.getBoundingClientRect().width).toBeCloseTo(content + chrome, 0);
    expect(element.getBoundingClientRect().width).toBeCloseTo(button.getBoundingClientRect().width, 0);
  });

  it('with text, in a host the parent widens: the native button fills the host (P87)', async () => {
    const element = await mount({ text: 'Save', iconStart: 'plus' });
    element.style.inlineSize = '320px';
    const host = element.getBoundingClientRect();
    const box = control(element).getBoundingClientRect();
    expect(host.width).toBe(320);
    expect([box.left, box.width]).toEqual([host.left, host.width]);
  });

  for (const shape of ['square', 'circular'] as const) {
    it(`icon only (${shape}), in a host the parent widens: the native button keeps its square box`, async () => {
      const element = await mount({ iconStart: 'plus', label: 'Add', shape });
      element.style.inlineSize = '320px';
      const box = control(element).getBoundingClientRect();
      const height = Number.parseFloat(resolved('height', HEIGHT.default));
      expect([box.width, box.height]).toEqual([height, height]);
    });
  }
});

describe('focus', () => {
  for (const severity of NPH_BUTTON_SEVERITIES) {
    it(`${severity}: Tab shows the border in the severity color and the halo outside`, async () => {
      const before = document.createElement('input');
      document.body.append(before);
      const element = await mount({ severity, size: 'default', text: 'Save' });
      before.focus();
      await userEvent.tab();
      const button = control(element);
      expect(element.shadowRoot?.activeElement).toBe(button);
      const border = getComputedStyle(button, '::before');
      const halo = getComputedStyle(button, '::after');
      const [borderToken, haloToken] = FOCUS[severity];
      expect(border.borderTopColor).toBe(resolved('color', borderToken));
      expect(border.borderTopWidth).toBe(resolved('width', '--nph-border-width'));
      expect(border.borderTopLeftRadius).toBe(resolved('border-top-left-radius', '--nph-focus-border-radius-control'));
      expect(halo.borderTopColor).toBe(resolved('color', haloToken));
      expect(halo.borderTopWidth).toBe(resolved('width', '--nph-focus-ring-width'));
      expect(halo.borderTopLeftRadius).toBe(resolved('border-top-left-radius', '--nph-focus-radius-control-with-border'));
      /* Outside, without changing the size: 1 px of border and 4 px of halo. */
      const box = button.getBoundingClientRect();
      const borderWidth = Number.parseFloat(resolved('width', '--nph-border-width'));
      const ringWidth = Number.parseFloat(resolved('width', '--nph-focus-ring-width'));
      expect(Number.parseFloat(border.width)).toBeCloseTo(box.width + 2 * borderWidth, 2);
      expect(Number.parseFloat(halo.height)).toBeCloseTo(box.height + 2 * (borderWidth + ringWidth), 2);
    });
  }

  it('the focus hook --nph-button-focus-border recolors the border only, in every severity (DSA-72)', async () => {
    for (const severity of NPH_BUTTON_SEVERITIES) {
      const before = document.createElement('input');
      document.body.append(before);
      const element = await mount({ severity, size: 'default', text: 'Save' });
      element.style.setProperty('--nph-button-focus-border', 'var(--nph-focus-border)');
      before.focus();
      await userEvent.tab();
      const border = getComputedStyle(control(element), '::before');
      const halo = getComputedStyle(control(element), '::after');
      expect(border.borderTopColor, severity).toBe(resolved('color', '--nph-focus-border'));
      expect(halo.borderTopColor, severity).toBe(resolved('color', FOCUS[severity][1]));
    }
  });

  it('in a part of the screen with another brand and another scheme, the solid text and the halo are the local ones (P67)', async () => {
    const part = scope();
    const before = document.createElement('input');
    const info = document.createElement('nph-button');
    Object.assign(info, { severity: 'info', text: 'Save' });
    const primary = document.createElement('nph-button');
    Object.assign(primary, { severity: 'primary', text: 'Save' });
    part.append(info, before, primary);
    await Promise.all([info.updateComplete, primary.updateComplete]);
    const onSolid = resolvedIn(part, 'color', '--nph-status-on-solid');
    const halo = resolvedIn(part, 'color', '--nph-focus-halo');
    expect(onSolid).not.toBe(resolved('color', '--nph-status-on-solid'));
    expect(halo).not.toBe(resolved('color', '--nph-focus-halo'));
    expect(getComputedStyle(control(info)).color).toBe(onSolid);
    before.focus();
    await userEvent.tab();
    expect(primary.shadowRoot?.activeElement).toBe(control(primary));
    expect(getComputedStyle(control(primary), '::after').borderTopColor).toBe(halo);
  });

  it('a mouse click does not draw the focus', async () => {
    const element = await mount({ text: 'Save' });
    await userEvent.click(control(element));
    expect(getComputedStyle(control(element), '::before').content).toBe('none');
  });

  it('host focus goes to the native button', async () => {
    const element = await mount({ text: 'Save' });
    element.focus();
    expect(element.shadowRoot?.activeElement).toBe(control(element));
  });
});

describe('action and keyboard', () => {
  it('click, Enter and Space fire click on the host', async () => {
    const element = await mount({ text: 'Save' });
    const clicks = vi.fn();
    element.addEventListener('click', clicks);
    await userEvent.click(control(element));
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(clicks).toHaveBeenCalledTimes(3);
  });

  it('the inner button is type=button: it does not submit a form', async () => {
    const element = await mount();
    expect(control(element).type).toBe('button');
  });
});

describe('disabled', () => {
  it('leaves the Tab order, does not fire click and stays at state/disabled-opacity', async () => {
    const before = document.createElement('input');
    document.body.append(before);
    const element = await mount({ text: 'Save', disabled: true });
    const clicks = vi.fn();
    element.addEventListener('click', clicks);
    before.focus();
    await userEvent.tab();
    expect(element.shadowRoot?.activeElement ?? null).toBeNull();
    element.click();
    control(element).click();
    expect(clicks).not.toHaveBeenCalled();
    expect(control(element).disabled).toBe(true);
    expect(getComputedStyle(element).opacity).toBe(resolved('opacity', '--nph-state-disabled-opacity'));
  });

  it('on hover, the colors stay the resting ones', async () => {
    const element = await mount({ text: 'Save', disabled: true });
    const rest = getComputedStyle(control(element)).backgroundColor;
    await userEvent.hover(element, { force: true });
    expect(getComputedStyle(control(element)).backgroundColor).toBe(rest);
  });
});

describe('loading', () => {
  it('the spinner replaces the start icon, the end one disappears and the text stays', async () => {
    const element = await mount({ text: 'Save', iconStart: 'plus', iconEnd: 'chevron-down', loading: true });
    const button = control(element);
    expect([...button.children].map((node) => node.tagName.toLowerCase())).toEqual(['nph-spinner', 'span']);
    expect(button.querySelector('nph-spinner')?.getAttribute('size')).toBe('sm');
    expect(button.querySelector('nph-spinner')?.getAttribute('aria-hidden')).toBe('true');
    expect(element.textContent).toBe('Save');
    expect(button.querySelector<HTMLSlotElement>('.text slot')?.assignedNodes().map((node) => node.textContent)).toEqual(['Save']);
  });

  it('stays focusable, announces busy and does not fire click', async () => {
    /* Tab starts from a field before the button, not from the focus the previous test left behind. */
    const before = document.createElement('input');
    document.body.append(before);
    const element = await mount({ text: 'Save', loading: true });
    const clicks = vi.fn();
    element.addEventListener('click', clicks);
    before.focus();
    await userEvent.tab();
    expect([document.activeElement?.tagName, element.shadowRoot?.activeElement?.tagName]).toEqual(['NPH-BUTTON', 'BUTTON']);
    await userEvent.keyboard('{Enter}');
    await userEvent.click(control(element), { force: true });
    element.click();
    expect(clicks).not.toHaveBeenCalled();
    expect(control(element).getAttribute('aria-disabled')).toBe('true');
    expect(control(element).getAttribute('aria-busy')).toBe('true');
    expect(getComputedStyle(element).opacity).toBe('1');
  });

  it('in icon only, the spinner is sm in compact and md in default and large', async () => {
    const sizes: Record<NphButtonSize, string> = { compact: 'sm', default: 'md', large: 'md' };
    for (const size of NPH_BUTTON_SIZES) {
      const element = await mount({ size, iconStart: 'plus', label: 'Add', loading: true });
      const children = [...control(element).children];
      expect(children.map((node) => node.tagName.toLowerCase())).toEqual(['nph-spinner']);
      expect(children[0]?.getAttribute('size')).toBe(sizes[size]);
      element.remove();
    }
  });

  it('the spinner inherits the text color', async () => {
    const element = await mount({ severity: 'danger', emphasis: 'light', text: 'Delete', loading: true });
    const spinner = control(element).querySelector('nph-spinner');
    expect(spinner && getComputedStyle(spinner).color).toBe(resolved('color', '--nph-color-destructive-on-surface'));
  });
});

describe('solid icon in hover-active (P88)', () => {
  const ICONS = { text: 'Save', iconStart: 'plus', iconEnd: 'chevron-down' } as const;

  it('at rest, the start and end icons are light', async () => {
    const element = await mount(ICONS);
    expect(await visibleVariants(control(element))).toEqual(['light', 'light']);
  });

  it('on hover, they turn solid, with the same names and size sm', async () => {
    const element = await mount(ICONS);
    const button = control(element);
    await userEvent.hover(button);
    const icons = await visibleIcons(button);
    expect(icons.map((icon) => icon.getAttribute('variant'))).toEqual(['solid', 'solid']);
    expect(icons.map((icon) => icon.getAttribute('name'))).toEqual(['plus', 'chevron-down']);
    expect(icons.map((icon) => icon.getAttribute('size'))).toEqual(['sm', 'sm']);
    await userEvent.unhover(button);
    expect(await visibleVariants(button)).toEqual(['light', 'light']);
  });

  it('while pressed with the keyboard, they turn solid', async () => {
    const element = await mount(ICONS);
    await tabInto(element);
    await userEvent.keyboard('{Space>}');
    try {
      expect(control(element).matches(':active')).toBe(true);
      expect(await visibleVariants(control(element))).toEqual(['solid', 'solid']);
    } finally {
      await userEvent.keyboard('{/Space}');
    }
  });

  it('keyboard focus without hover keeps them light', async () => {
    const element = await mount(ICONS);
    await tabInto(element);
    expect(control(element).matches(':focus-visible')).toBe(true);
    expect(await visibleVariants(control(element))).toEqual(['light', 'light']);
  });

  it('disabled, on hover, keeps them light', async () => {
    const element = await mount({ ...ICONS, disabled: true });
    await userEvent.hover(element, { force: true });
    expect(await visibleVariants(control(element))).toEqual(['light', 'light']);
  });

  it('loading, on hover, draws no icon', async () => {
    const element = await mount({ ...ICONS, loading: true });
    await userEvent.hover(control(element));
    expect(control(element).querySelector('nph-icon')).toBeNull();
  });

  for (const [severity, emphasis] of [
    ['primary', 'solid'],
    ['info', 'solid'],
    ['primary', 'light'],
    ['danger', 'outline'],
  ] as const) {
    it(`${severity} ${emphasis}: the solid icon has the hover text color of the pair`, async () => {
      const pair = PAIRS.find(([s, e]) => s === severity && e === emphasis)?.[2];
      if (!pair) throw new Error('no pair');
      const element = await mount({ severity, emphasis, ...ICONS });
      const button = control(element);
      await userEvent.hover(button);
      const expected = resolved('color', pair.fgHover ?? pair.fg);
      expect((await visibleIcons(button)).map((icon) => getComputedStyle(icon).color)).toEqual([expected, expected]);
    });
  }

  it('the width stays and the name stays the text', async () => {
    const element = await mount(ICONS);
    const button = control(element);
    await visibleIcons(button);
    const rest = button.getBoundingClientRect().width;
    await userEvent.hover(button);
    await visibleIcons(button);
    expect(button.getBoundingClientRect().width).toBe(rest);
    expect(await axName(button)).toBe('Save');
  });

  it('all four icons are decorative', async () => {
    const element = await mount(ICONS);
    const icons = [...control(element).querySelectorAll('nph-icon')];
    await Promise.all(icons.map((icon) => icon.updateComplete));
    expect(icons.map((icon) => icon.getAttribute('aria-hidden'))).toEqual(['true', 'true', 'true', 'true']);
  });
});

describe('solid icon in hover-active, icon only (P88, amendment of 27/10/2026)', () => {
  const ICON_ONLY = { iconStart: 'plus', label: 'Add' } as const;

  it('at rest, the single icon is light', async () => {
    const element = await mount(ICON_ONLY);
    expect(await visibleVariants(control(element))).toEqual(['light']);
  });

  for (const size of NPH_BUTTON_SIZES) {
    it(`${size}: on hover, it turns solid, with the same name and the size of the box`, async () => {
      const element = await mount({ ...ICON_ONLY, size });
      const button = control(element);
      await userEvent.hover(button);
      const icons = await visibleIcons(button);
      expect(icons.map((icon) => icon.getAttribute('variant'))).toEqual(['solid']);
      expect(icons.map((icon) => icon.getAttribute('name'))).toEqual(['plus']);
      expect(icons.map((icon) => icon.getAttribute('size'))).toEqual([{ compact: 'sm', default: 'md', large: 'lg' }[size]]);
      await userEvent.unhover(button);
      expect(await visibleVariants(button)).toEqual(['light']);
    });
  }

  it('the end icon swaps too, and so does the circular shape', async () => {
    const element = await mount({ iconEnd: 'xmark', label: 'Close', shape: 'circular' });
    const button = control(element);
    expect(await visibleVariants(button)).toEqual(['light']);
    await userEvent.hover(button);
    const icons = await visibleIcons(button);
    expect(icons.map((icon) => [icon.getAttribute('name'), icon.getAttribute('variant')])).toEqual([['xmark', 'solid']]);
  });

  it('while pressed with the keyboard, it turns solid', async () => {
    const element = await mount(ICON_ONLY);
    await tabInto(element);
    await userEvent.keyboard('{Space>}');
    try {
      expect(control(element).matches(':active')).toBe(true);
      expect(await visibleVariants(control(element))).toEqual(['solid']);
    } finally {
      await userEvent.keyboard('{/Space}');
    }
  });

  it('keyboard focus without hover keeps it light', async () => {
    const element = await mount(ICON_ONLY);
    await tabInto(element);
    expect(control(element).matches(':focus-visible')).toBe(true);
    expect(await visibleVariants(control(element))).toEqual(['light']);
  });

  it('disabled, on hover, keeps it light', async () => {
    const element = await mount({ ...ICON_ONLY, disabled: true });
    await userEvent.hover(element, { force: true });
    expect(await visibleVariants(control(element))).toEqual(['light']);
  });

  it('loading, on hover, draws the spinner and no icon', async () => {
    const element = await mount({ ...ICON_ONLY, loading: true });
    await userEvent.hover(control(element));
    expect(control(element).querySelector('nph-icon')).toBeNull();
    expect(control(element).querySelector('nph-spinner')).not.toBeNull();
  });

  for (const [severity, emphasis] of [
    ['primary', 'solid'],
    ['info', 'solid'],
    ['primary', 'light'],
    ['danger', 'outline'],
  ] as const) {
    it(`${severity} ${emphasis}: the solid icon has the hover text color of the pair`, async () => {
      const pair = PAIRS.find(([s, e]) => s === severity && e === emphasis)?.[2];
      if (!pair) throw new Error('no pair');
      const element = await mount({ severity, emphasis, ...ICON_ONLY });
      const button = control(element);
      await userEvent.hover(button);
      const expected = resolved('color', pair.fgHover ?? pair.fg);
      expect((await visibleIcons(button)).map((icon) => getComputedStyle(icon).color)).toEqual([expected]);
    });
  }

  it('the box stays square and the name stays the label', async () => {
    const element = await mount(ICON_ONLY);
    const button = control(element);
    await visibleIcons(button);
    const rest = button.getBoundingClientRect();
    await userEvent.hover(button);
    await visibleIcons(button);
    const hover = button.getBoundingClientRect();
    expect([hover.width, hover.height]).toEqual([rest.width, rest.height]);
    expect(await axName(button)).toBe('Add');
  });
});

describe('accessible name', () => {
  it('with text, the name is the text and there is no aria-label', async () => {
    const element = await mount({ text: 'Save', label: 'ignored' });
    expect(control(element).hasAttribute('aria-label')).toBe(false);
    expect(await axName(control(element))).toBe('Save');
  });

  it('icon only: aria-label comes from label and the icon is decorative', async () => {
    const element = await mount({ iconEnd: 'xmark', label: 'Close' });
    expect(control(element).getAttribute('aria-label')).toBe('Close');
    const icons = [...control(element).querySelectorAll('nph-icon')];
    await Promise.all(icons.map((icon) => icon.updateComplete));
    expect(icons.map((icon) => icon.getAttribute('aria-hidden'))).toEqual(['true', 'true']);
  });
});

describe('mount and invalid input', () => {
  it('removed or undefined text becomes icon only, without breaking the render', async () => {
    const element = await mount({ text: 'Save', iconStart: 'plus', label: 'Add' }, true);
    element.removeAttribute('text');
    element.text = null as unknown as string;
    await element.updateComplete;
    expect(control(element).querySelector('.text')).toBeNull();
    expect(control(element).getAttribute('aria-label')).toBe('Add');
    element.text = undefined as unknown as string;
    await element.updateComplete;
    expect(control(element).getAttribute('aria-label')).toBe('Add');
  });

  it('no text and no icon is a mount: nothing and no error', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const element = await mount({});
    expect(element.shadowRoot?.querySelector('button')).toBeNull();
    expect(element.getBoundingClientRect().width).toBe(0);
    expect(error).not.toHaveBeenCalled();
  });

  const cases: ReadonlyArray<readonly [string, Props, number]> = [
    ['severity outside the list', { severity: 'neutral' as NphButtonSeverity, text: 'Save' }, 1],
    ['emphasis outside the list', { emphasis: 'link' as NphButtonEmphasis, text: 'Save' }, 1],
    ['outline in info (B1)', { severity: 'info', emphasis: 'outline', text: 'Save' }, 1],
    ['ghost in success (B1)', { severity: 'success', emphasis: 'ghost', text: 'Save' }, 1],
    ['light in secondary, with text (B1, DSA-64)', { severity: 'secondary', emphasis: 'light', text: 'Save' }, 1],
    ['light in secondary, icon only (B1, DSA-64)', { severity: 'secondary', emphasis: 'light', iconStart: 'plus', label: 'Add' }, 1],
    ['size outside the list', { size: 'small' as NphButtonSize, text: 'Save' }, 1],
    ['icon outside the core', { text: 'Save', iconStart: 'not-a-core-name' }, 1],
    ['icon only without label', { iconStart: 'plus' }, 1],
    ['two icons without text', { iconStart: 'plus', iconEnd: 'xmark', label: 'More' }, 1],
    ['shape outside the list', { shape: 'round' as NphButtonShape, iconStart: 'plus', label: 'Add' }, 1],
    ['circular with text (P86)', { shape: 'circular', text: 'Save' }, 1],
    ['accumulates the causes', { severity: 'neutral' as NphButtonSeverity, size: 'small' as NphButtonSize, iconStart: 'not-a-core-name', text: 'Save' }, 3],
  ];
  for (const [name, props, count] of cases) {
    it(`${name}: nothing and ${count} error(s)`, async () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      const element = await mount(props);
      expect(error).toHaveBeenCalledTimes(count);
      expect(element.shadowRoot?.querySelector('button')).toBeNull();
      expect(element.getBoundingClientRect().width).toBe(0);
    });
  }
});

describe('shape of the icon-only button (P86)', () => {
  for (const size of NPH_BUTTON_SIZES) {
    it(`${size}: square on radius/control and circular on radius/full, at the same size`, async () => {
      const height = Number.parseFloat(resolved('height', HEIGHT[size]));
      const square = await mount({ size, iconStart: 'plus', label: 'Add' });
      const circular = await mount({ size, iconStart: 'plus', label: 'Add', shape: 'circular' });
      expect(getComputedStyle(control(square)).borderTopLeftRadius).toBe(
        resolved('border-top-left-radius', '--nph-radius-control'),
      );
      expect(getComputedStyle(control(circular)).borderTopLeftRadius).toBe(
        resolved('border-top-left-radius', '--nph-radius-full'),
      );
      for (const element of [square, circular]) {
        const box = control(element).getBoundingClientRect();
        expect([box.width, box.height]).toEqual([height, height]);
      }
      expect(circular.getAttribute('shape')).toBe('circular');
    });
  }

  it('circular: Tab draws the focus border and halo on radius/full, outside the box', async () => {
    const element = await mount({ size: 'default', iconStart: 'plus', label: 'Add', shape: 'circular' });
    await tabInto(element);
    const button = control(element);
    const border = getComputedStyle(button, '::before');
    const halo = getComputedStyle(button, '::after');
    const full = resolved('border-top-left-radius', '--nph-radius-full');
    expect([border.borderTopLeftRadius, halo.borderTopLeftRadius]).toEqual([full, full]);
    expect(border.borderTopColor).toBe(resolved('color', '--nph-color-primary'));
    expect(halo.borderTopColor).toBe(resolved('color', '--nph-focus-halo'));
    const box = button.getBoundingClientRect();
    const borderWidth = Number.parseFloat(resolved('width', '--nph-border-width'));
    const ringWidth = Number.parseFloat(resolved('width', '--nph-focus-ring-width'));
    expect(Number.parseFloat(halo.width)).toBeCloseTo(box.width + 2 * (borderWidth + ringWidth), 2);
  });

  it('circular outline: the inside border follows the corners at rest and on hover', async () => {
    const element = await mount({ emphasis: 'outline', iconStart: 'plus', label: 'Add', shape: 'circular' });
    const button = control(element);
    const full = resolved('border-top-left-radius', '--nph-radius-full');
    expect(insetColor(button)).toBe(resolved('color', '--nph-color-primary-on-surface'));
    await userEvent.hover(button);
    expect(getComputedStyle(button).borderTopLeftRadius).toBe(full);
    expect(insetColor(button)).toBe(resolved('color', '--nph-color-primary-on-surface-hover'));
  });

  it('circular disabled stays at state/disabled-opacity', async () => {
    const element = await mount({ iconStart: 'plus', label: 'Add', shape: 'circular', disabled: true });
    expect(getComputedStyle(element).opacity).toBe(resolved('opacity', '--nph-state-disabled-opacity'));
    expect(getComputedStyle(control(element)).borderTopLeftRadius).toBe(resolved('border-top-left-radius', '--nph-radius-full'));
  });

  it('circular loading: the spinner takes the icon place, centered, and the corners stay round', async () => {
    const element = await mount({ iconStart: 'plus', label: 'Add', shape: 'circular', loading: true });
    const button = control(element);
    const spinner = button.querySelector('nph-spinner');
    expect([...button.children].map((node) => node.tagName.toLowerCase())).toEqual(['nph-spinner']);
    expect(getComputedStyle(button).borderTopLeftRadius).toBe(resolved('border-top-left-radius', '--nph-radius-full'));
    const box = button.getBoundingClientRect();
    const glyph = (spinner as Element).getBoundingClientRect();
    expect(glyph.left + glyph.width / 2).toBeCloseTo(box.left + box.width / 2, 0);
    expect(glyph.top + glyph.height / 2).toBeCloseTo(box.top + box.height / 2, 0);
  });

  it('the shape does not touch the button with text', async () => {
    const element = await mount({ text: 'Save', shape: 'square' });
    expect(getComputedStyle(control(element)).borderTopLeftRadius).toBe(resolved('border-top-left-radius', '--nph-radius-control'));
  });
});

describe('tooltip of the icon-only button (P86)', () => {
  it('renders one nph-tooltip next to the native button, with the label as its text and as the name', async () => {
    const element = await mount({ iconStart: 'xmark', label: 'Close' });
    const tooltips = element.shadowRoot?.querySelectorAll('nph-tooltip') ?? [];
    expect(tooltips.length).toBe(1);
    const tooltip = tooltipOf(element);
    expect(tooltip.getAttribute('for')).toBe(control(element).id);
    expect([tooltip.text, tooltip.relation]).toEqual(['Close', 'name']);
    expect(control(element).getAttribute('aria-labelledby')?.split(' ')).toContain(tooltip.id);
    expect(control(element).hasAttribute('aria-describedby')).toBe(false);
  });

  it('the button with text has no tooltip', async () => {
    const element = await mount({ text: 'Save', iconStart: 'plus' });
    expect(element.shadowRoot?.querySelector('nph-tooltip')).toBeNull();
    expect(control(element).hasAttribute('aria-labelledby')).toBe(false);
  });

  it('the browser announces the label once, as the name, closed and open', async () => {
    const element = await mount({ severity: 'secondary', emphasis: 'ghost', iconStart: 'xmark', label: 'Close' });
    expect(await axName(control(element))).toBe('Close');
    expect(await axDescription(control(element))).toBe('');
    await tabInto(element);
    expect(tooltipOf(element).open).toBe(true);
    expect(await axName(control(element))).toBe('Close');
    expect(await axDescription(control(element))).toBe('');
  });

  it('a new label changes the balloon and the name', async () => {
    const element = await mount({ iconStart: 'xmark', label: 'Close' });
    element.label = 'Close panel';
    await element.updateComplete;
    await tooltipOf(element).updateComplete;
    expect(tooltipOf(element).text).toBe('Close panel');
    expect(await axName(control(element))).toBe('Close panel');
  });

  it('keyboard focus opens it at once; Esc closes it and the focus stays', async () => {
    const element = await mount({ iconStart: 'xmark', label: 'Close' });
    await tabInto(element);
    const tooltip = tooltipOf(element);
    await tooltip.updateComplete;
    expect([tooltip.open, isShown(tooltip)]).toEqual([true, true]);
    await userEvent.keyboard('{Escape}');
    expect(tooltip.open).toBe(false);
    expect(element.shadowRoot?.activeElement).toBe(control(element));
  });

  it('the pointer opens it only after motion/hover-delay', async () => {
    const element = await mount({ iconStart: 'xmark', label: 'Close' });
    const tooltip = tooltipOf(element);
    await userEvent.hover(control(element));
    expect(tooltip.open).toBe(false);
    await vi.waitFor(() => expect(tooltip.open).toBe(true), { timeout: 2000 });
    await tooltip.updateComplete;
    expect(isShown(tooltip)).toBe(true);
  });

  it('Enter and Space fire click and leave the open balloon alone', async () => {
    const element = await mount({ iconStart: 'xmark', label: 'Close' });
    const clicks = vi.fn();
    element.addEventListener('click', clicks);
    await tabInto(element);
    const tooltip = tooltipOf(element);
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(clicks).toHaveBeenCalledTimes(2);
    expect(tooltip.open).toBe(true);
  });

  it('disabled: no balloon on hover, and the name stays', async () => {
    const element = await mount({ iconStart: 'xmark', label: 'Close', disabled: true });
    const tooltip = tooltipOf(element);
    await userEvent.hover(element, { force: true });
    await pause(Number.parseFloat(resolved('transition-duration', '--nph-motion-hover-delay')) * 1000 + 200);
    expect(tooltip.open).toBe(false);
    expect(await axName(control(element))).toBe('Close');
  });

  it('an open balloon closes when the button is disabled', async () => {
    const element = await mount({ iconStart: 'xmark', label: 'Close' });
    await tabInto(element);
    const tooltip = tooltipOf(element);
    expect(tooltip.open).toBe(true);
    element.disabled = true;
    await element.updateComplete;
    await vi.waitFor(() => expect(tooltip.open).toBe(false));
  });

  it('loading: still focusable, the balloon opens and the click stays blocked', async () => {
    const element = await mount({ iconStart: 'xmark', label: 'Close', loading: true });
    const clicks = vi.fn();
    element.addEventListener('click', clicks);
    await tabInto(element);
    expect(tooltipOf(element).open).toBe(true);
    await userEvent.keyboard('{Enter}');
    expect(clicks).not.toHaveBeenCalled();
  });

  it('a click on the open balloon does not reach the consumer; a click on the button does', async () => {
    const element = await mount({ severity: 'danger', emphasis: 'ghost', iconStart: 'trash', label: 'Delete' });
    const capture = vi.fn();
    const bubble = vi.fn();
    const outside = vi.fn();
    element.addEventListener('click', capture, { capture: true });
    element.addEventListener('click', bubble);
    document.body.addEventListener('click', outside);
    await tabInto(element);
    const tooltip = tooltipOf(element);
    await tooltip.updateComplete;
    expect(isShown(tooltip)).toBe(true);
    const balloon = tooltip.shadowRoot?.querySelector<HTMLElement>('.bubble');
    await userEvent.click(balloon as HTMLElement);
    expect([capture, bubble, outside].map((spy) => spy.mock.calls.length)).toEqual([0, 0, 0]);
    await userEvent.click(control(element));
    expect([capture, bubble, outside].map((spy) => spy.mock.calls.length)).toEqual([1, 1, 1]);
    document.body.removeEventListener('click', outside);
  });

  it('switching between text and icon only keeps the native button and its focus', async () => {
    const element = await mount({ shape: 'square', iconStart: 'plus', label: 'Add' });
    await tabInto(element);
    const first = control(element);
    element.text = 'Add';
    await element.updateComplete;
    expect(control(element)).toBe(first);
    expect(element.shadowRoot?.activeElement).toBe(first);
    expect(element.shadowRoot?.querySelector('nph-tooltip')).toBeNull();
    element.text = '';
    await element.updateComplete;
    expect(control(element)).toBe(first);
    expect(element.shadowRoot?.activeElement).toBe(first);
    const tooltip = tooltipOf(element);
    expect(tooltip.getAttribute('for')).toBe(first.id);
    /* The new balloon sees the keyboard focus already on the button: it opens, and Esc closes it. */
    await tooltip.updateComplete;
    await vi.waitFor(() => expect(isShown(tooltip)).toBe(true));
    await userEvent.keyboard('{Escape}');
    expect(tooltip.open).toBe(false);
    expect(element.shadowRoot?.activeElement).toBe(first);
  });

  it('touch never opens it', async () => {
    const element = await mount({ iconStart: 'xmark', label: 'Close' });
    const tooltip = tooltipOf(element);
    control(element).dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' }));
    await pause(Number.parseFloat(resolved('transition-duration', '--nph-motion-hover-delay')) * 1000 + 200);
    expect(tooltip.open).toBe(false);
  });
});

describe('the trigger of an open popover or menu (P111, amends P68; DSA-67 D-2)', () => {
  const TRIGGER = { severity: 'secondary', text: 'Filters', iconStart: 'plus' } as const;

  async function open(props: Props = TRIGGER, haspopup = 'dialog'): Promise<NphButton> {
    const element = await mount(props);
    element.setAttribute('aria-haspopup', haspopup);
    element.setAttribute('aria-expanded', 'true');
    await element.updateComplete;
    return element;
  }

  it('open, it draws hover-active at rest: the hover background, the hover color and the solid icon', async () => {
    const closed = await mount(TRIGGER);
    const restBackground = getComputedStyle(control(closed)).backgroundColor;
    const element = await open();
    const style = getComputedStyle(control(element));
    expect(style.backgroundColor).toBe(resolved('background-color', '--nph-button-secondary-solid-background-hover'));
    expect(style.backgroundColor).not.toBe(restBackground);
    expect(await visibleVariants(control(element))).toEqual(['solid']);
    expect(element.hasAttribute('data-nph-open')).toBe(true);
  });

  it('open, the icon-only trigger swaps its icon too and reads the icon-button token', async () => {
    const element = await open({ severity: 'secondary', iconStart: 'plus', label: 'Add' });
    expect(getComputedStyle(control(element)).backgroundColor).toBe(
      resolved('background-color', '--nph-icon-button-secondary-solid-background-hover'),
    );
    expect(await visibleVariants(control(element))).toEqual(['solid']);
  });

  it('closed again, it goes back to the resting look', async () => {
    const closed = await mount(TRIGGER);
    const rest = getComputedStyle(control(closed)).backgroundColor;
    const element = await open();
    element.setAttribute('aria-expanded', 'false');
    await element.updateComplete;
    expect(getComputedStyle(control(element)).backgroundColor).toBe(rest);
    expect(await visibleVariants(control(element))).toEqual(['light']);
    expect(element.hasAttribute('data-nph-open')).toBe(false);
  });

  it('hands aria-haspopup and aria-expanded to the native button, which is the element with a role', async () => {
    const element = await open();
    expect(control(element).getAttribute('aria-haspopup')).toBe('dialog');
    expect(control(element).getAttribute('aria-expanded')).toBe('true');
    element.setAttribute('aria-expanded', 'false');
    await element.updateComplete;
    expect(control(element).getAttribute('aria-expanded')).toBe('false');
  });

  it('the menu trigger of nph-dropdown-menu draws the same open look as the popover trigger (DSA-67 D-2)', async () => {
    const closed = await mount(TRIGGER);
    const restBackground = getComputedStyle(control(closed)).backgroundColor;
    const element = await open(TRIGGER, 'menu');
    const style = getComputedStyle(control(element));
    expect(style.backgroundColor).toBe(resolved('background-color', '--nph-button-secondary-solid-background-hover'));
    expect(style.backgroundColor).not.toBe(restBackground);
    expect(await visibleVariants(control(element))).toEqual(['solid']);
    expect(element.hasAttribute('data-nph-open')).toBe(true);
  });

  it('the menu trigger hands aria-haspopup="menu" and aria-expanded to the native button', async () => {
    const element = await open(TRIGGER, 'menu');
    expect(control(element).getAttribute('aria-haspopup')).toBe('menu');
    expect(control(element).getAttribute('aria-expanded')).toBe('true');
    element.setAttribute('aria-expanded', 'false');
    await element.updateComplete;
    expect(control(element).getAttribute('aria-expanded')).toBe('false');
  });

  it('the menu trigger closed, or with aria-expanded absent, keeps the resting look', async () => {
    const closed = await mount(TRIGGER);
    const rest = getComputedStyle(control(closed)).backgroundColor;
    const element = await mount(TRIGGER);
    element.setAttribute('aria-haspopup', 'menu');
    element.setAttribute('aria-expanded', 'false');
    await element.updateComplete;
    expect(getComputedStyle(control(element)).backgroundColor).toBe(rest);
    expect(element.hasAttribute('data-nph-open')).toBe(false);
    expect(control(element).getAttribute('aria-expanded')).toBe('false');
    element.removeAttribute('aria-expanded');
    await element.updateComplete;
    expect(getComputedStyle(control(element)).backgroundColor).toBe(rest);
    expect(element.hasAttribute('data-nph-open')).toBe(false);
  });

  it('any other aria-haspopup, such as listbox, changes nothing', async () => {
    const closed = await mount(TRIGGER);
    const rest = getComputedStyle(control(closed)).backgroundColor;
    const element = await open(TRIGGER, 'listbox');
    expect(getComputedStyle(control(element)).backgroundColor).toBe(rest);
    expect(await visibleVariants(control(element))).toEqual(['light']);
    expect(element.hasAttribute('data-nph-open')).toBe(false);
    expect(control(element).hasAttribute('aria-haspopup')).toBe(false);
    expect(control(element).hasAttribute('aria-expanded')).toBe(false);
  });

  it('a disabled trigger does not draw the open look', async () => {
    const closed = await mount({ ...TRIGGER, disabled: true });
    const rest = getComputedStyle(control(closed)).backgroundColor;
    const element = await open({ ...TRIGGER, disabled: true });
    expect(getComputedStyle(control(element)).backgroundColor).toBe(rest);
  });

  it('without aria-haspopup, aria-expanded alone draws no open look (it is handed to the native button since P121)', async () => {
    const closed = await mount(TRIGGER);
    const rest = getComputedStyle(control(closed)).backgroundColor;
    const element = await mount(TRIGGER);
    element.setAttribute('aria-expanded', 'true');
    await element.updateComplete;
    expect(element.hasAttribute('data-nph-open')).toBe(false);
    expect(getComputedStyle(control(element)).backgroundColor).toBe(rest);
  });
});

describe('the trigger of a disclosure (P121, amends P68 after P111 and P116; DSA-78)', () => {
  const TRIGGER = { severity: 'secondary', emphasis: 'ghost', text: 'Show details', iconEnd: 'chevron-down' } as const;

  it('hands a true or a false aria-expanded of the host to the native button, with no haspopup', async () => {
    const element = await mount(TRIGGER);
    expect(control(element).hasAttribute('aria-expanded')).toBe(false);
    element.setAttribute('aria-expanded', 'true');
    await element.updateComplete;
    expect(control(element).getAttribute('aria-expanded')).toBe('true');
    element.setAttribute('aria-expanded', 'false');
    await element.updateComplete;
    expect(control(element).getAttribute('aria-expanded')).toBe('false');
    element.removeAttribute('aria-expanded');
    await element.updateComplete;
    expect(control(element).hasAttribute('aria-expanded')).toBe(false);
  });

  it('draws nothing new: no hover-active, no solid icon, no marker, the same background', async () => {
    const closed = await mount(TRIGGER);
    const element = await mount(TRIGGER);
    element.setAttribute('aria-expanded', 'true');
    await element.updateComplete;
    expect(getComputedStyle(control(element)).backgroundColor).toBe(getComputedStyle(control(closed)).backgroundColor);
    expect(getComputedStyle(control(element)).color).toBe(getComputedStyle(control(closed)).color);
    expect(await visibleVariants(control(element))).toEqual(await visibleVariants(control(closed)));
    expect(element.hasAttribute('data-nph-open')).toBe(false);
    expect(control(element).hasAttribute('aria-haspopup')).toBe(false);
    expect(getComputedStyle(element).opacity).toBe(getComputedStyle(closed).opacity);
  });

  it('a value that is not true or false is not handed over', async () => {
    const element = await mount(TRIGGER);
    for (const value of ['mixed', '', 'yes']) {
      element.setAttribute('aria-expanded', value);
      await element.updateComplete;
      expect(control(element).hasAttribute('aria-expanded'), value).toBe(false);
    }
  });

  it('a host without aria-expanded stays as it was: no attribute on the native button', async () => {
    for (const props of [TRIGGER, { text: 'Save' }, { severity: 'secondary', iconStart: 'plus', label: 'Add' }] as const) {
      const element = await mount(props as Props);
      expect(control(element).hasAttribute('aria-expanded')).toBe(false);
      expect(control(element).hasAttribute('aria-haspopup')).toBe(false);
      expect(control(element).hasAttribute('aria-controls')).toBe(false);
    }
  });

  it('with aria-haspopup dialog or menu the look and the handed attributes are the ones of P111', async () => {
    const closed = await mount(TRIGGER);
    const rest = getComputedStyle(control(closed)).backgroundColor;
    for (const haspopup of ['dialog', 'menu']) {
      const element = await mount(TRIGGER);
      element.setAttribute('aria-haspopup', haspopup);
      element.setAttribute('aria-expanded', 'true');
      await element.updateComplete;
      expect(element.hasAttribute('data-nph-open'), haspopup).toBe(true);
      expect(getComputedStyle(control(element)).backgroundColor, haspopup).not.toBe(rest);
      expect(control(element).getAttribute('aria-haspopup'), haspopup).toBe(haspopup);
      expect(control(element).getAttribute('aria-expanded'), haspopup).toBe('true');
    }
  });

  it('with any other aria-haspopup the native button gets nothing, as before', async () => {
    const element = await mount(TRIGGER);
    element.setAttribute('aria-haspopup', 'listbox');
    element.setAttribute('aria-expanded', 'true');
    await element.updateComplete;
    expect(control(element).hasAttribute('aria-expanded')).toBe(false);
    expect(control(element).hasAttribute('aria-haspopup')).toBe(false);
  });

  it('the icon-only button hands it over too, with the look of the icon-only button', async () => {
    const closed = await mount({ severity: 'secondary', iconStart: 'plus', label: 'Add' });
    const element = await mount({ severity: 'secondary', iconStart: 'plus', label: 'Add' });
    element.setAttribute('aria-expanded', 'false');
    await element.updateComplete;
    expect(control(element).getAttribute('aria-expanded')).toBe('false');
    expect(getComputedStyle(control(element)).backgroundColor).toBe(getComputedStyle(control(closed)).backgroundColor);
  });

  it('`controls` is given to the native button as the elements its aria-controls points to', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    const element = await mount(TRIGGER);
    element.controls = target;
    await element.updateComplete;
    expect((control(element) as unknown as { ariaControlsElements: Element[] }).ariaControlsElements).toEqual([target]);
    element.controls = null;
    await element.updateComplete;
    expect((control(element) as unknown as { ariaControlsElements: Element[] | null }).ariaControlsElements ?? []).toEqual([]);
  });

  it('`controls` is property only: there is no attribute for it', async () => {
    const element = await mount(TRIGGER);
    element.setAttribute('controls', 'anything');
    await element.updateComplete;
    expect(element.controls).toBeNull();
  });

  it('`controls` is written again when the native button is made again after invalid input', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    const element = await mount({ ...TRIGGER });
    element.controls = target;
    await element.updateComplete;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    element.iconEnd = 'not-an-icon';
    await element.updateComplete;
    expect(element.shadowRoot?.querySelector('button')).toBeNull();
    element.iconEnd = 'chevron-up';
    await element.updateComplete;
    expect((control(element) as unknown as { ariaControlsElements: Element[] }).ariaControlsElements).toEqual([target]);
  });

  it('a button with no `controls` writes no aria-controls', async () => {
    const element = await mount(TRIGGER);
    expect(control(element).hasAttribute('aria-controls')).toBe(false);
  });
});

describe('the description of the button (DSA-74 D-2, P127, amends P68)', () => {
  const RULE = 'PDF or PNG, up to 10 MB.';

  it('is empty by default and a button without it draws and exposes exactly what it did', async () => {
    const element = await mount({ text: 'Choose files' });
    expect(element.description).toBe('');
    expect(control(element).hasAttribute('aria-describedby')).toBe(false);
    expect(element.shadowRoot?.querySelector('#description')).toBeNull();
    expect(await axDescription(control(element))).toBe('');
  });

  it('draws the text hidden inside its own shadow root and points the native button at it', async () => {
    const element = await mount({ text: 'Choose files', description: RULE });
    const native = control(element);
    expect(native.getAttribute('aria-describedby')).toBe('description');
    const text = element.shadowRoot?.querySelector<HTMLElement>('#description');
    expect(text?.textContent).toBe(RULE);
    expect(text?.hidden).toBe(true);
    expect(text?.getBoundingClientRect().width).toBe(0);
    /* The reference and the text are in the same root, so the browser resolves it. */
    expect(await axDescription(native)).toBe(RULE);
    expect(await axName(native)).toBe('Choose files');
  });

  it('is a property and an attribute, trimmed, and follows a change and the clearing', async () => {
    const element = await mount({ text: 'Choose files' });
    element.setAttribute('description', `  ${RULE}  `);
    await element.updateComplete;
    expect(element.description).toBe(`  ${RULE}  `);
    expect(await axDescription(control(element))).toBe(RULE);
    element.description = 'Another rule.';
    await element.updateComplete;
    expect(await axDescription(control(element))).toBe('Another rule.');
    element.description = '   ';
    await element.updateComplete;
    expect(control(element).hasAttribute('aria-describedby')).toBe(false);
    expect(element.shadowRoot?.querySelector('#description')).toBeNull();
  });

  it('describes the icon-only button next to the name its balloon gives, and does not touch the balloon', async () => {
    const element = await mount({ iconStart: 'plus', label: 'Add', description: RULE });
    expect(await axName(control(element))).toBe('Add');
    expect(await axDescription(control(element))).toBe(RULE);
    expect(element.shadowRoot?.querySelector('nph-tooltip')?.getAttribute('relation')).toBe('name');
  });

  it('adds nothing to the layout, the focus or the click', async () => {
    const plain = await mount({ text: 'Choose files' });
    const described = await mount({ text: 'Choose files', description: RULE });
    expect(described.getBoundingClientRect().width).toBe(plain.getBoundingClientRect().width);
    expect(described.getBoundingClientRect().height).toBe(plain.getBoundingClientRect().height);
    const clicks = vi.fn();
    described.addEventListener('click', clicks);
    await userEvent.click(described);
    expect(clicks).toHaveBeenCalledTimes(1);
    described.focus();
    expect(described.shadowRoot?.activeElement).toBe(control(described));
  });

  it('stays valid with a disabled or a loading button, and is not an `aria-label`', async () => {
    const element = await mount({ text: 'Choose files', description: RULE, disabled: true });
    expect(control(element).disabled).toBe(true);
    expect(control(element).getAttribute('aria-describedby')).toBe('description');
    expect(control(element).hasAttribute('aria-label')).toBe(false);
  });
});

describe('junction corners and focus halo hook (DSA-110)', () => {
  const INNER = '--nph-split-button-inner-radius';
  const INNER_BORDER = '--nph-split-button-focus-border-inner-radius';
  const INNER_HALO = '--nph-split-button-focus-halo-inner-radius';

  const corners = (style: CSSStyleDeclaration): string[] => [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ];

  /** The four corners, top-left first, clockwise, with one token on the sides named and another on the rest. */
  const expected = (property: string, rest: string, sides: { left?: string; right?: string }): string[] => {
    const left = resolved(property, sides.left ?? rest);
    const right = resolved(property, sides.right ?? rest);
    return [left, right, right, left];
  };

  async function focused(element: NphButton): Promise<void> {
    const before = document.createElement('input');
    document.body.prepend(before);
    before.focus();
    await userEvent.tab();
    expect(element.shadowRoot?.activeElement).toBe(control(element));
  }

  it('unset, the four corners, the focus border and the halo are the ones of the control', async () => {
    const element = await mount({ text: 'Save' });
    await focused(element);
    const all = (token: string): string[] => expected('border-radius', token, {});
    expect(corners(getComputedStyle(control(element)))).toEqual(all('--nph-radius-control'));
    expect(corners(getComputedStyle(control(element), '::before'))).toEqual(all('--nph-focus-border-radius-control'));
    expect(corners(getComputedStyle(control(element), '::after'))).toEqual(all('--nph-focus-radius-control-with-border'));
  });

  it('the end hooks change the two end corners of the button, its focus border and its halo, and no other', async () => {
    const element = await mount({ text: 'Save' });
    element.style.setProperty('--nph-button-radius-inline-end', `var(${INNER})`);
    element.style.setProperty('--nph-button-focus-border-radius-inline-end', `var(${INNER_BORDER})`);
    element.style.setProperty('--nph-button-focus-halo-radius-inline-end', `var(${INNER_HALO})`);
    await focused(element);
    expect(corners(getComputedStyle(control(element)))).toEqual(
      expected('border-radius', '--nph-radius-control', { right: INNER }),
    );
    expect(corners(getComputedStyle(control(element), '::before'))).toEqual(
      expected('border-radius', '--nph-focus-border-radius-control', { right: INNER_BORDER }),
    );
    expect(corners(getComputedStyle(control(element), '::after'))).toEqual(
      expected('border-radius', '--nph-focus-radius-control-with-border', { right: INNER_HALO }),
    );
  });

  it('the start hooks change the two start corners', async () => {
    const element = await mount({ iconStart: 'chevron-down', label: 'More' });
    element.style.setProperty('--nph-button-radius-inline-start', `var(${INNER})`);
    element.style.setProperty('--nph-button-focus-border-radius-inline-start', `var(${INNER_BORDER})`);
    element.style.setProperty('--nph-button-focus-halo-radius-inline-start', `var(${INNER_HALO})`);
    await focused(element);
    expect(corners(getComputedStyle(control(element)))).toEqual(
      expected('border-radius', '--nph-radius-control', { left: INNER }),
    );
    expect(corners(getComputedStyle(control(element), '::before'))).toEqual(
      expected('border-radius', '--nph-focus-border-radius-control', { left: INNER_BORDER }),
    );
    expect(corners(getComputedStyle(control(element), '::after'))).toEqual(
      expected('border-radius', '--nph-focus-radius-control-with-border', { left: INNER_HALO }),
    );
  });

  it('the sides are logical: right to left mirrors them', async () => {
    const element = await mount({ text: 'Save' });
    element.dir = 'rtl';
    element.style.setProperty('--nph-button-radius-inline-end', `var(${INNER})`);
    await element.updateComplete;
    expect(corners(getComputedStyle(control(element)))).toEqual(
      expected('border-radius', '--nph-radius-control', { left: INNER }),
    );
  });

  it('the circular shape keeps its round corners on the side no hook names', async () => {
    const element = await mount({ iconStart: 'chevron-down', label: 'More', shape: 'circular' });
    element.style.setProperty('--nph-button-radius-inline-start', `var(${INNER})`);
    await element.updateComplete;
    expect(corners(getComputedStyle(control(element)))).toEqual(
      expected('border-radius', '--nph-radius-full', { left: INNER }),
    );
  });

  it('the hook --nph-button-focus-halo recolors the halo only, in every severity', async () => {
    for (const severity of NPH_BUTTON_SEVERITIES) {
      const element = await mount({ severity, size: 'default', text: 'Save' });
      element.style.setProperty('--nph-button-focus-halo', 'var(--nph-focus-halo)');
      await focused(element);
      const border = getComputedStyle(control(element), '::before');
      const halo = getComputedStyle(control(element), '::after');
      expect(halo.borderTopColor, severity).toBe(resolved('color', '--nph-focus-halo'));
      expect(border.borderTopColor, severity).toBe(resolved('color', FOCUS[severity][0]));
      document.body.replaceChildren();
    }
  });
});

describe('the tooltip of an icon-only button that opens a menu (DSA-110)', () => {
  const TRIGGER = { severity: 'secondary', emphasis: 'ghost', iconStart: 'chevron-down', label: 'More options' } as const;

  /** A trigger between two fields, so Tab and Shift+Tab reach it as a keyboard user does. */
  async function trigger(popup: string | null = 'menu'): Promise<{ element: NphButton; menu: HTMLInputElement }> {
    const before = document.createElement('input');
    const menu = document.createElement('input');
    const element = document.createElement('nph-button');
    Object.assign(element, TRIGGER);
    if (popup !== null) element.setAttribute('aria-haspopup', popup);
    element.setAttribute('aria-expanded', 'false');
    document.body.append(before, element, menu);
    await element.updateComplete;
    before.focus();
    await userEvent.keyboard('{Tab}');
    expect(element.shadowRoot?.activeElement).toBe(control(element));
    return { element, menu };
  }

  async function setExpanded(element: NphButton, value: boolean): Promise<void> {
    element.setAttribute('aria-expanded', String(value));
    await element.updateComplete;
    await tooltipOf(element).updateComplete;
  }

  it('closed, the balloon opens on the keyboard focus as before', async () => {
    const { element } = await trigger();
    await vi.waitFor(() => expect(tooltipOf(element).open).toBe(true));
  });

  it('opening the menu closes the balloon, and it stays hidden while the menu is open', async () => {
    const { element, menu } = await trigger();
    const tooltip = tooltipOf(element);
    await vi.waitFor(() => expect(isShown(tooltip)).toBe(true));
    await setExpanded(element, true);
    await vi.waitFor(() => expect([tooltip.open, isShown(tooltip)]).toEqual([false, false]), { timeout: 2000 });
    expect(tooltip.hidden).toBe(true);
    /* A key press with the focus still on the button does not bring it back. */
    await userEvent.keyboard('{ArrowDown}');
    await vi.waitFor(() => expect([tooltip.open, isShown(tooltip)]).toEqual([false, false]), { timeout: 2000 });
    menu.focus();
    await pause(50);
    expect(tooltip.open).toBe(false);
  });

  it('keeps the accessible name while the balloon is held', async () => {
    const { element } = await trigger();
    await setExpanded(element, true);
    expect(await axName(control(element))).toBe('More options');
  });

  it('does not reopen when the focus comes back as the menu closes', async () => {
    const { element, menu } = await trigger();
    const tooltip = tooltipOf(element);
    await setExpanded(element, true);
    menu.focus();
    await setExpanded(element, false);
    control(element).focus();
    await pause(100);
    expect(element.shadowRoot?.activeElement).toBe(control(element));
    await vi.waitFor(() => expect([tooltip.open, isShown(tooltip)]).toEqual([false, false]), { timeout: 2000 });
    await userEvent.keyboard('{ArrowDown}');
    await pause(50);
    expect(tooltip.open).toBe(false);
  });

  it('comes back on a new keyboard focus', async () => {
    const { element, menu } = await trigger();
    const tooltip = tooltipOf(element);
    await setExpanded(element, true);
    menu.focus();
    await setExpanded(element, false);
    control(element).focus();
    await pause(50);
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(menu);
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    expect(element.shadowRoot?.activeElement).toBe(control(element));
    await vi.waitFor(() => expect(isShown(tooltip)).toBe(true));
    expect(tooltip.hidden).toBe(false);
  });

  it('comes back on a new hover, after motion/hover-delay', async () => {
    const { element, menu } = await trigger();
    const tooltip = tooltipOf(element);
    await userEvent.hover(control(element));
    await setExpanded(element, true);
    menu.focus();
    await setExpanded(element, false);
    expect(tooltip.open).toBe(false);
    await userEvent.unhover(control(element));
    await userEvent.hover(control(element));
    expect(tooltip.hidden).toBe(false);
    await vi.waitFor(() => expect(tooltip.open).toBe(true), { timeout: 2000 });
    await tooltip.updateComplete;
    expect(isShown(tooltip)).toBe(true);
  });

  it('a popover trigger (aria-haspopup="dialog") keeps its balloon', async () => {
    const { element } = await trigger('dialog');
    await setExpanded(element, true);
    await vi.waitFor(() => expect(tooltipOf(element).open).toBe(true));
    expect(tooltipOf(element).hidden).toBe(false);
  });

  it('a button with no aria-haspopup keeps its balloon, expanded or not', async () => {
    const { element } = await trigger(null);
    await setExpanded(element, true);
    await vi.waitFor(() => expect(tooltipOf(element).open).toBe(true));
    expect(tooltipOf(element).hidden).toBe(false);
  });

  it('losing aria-haspopup="menu" ends the hold', async () => {
    const { element } = await trigger();
    await setExpanded(element, true);
    expect(tooltipOf(element).hidden).toBe(true);
    element.removeAttribute('aria-haspopup');
    await element.updateComplete;
    expect(tooltipOf(element).hidden).toBe(false);
  });
});

describe('the text in the default slot (DSA-166, P149)', () => {
  it('the text written in the slot is the accessible name, read from the browser', async () => {
    const element = await mount({ text: 'Save' });
    expect(await axName(control(element))).toBe('Save');
    expect(control(element).hasAttribute('aria-label')).toBe(false);
  });

  it('text the framework writes in more than one node still names the button (markup is not part of the contract)', async () => {
    const element = await mount({});
    element.innerHTML = '<span>Send</span> order';
    await vi.waitFor(() => expect(control_or_null(element)).not.toBeNull());
    expect(await axName(control(element))).toBe('Send order');
  });

  it('text written after the first render is drawn and names the button', async () => {
    const element = await mount({ iconStart: 'plus', label: 'Add' });
    expect(element.hasAttribute('data-nph-icon-only')).toBe(true);
    element.textContent = 'Add item';
    await vi.waitFor(() => expect(element.hasAttribute('data-nph-icon-only')).toBe(false));
    await element.updateComplete;
    expect(await axName(control(element))).toBe('Add item');
    expect(control(element).hasAttribute('aria-label')).toBe(false);
    expect(element.shadowRoot?.querySelector('nph-tooltip')).toBeNull();
  });

  it('text edited in place changes the name', async () => {
    const element = await mount({ text: 'Save' });
    (element.firstChild as Text).data = 'Save draft';
    await vi.waitFor(async () => expect(await axName(control(element))).toBe('Save draft'));
  });

  it('text taken away turns the button with an icon into the icon-only button', async () => {
    const element = await mount({ text: 'Add', iconStart: 'plus', label: 'Add item' });
    expect(element.hasAttribute('data-nph-icon-only')).toBe(false);
    element.textContent = '';
    await vi.waitFor(() => expect(element.hasAttribute('data-nph-icon-only')).toBe(true));
    await element.updateComplete;
    expect(await axName(control(element))).toBe('Add item');
    expect(element.shadowRoot?.querySelector('slot')).toBeNull();
  });

  it('only spaces in the slot is no text: the icon-only button stays icon only', async () => {
    const element = await mount({ iconStart: 'plus', label: 'Add' });
    element.append(document.createTextNode('\n   '), document.createComment('note'));
    await element.updateComplete;
    await Promise.resolve();
    await element.updateComplete;
    expect(element.hasAttribute('data-nph-icon-only')).toBe(true);
    expect(control(element).getAttribute('aria-label')).toBe('Add');
  });

  it('the text and a description: the name is the text and the description is read next to it', async () => {
    const element = await mount({ text: 'Upload', description: 'PDF up to 5 MB' });
    expect(await axName(control(element))).toBe('Upload');
    expect(await axDescription(control(element))).toBe('PDF up to 5 MB');
  });

  it('loading and disabled keep the text from the slot', async () => {
    const loading = await mount({ text: 'Save', loading: true });
    expect(await axName(control(loading))).toBe('Save');
    expect(control(loading).getAttribute('aria-busy')).toBe('true');
    const disabled = await mount({ text: 'Remove', disabled: true });
    expect(control(disabled).disabled).toBe(true);
    expect(await axName(control(disabled))).toBe('Remove');
  });

  it('an empty slot with no icon is a mount: nothing and no error', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const element = await mount({});
    expect(control_or_null(element)).toBeNull();
    expect(error).not.toHaveBeenCalled();
  });

  it('an empty slot and two icons is still invalid input', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const element = await mount({ iconStart: 'plus', iconEnd: 'chevron-down' });
    expect(control_or_null(element)).toBeNull();
    expect(error).toHaveBeenCalled();
  });

  it('circular with text from the slot is invalid input, as with the property', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const element = await mount({ text: 'Save', shape: 'circular' });
    expect(control_or_null(element)).toBeNull();
    expect(error).toHaveBeenCalled();
  });

  it('the look does not change: the text is drawn on text/label-md, in the same box, as the property did', async () => {
    const withSlot = await mount({ text: 'Save', iconStart: 'plus' });
    const withProperty = await mount({ text: 'Save', iconStart: 'plus' }, true);
    await Promise.all([visibleIcons(control(withSlot)), visibleIcons(control(withProperty))]);
    const a = control(withSlot).getBoundingClientRect();
    const b = control(withProperty).getBoundingClientRect();
    expect([a.width, a.height]).toEqual([b.width, b.height]);
    const span = withSlot.shadowRoot?.querySelector('.text') as HTMLElement;
    expect(getComputedStyle(span).fontSize).toBe(getComputedStyle(withProperty.shadowRoot?.querySelector('.text') as HTMLElement).fontSize);
    expect(getComputedStyle(control(withSlot)).fontFamily).toContain('Noto Sans');
  });

  it('the icon-only button is untouched: its name is label and its slot is not drawn', async () => {
    const element = await mount({ iconStart: 'xmark', label: 'Close' });
    expect(control(element).getAttribute('aria-label')).toBe('Close');
    expect(element.shadowRoot?.querySelector('slot')).toBeNull();
    expect(element.shadowRoot?.querySelector('nph-tooltip')).not.toBeNull();
  });

  it('a click on the slotted text reaches the consumer as a click of the button', async () => {
    const element = await mount({ text: 'Save' });
    const click = vi.fn();
    element.addEventListener('click', click);
    await userEvent.click(element);
    expect(click).toHaveBeenCalledTimes(1);
  });
});

describe('the text property, deprecated (DSA-166, PD1)', () => {
  it('still draws and names the button, as a fallback of the slot', async () => {
    const element = await mount({ text: 'Save' }, true);
    expect(await axName(control(element))).toBe('Save');
    expect(element.shadowRoot?.querySelector('.text slot')).not.toBeNull();
  });

  it('the slot wins over the property', async () => {
    const element = await mount({ text: 'From property' }, true);
    element.textContent = 'From slot';
    await vi.waitFor(async () => expect(await axName(control(element))).toBe('From slot'));
  });

  it('with no slot left, the property is drawn again', async () => {
    const element = await mount({ text: 'From property' }, true);
    element.textContent = 'From slot';
    await vi.waitFor(async () => expect(await axName(control(element))).toBe('From slot'));
    element.textContent = '';
    await vi.waitFor(async () => expect(await axName(control(element))).toBe('From property'));
  });
});

describe('what the button does not have', () => {
  it('has only the default slot of the text, and no part', async () => {
    const element = await mount();
    expect([...(element.shadowRoot?.querySelectorAll('slot') ?? [])].map((slot) => slot.name)).toEqual(['']);
    expect(element.shadowRoot?.querySelector('[part]')).toBeNull();
  });
});

/** The public custom properties of the button: hooks the host sets, not tokens (DSA-72, DSA-110). */
const PUBLIC_HOOKS = [
  '--nph-button-focus-border',
  '--nph-button-focus-halo',
  '--nph-button-radius-inline-start',
  '--nph-button-radius-inline-end',
  '--nph-button-focus-border-radius-inline-start',
  '--nph-button-focus-border-radius-inline-end',
  '--nph-button-focus-halo-radius-inline-start',
  '--nph-button-focus-halo-radius-inline-end',
] as const;

describe('token contract', () => {
  it('every consumed token exists in the generated CSS', () => {
    /* The focus hook is the one public custom property that is not a token (DSA-72, P116). */
    const consumed = new Set(componentCss.match(/--nph-[a-z0-9-]+/g) ?? []);
    for (const hook of PUBLIC_HOOKS) consumed.delete(hook);
    for (const token of consumed) {
      expect(tokensCss, token).toContain(`${token}:`);
    }
  });

  it('the focus hook is read once, on the border, and is not a token (DSA-72)', () => {
    expect(tokensCss).not.toContain('--nph-button-focus-border:');
    const rules = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(rules.match(/--nph-button-focus-border(?![\w-])/g)?.length).toBe(1);
    expect(rules).toMatch(/solid var\(--nph-button-focus-border, var\(--_focus-border\)\)/);
  });

  it('there is no literal color or measurement value in the component CSS', () => {
    const rules = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(rules).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\d+px|rgba?\(/);
  });
});
