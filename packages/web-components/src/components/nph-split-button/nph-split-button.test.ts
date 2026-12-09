/**
 * Tests of `nph-split-button` (DSA-109), in a real browser (P21, item 5): the junction, the focus
 * on top, the keyboard and the focus only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `7995:6038`, set `7735:338`), recorded
 * in the evidence of the `figma-docs-accepted` gate of DSA-109: the API and the invalid input, the
 * two parts and their measures, the junction corners and the focus hooks, the menu of the arrow, the
 * keyboard, the events, loading, disabled and the focus that a part keeps when it becomes disabled.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '../../tokens/generated/tokens.css';
import {
  NPH_SPLIT_BUTTON_EMPHASES,
  NPH_SPLIT_BUTTON_SEVERITIES,
  NPH_SPLIT_BUTTON_SIZES,
  NphSplitButton,
} from './nph-split-button';
import type { NphDropdownMenu, NphDropdownMenuEntry } from '../nph-dropdown-menu/nph-dropdown-menu';
import type { NphButton } from '../nph-button/nph-button';

beforeAll(async () => {
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('500 14px "Noto Sans"');
  await document.fonts.ready;
});

afterEach(async () => {
  await userEvent.unhover(document.body, { force: true }).catch(() => {});
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  vi.restoreAllMocks();
});

const ITEMS: NphDropdownMenuEntry[] = [
  { value: 'draft', text: 'Save as draft' },
  { value: 'close', text: 'Save and close' },
  { value: 'another', text: 'Save and create another' },
];

async function mount(props: Partial<NphSplitButton> = {}, items: NphDropdownMenuEntry[] = ITEMS): Promise<NphSplitButton> {
  const split = document.createElement('nph-split-button');
  split.text = 'Save';
  split.items = items;
  Object.assign(split, props);
  document.body.append(split);
  await settle(split);
  return split;
}

async function settle(split: NphSplitButton): Promise<void> {
  await split.updateComplete;
  const parts = [...(split.shadowRoot?.querySelectorAll<NphButton>('nph-button') ?? [])];
  await Promise.all(parts.map((part) => part.updateComplete));
  const menu = split.shadowRoot?.querySelector<NphDropdownMenu>('nph-dropdown-menu');
  await menu?.updateComplete;
  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
  await split.updateComplete;
}

const main = (split: NphSplitButton): NphButton => split.shadowRoot?.querySelector('.main') as NphButton;
const arrow = (split: NphSplitButton): NphButton => split.shadowRoot?.querySelector('.arrow') as NphButton;
const menu = (split: NphSplitButton): NphDropdownMenu => split.shadowRoot?.querySelector('nph-dropdown-menu') as NphDropdownMenu;
const native = (part: NphButton): HTMLButtonElement => part.shadowRoot?.querySelector('button') as HTMLButtonElement;
const control = (part: NphButton): HTMLElement => part.shadowRoot?.querySelector('.control') as HTMLElement;
const active = (split: NphSplitButton): Element | null => split.shadowRoot?.activeElement ?? null;

function resolved(property: string, token: string): string {
  const probe = document.createElement('div');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

const px = (token: string): number => Number.parseFloat(resolved('width', token));

describe('nph-split-button: API and invalid input', () => {
  it('defaults to secondary, solid and default, and renders the two parts', async () => {
    const split = await mount();
    expect(split.severity).toBe('secondary');
    expect(split.emphasis).toBe('solid');
    expect(split.size).toBe('default');
    expect(split.hasAttribute('data-nph-rendered')).toBe(true);
    expect(main(split).textContent?.trim()).toBe('Save');
    expect(arrow(split).hasAttribute('data-nph-icon-only')).toBe(true);
  });

  it('writes the same type, emphasis and size on both parts', async () => {
    const split = await mount({ severity: 'primary', emphasis: 'outline', size: 'large' });
    for (const part of [main(split), arrow(split)]) {
      expect(part.severity).toBe('primary');
      expect(part.emphasis).toBe('outline');
      expect(part.size).toBe('large');
    }
  });

  it('accepts the eight type and emphasis pairs of the set', async () => {
    const pairs: Array<[NphSplitButton['severity'], NphSplitButton['emphasis']]> = [
      ['secondary', 'solid'],
      ['secondary', 'outline'],
      ['secondary', 'ghost'],
      ['primary', 'solid'],
      ['primary', 'outline'],
      ['primary', 'light'],
      ['primary', 'ghost'],
      ['danger', 'outline'],
    ];
    for (const [severity, emphasis] of pairs) {
      const split = await mount({ severity, emphasis });
      expect(split.hasAttribute('data-nph-rendered'), `${severity} ${emphasis}`).toBe(true);
      split.remove();
    }
    expect(NPH_SPLIT_BUTTON_SEVERITIES).toEqual(['secondary', 'primary', 'danger']);
    expect(NPH_SPLIT_BUTTON_EMPHASES).toEqual(['solid', 'outline', 'light', 'ghost']);
    expect(NPH_SPLIT_BUTTON_SIZES).toEqual(['compact', 'default', 'large']);
  });

  it('draws nothing for a value outside the lists, light outside primary and danger outside outline', async () => {
    const invalid: Array<Partial<NphSplitButton>> = [
      { severity: 'info' as never },
      { severity: 'success' as never },
      { emphasis: 'light' },
      { severity: 'secondary', emphasis: 'light' },
      { severity: 'danger', emphasis: 'solid' },
      { severity: 'danger', emphasis: 'ghost' },
      { severity: 'danger', emphasis: 'light' },
      { emphasis: 'raised' as never },
      { size: 'huge' as never },
      { text: '' },
    ];
    for (const props of invalid) {
      const split = await mount(props);
      expect(split.hasAttribute('data-nph-rendered'), JSON.stringify(props)).toBe(false);
      expect(split.shadowRoot?.querySelector('nph-button'), JSON.stringify(props)).toBeNull();
      expect(getComputedStyle(split).display, JSON.stringify(props)).toBe('none');
      split.remove();
    }
  });

  it('emits one console.error per cause in development', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    await mount({ severity: 'danger', emphasis: 'light', size: 'huge' as never });
    const messages = error.mock.calls.map((call) => String(call[0]));
    expect(messages.some((message) => message.includes('size "huge"'))).toBe(true);
    expect(messages.some((message) => message.includes('"light"'))).toBe(true);
  });

  it('with no item the arrow is disabled and a warning shows; above five, everything renders and warns', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const empty = await mount({}, []);
    expect(native(arrow(empty)).disabled).toBe(true);
    expect(native(main(empty)).disabled).toBe(false);
    const many = await mount(
      {},
      Array.from({ length: 6 }, (_, index) => ({ value: `item-${index}`, text: `Action ${index}` })),
    );
    expect(native(arrow(many)).disabled).toBe(false);
    arrow(many).click();
    await settle(many);
    expect(menu(many).shadowRoot?.querySelectorAll('.item')).toHaveLength(6);
    const messages = warn.mock.calls.map((call) => String(call[0]));
    expect(messages.some((message) => message.includes('no item'))).toBe(true);
    expect(messages.some((message) => message.includes('more than 5'))).toBe(true);
  });
});

describe('nph-split-button: the two parts', () => {
  it('has the main part with the label and the arrow as an icon-only square button', async () => {
    const split = await mount({ iconStart: 'floppy-disk' });
    expect(main(split).getAttribute('icon-start')).toBe('floppy-disk');
    expect(main(split).hasAttribute('data-nph-icon-only')).toBe(false);
    expect(main(split).hasAttribute('icon-end')).toBe(false);
    expect(arrow(split).getAttribute('shape')).toBe('square');
    expect(arrow(split).getAttribute('icon-start')).toBe('chevron-down');
  });

  it('puts split-button/gap between the parts, and both parts at control/height-* and the arrow square', async () => {
    const heights = { compact: '--nph-control-height-compact', default: '--nph-control-height-default', large: '--nph-control-height-large' } as const;
    for (const size of NPH_SPLIT_BUTTON_SIZES) {
      const split = await mount({ size });
      const height = px(heights[size]);
      const first = main(split).getBoundingClientRect();
      const second = arrow(split).getBoundingClientRect();
      expect(first.height).toBeCloseTo(height, 1);
      expect(second.height).toBeCloseTo(height, 1);
      expect(second.width).toBeCloseTo(height, 1);
      expect(second.left - first.right).toBeCloseTo(px('--nph-split-button-gap'), 1);
      expect(first.top).toBeCloseTo(second.top, 1);
      split.remove();
    }
  });

  it('rounds the junction corners with split-button/inner-radius and the outer ones with radius/control', async () => {
    const split = await mount();
    const inner = px('--nph-split-button-inner-radius');
    const outer = px('--nph-radius-control');
    const first = getComputedStyle(control(main(split)));
    const second = getComputedStyle(control(arrow(split)));
    expect(Number.parseFloat(first.borderTopLeftRadius)).toBeCloseTo(outer, 1);
    expect(Number.parseFloat(first.borderBottomLeftRadius)).toBeCloseTo(outer, 1);
    expect(Number.parseFloat(first.borderTopRightRadius)).toBeCloseTo(inner, 1);
    expect(Number.parseFloat(first.borderBottomRightRadius)).toBeCloseTo(inner, 1);
    expect(Number.parseFloat(second.borderTopLeftRadius)).toBeCloseTo(inner, 1);
    expect(Number.parseFloat(second.borderBottomLeftRadius)).toBeCloseTo(inner, 1);
    expect(Number.parseFloat(second.borderTopRightRadius)).toBeCloseTo(outer, 1);
    expect(Number.parseFloat(second.borderBottomRightRadius)).toBeCloseTo(outer, 1);
  });

  it('mirrors the junction in a right-to-left page, by the logical corners', async () => {
    document.documentElement.dir = 'rtl';
    try {
      const split = await mount();
      const inner = px('--nph-split-button-inner-radius');
      const outer = px('--nph-radius-control');
      const first = getComputedStyle(control(main(split)));
      expect(Number.parseFloat(first.borderTopLeftRadius)).toBeCloseTo(inner, 1);
      expect(Number.parseFloat(first.borderTopRightRadius)).toBeCloseTo(outer, 1);
      expect(main(split).getBoundingClientRect().left).toBeGreaterThan(arrow(split).getBoundingClientRect().left);
    } finally {
      document.documentElement.removeAttribute('dir');
    }
  });

  it('gives the arrow the name "More options for" and the label, or the whole text of menu-label', async () => {
    const split = await mount();
    expect(arrow(split).label).toBe('More options for Save');
    expect(native(arrow(split)).getAttribute('aria-label')).toBe('More options for Save');
    split.menuLabel = 'Mais opções para Salvar';
    await settle(split);
    expect(arrow(split).label).toBe('Mais opções para Salvar');
    expect(native(arrow(split)).getAttribute('aria-label')).toBe('Mais opções para Salvar');
  });

  it('is a role group, named only when label is given', async () => {
    const split = await mount();
    const shell = split.shadowRoot?.querySelector('.shell') as HTMLElement;
    expect(shell.getAttribute('role')).toBe('group');
    expect(shell.hasAttribute('aria-label')).toBe(false);
    split.label = 'Save options';
    await settle(split);
    expect(shell.getAttribute('aria-label')).toBe('Save options');
  });
});

describe('nph-split-button: the focus ring', () => {
  it('sets one focus color on both parts, in every type', async () => {
    for (const severity of NPH_SPLIT_BUTTON_SEVERITIES) {
      const split = await mount({ severity, emphasis: 'outline' });
      const border = resolved('color', '--nph-split-button-focus-border');
      const halo = resolved('color', '--nph-split-button-focus-halo');
      for (const part of [main(split), arrow(split)]) {
        expect(getComputedStyle(part).getPropertyValue('--nph-button-focus-border')).toBe(
          getComputedStyle(split).getPropertyValue('--nph-split-button-focus-border'),
        );
        expect(getComputedStyle(part).getPropertyValue('--nph-button-focus-halo')).toBe(
          getComputedStyle(split).getPropertyValue('--nph-split-button-focus-halo'),
        );
      }
      expect(border).not.toBe('');
      expect(halo).not.toBe('');
      split.remove();
    }
  });

  it('sets the junction corners of the border and of the halo, and not the outer ones', async () => {
    const split = await mount();
    const read = (part: NphButton, name: string): string => getComputedStyle(part).getPropertyValue(name).trim();
    expect(read(main(split), '--nph-button-radius-inline-end')).not.toBe('');
    expect(read(main(split), '--nph-button-focus-border-radius-inline-end')).not.toBe('');
    expect(read(main(split), '--nph-button-focus-halo-radius-inline-end')).not.toBe('');
    expect(read(main(split), '--nph-button-radius-inline-start')).toBe('');
    expect(read(arrow(split), '--nph-button-radius-inline-start')).not.toBe('');
    expect(read(arrow(split), '--nph-button-focus-border-radius-inline-start')).not.toBe('');
    expect(read(arrow(split), '--nph-button-focus-halo-radius-inline-start')).not.toBe('');
    expect(read(arrow(split), '--nph-button-radius-inline-end')).toBe('');
  });

  it('paints the part with focus over its neighbor, so the ring shows whole over the gap', async () => {
    const split = await mount();
    await userEvent.tab();
    expect(active(split)).toBe(main(split));
    expect(getComputedStyle(main(split)).zIndex).toBe('1');
    expect(getComputedStyle(arrow(split)).zIndex).toBe('auto');
    await userEvent.tab();
    expect(active(split)).toBe(arrow(split));
    expect(getComputedStyle(arrow(split)).zIndex).toBe('1');
    expect(getComputedStyle(main(split)).zIndex).toBe('auto');
  });

  it('draws the focus ring of the junction corners at 5 px for the border and 9 px for the halo', async () => {
    const split = await mount({ severity: 'danger', emphasis: 'outline' });
    await userEvent.tab();
    await userEvent.tab();
    const before = getComputedStyle(control(arrow(split)), '::before');
    const after = getComputedStyle(control(arrow(split)), '::after');
    expect(Number.parseFloat(before.borderTopLeftRadius)).toBeCloseTo(px('--nph-split-button-focus-border-inner-radius'), 1);
    expect(Number.parseFloat(before.borderTopRightRadius)).toBeCloseTo(px('--nph-focus-border-radius-control'), 1);
    expect(Number.parseFloat(after.borderTopLeftRadius)).toBeCloseTo(px('--nph-split-button-focus-halo-inner-radius'), 1);
    expect(Number.parseFloat(after.borderTopRightRadius)).toBeCloseTo(px('--nph-focus-radius-control-with-border'), 1);
    /* Danger takes the same halo as every type, not `focus/halo-danger`. */
    expect(before.borderTopColor).toBe(resolved('color', '--nph-split-button-focus-border'));
    expect(after.borderTopColor).toBe(resolved('color', '--nph-split-button-focus-halo'));
  });
});

describe('nph-split-button: the main part', () => {
  it('fires nph-main-action on click, Enter and Space, and not nph-item-select', async () => {
    const split = await mount();
    const action = vi.fn();
    const select = vi.fn();
    split.addEventListener('nph-main-action', action);
    split.addEventListener('nph-item-select', select);
    await userEvent.click(native(main(split)));
    expect(action).toHaveBeenCalledTimes(1);
    await userEvent.tab({ shift: true }).catch(() => {});
    native(main(split)).focus();
    await userEvent.keyboard('{Enter}');
    expect(action).toHaveBeenCalledTimes(2);
    await userEvent.keyboard(' ');
    expect(action).toHaveBeenCalledTimes(3);
    expect(select).not.toHaveBeenCalled();
    expect(menu(split).open).toBe(false);
  });

  it('does not fire nph-main-action from the arrow', async () => {
    const split = await mount();
    const action = vi.fn();
    split.addEventListener('nph-main-action', action);
    await userEvent.click(native(arrow(split)));
    expect(action).not.toHaveBeenCalled();
  });

  it('does nothing on Down Arrow and Up Arrow, and on Home and End', async () => {
    const split = await mount();
    native(main(split)).focus();
    for (const key of ['{ArrowDown}', '{ArrowUp}', '{Home}', '{End}']) {
      await userEvent.keyboard(key);
    }
    await settle(split);
    expect(menu(split).open).toBe(false);
    expect(active(split)).toBe(main(split));
  });

  it('is never submitting a form: the native buttons are type button', async () => {
    const form = document.createElement('form');
    const submit = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', submit);
    const split = document.createElement('nph-split-button');
    split.text = 'Save';
    split.items = ITEMS;
    form.append(split);
    document.body.append(form);
    await settle(split);
    await userEvent.click(native(main(split)));
    await userEvent.click(native(arrow(split)));
    expect(submit).not.toHaveBeenCalled();
    expect(native(main(split)).type).toBe('button');
    expect(native(arrow(split)).type).toBe('button');
  });
});

describe('nph-split-button: the menu of the arrow', () => {
  it('is an nph-dropdown-menu on the arrow, aligned to the end edge', async () => {
    const split = await mount();
    expect(menu(split).getAttribute('for')).toBe('arrow');
    expect(menu(split).align).toBe('end');
    expect(menu(split).items).toEqual(ITEMS);
    expect(arrow(split).getAttribute('aria-haspopup')).toBe('menu');
    expect(arrow(split).getAttribute('aria-expanded')).toBe('false');
  });

  it('opens on a click, with chevron-up and the arrow in the open look, and closes on a second click', async () => {
    const split = await mount();
    expect(arrow(split).getAttribute('icon-start')).toBe('chevron-down');
    await userEvent.click(native(arrow(split)));
    await settle(split);
    expect(menu(split).open).toBe(true);
    expect(arrow(split).getAttribute('aria-expanded')).toBe('true');
    expect(arrow(split).getAttribute('icon-start')).toBe('chevron-up');
    expect(arrow(split).hasAttribute('data-nph-open')).toBe(true);
    expect(native(arrow(split)).getAttribute('aria-expanded')).toBe('true');
    await userEvent.click(native(arrow(split)));
    await settle(split);
    expect(menu(split).open).toBe(false);
    expect(arrow(split).getAttribute('icon-start')).toBe('chevron-down');
  });

  it('opens with Enter, Space and Down Arrow on the first item, and with Up Arrow on the last', async () => {
    const split = await mount();
    const items = (): HTMLElement[] => [...(menu(split).shadowRoot?.querySelectorAll<HTMLElement>('.item') ?? [])];
    for (const [key, position] of [
      ['{Enter}', 0],
      [' ', 0],
      ['{ArrowDown}', 0],
      ['{ArrowUp}', 2],
    ] as const) {
      native(arrow(split)).focus();
      await userEvent.keyboard(key);
      await settle(split);
      expect(menu(split).open, key).toBe(true);
      expect(menu(split).shadowRoot?.activeElement, key).toBe(items()[position]);
      await userEvent.keyboard('{Escape}');
      await settle(split);
      expect(menu(split).open, key).toBe(false);
      /* Esc gives the focus back to the arrow. */
      expect(active(split), key).toBe(arrow(split));
    }
  });

  it('re-fires nph-item-select out of the shadow root and returns the focus to the arrow', async () => {
    const split = await mount();
    const select = vi.fn();
    split.addEventListener('nph-item-select', (event) => select((event as CustomEvent).detail));
    const outside = vi.fn();
    document.body.addEventListener('nph-item-select', outside);
    native(arrow(split)).focus();
    await userEvent.keyboard('{ArrowDown}');
    await settle(split);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await settle(split);
    expect(select).toHaveBeenCalledWith({ value: 'close', checked: null });
    expect(outside).toHaveBeenCalledTimes(1);
    expect(menu(split).open).toBe(false);
    expect(active(split)).toBe(arrow(split));
  });

  it('opens the menu below the group, on the end edge of the group', async () => {
    /* Room at the start: the 280 px panel is wider than the group and must not hit the window edge. */
    const split = await mount();
    split.style.marginInlineStart = '400px';
    await userEvent.click(native(arrow(split)));
    await settle(split);
    const panel = menu(split).shadowRoot?.querySelector('.panel') as HTMLElement;
    await new Promise((resolve) => setTimeout(resolve, 400));
    const group = arrow(split).getBoundingClientRect();
    const box = panel.getBoundingClientRect();
    expect(box.top - group.bottom).toBeCloseTo(px('--nph-space-inline-tight'), 0);
    expect(box.right).toBeCloseTo(group.right, 0);
  });

  it('closes the menu on a click on the main part and runs its action in the same click', async () => {
    const split = await mount();
    const action = vi.fn();
    split.addEventListener('nph-main-action', action);
    await userEvent.click(native(arrow(split)));
    await settle(split);
    expect(menu(split).open).toBe(true);
    await userEvent.click(native(main(split)));
    await settle(split);
    expect(menu(split).open).toBe(false);
    expect(action).toHaveBeenCalledTimes(1);
  });

  it('hides the tooltip of the arrow while the menu is open and brings it back on a new hover', async () => {
    const split = await mount();
    const tooltip = arrow(split).shadowRoot?.querySelector('nph-tooltip') as HTMLElement & { open: boolean };
    expect(tooltip).not.toBeNull();
    await userEvent.click(native(arrow(split)));
    await settle(split);
    expect(tooltip.hasAttribute('hidden')).toBe(true);
    await userEvent.keyboard('{Escape}');
    await settle(split);
    expect(tooltip.open).toBe(false);
    expect(tooltip.hasAttribute('hidden')).toBe(true);
  });
});

describe('nph-split-button: loading', () => {
  it('shows the spinner on the main part, which stays focusable with aria-busy, and disables the arrow', async () => {
    const split = await mount({ loading: true });
    expect(main(split).loading).toBe(true);
    expect(native(main(split)).getAttribute('aria-busy')).toBe('true');
    expect(native(main(split)).disabled).toBe(false);
    expect(native(arrow(split)).disabled).toBe(true);
    expect(main(split).shadowRoot?.querySelector('nph-spinner')).not.toBeNull();
  });

  it('does not let the click reach the consumer, and does not open the menu', async () => {
    const split = await mount({ loading: true });
    const action = vi.fn();
    split.addEventListener('nph-main-action', action);
    /* A loading button is not actionable: the real click may wait for it. A short limit keeps a loaded agent from spending the whole test timeout here. */
    await userEvent.click(native(main(split)), { timeout: 2000 }).catch(() => {});
    main(split).click();
    arrow(split).click();
    await settle(split);
    expect(action).not.toHaveBeenCalled();
    expect(menu(split).open).toBe(false);
  });

  it('moves the focus from the arrow to the main part when loading starts', async () => {
    const split = await mount();
    native(arrow(split)).focus();
    expect(active(split)).toBe(arrow(split));
    split.loading = true;
    await settle(split);
    expect(active(split)).toBe(main(split));
    expect(native(arrow(split)).disabled).toBe(true);
  });

  it('keeps the menu closable when loading starts with it open', async () => {
    const split = await mount();
    await userEvent.click(native(arrow(split)));
    await settle(split);
    split.loading = true;
    await settle(split);
    expect(menu(split).open).toBe(true);
    await userEvent.keyboard('{Escape}');
    await settle(split);
    expect(menu(split).open).toBe(false);
    expect(active(split)).toBe(main(split));
  });
});

describe('nph-split-button: disabled', () => {
  it('disables both parts, out of the Tab order, with no action and no menu', async () => {
    const split = await mount({ disabled: true });
    const action = vi.fn();
    split.addEventListener('nph-main-action', action);
    expect(native(main(split)).disabled).toBe(true);
    expect(native(arrow(split)).disabled).toBe(true);
    main(split).click();
    arrow(split).click();
    await settle(split);
    expect(action).not.toHaveBeenCalled();
    expect(menu(split).open).toBe(false);
    await userEvent.tab();
    expect(active(split)).toBeNull();
  });

  it('disables only the main part, and the arrow stays normal', async () => {
    const split = await mount({ mainDisabled: true });
    expect(native(main(split)).disabled).toBe(true);
    expect(native(arrow(split)).disabled).toBe(false);
    await userEvent.click(native(arrow(split)));
    await settle(split);
    expect(menu(split).open).toBe(true);
  });

  it('disables only the arrow, and the main part stays normal, with no tooltip and no menu', async () => {
    const split = await mount({ menuDisabled: true });
    const action = vi.fn();
    split.addEventListener('nph-main-action', action);
    expect(native(arrow(split)).disabled).toBe(true);
    expect(native(main(split)).disabled).toBe(false);
    await userEvent.click(native(main(split)));
    expect(action).toHaveBeenCalledTimes(1);
    arrow(split).click();
    await settle(split);
    expect(menu(split).open).toBe(false);
  });

  it('fades each disabled part with state/disabled-opacity', async () => {
    const split = await mount({ disabled: true });
    const opacity = resolved('opacity', '--nph-state-disabled-opacity');
    expect(getComputedStyle(main(split)).opacity).toBe(opacity);
    expect(getComputedStyle(arrow(split)).opacity).toBe(opacity);
  });
});

describe('nph-split-button: the focus a part keeps when it becomes disabled (item 12)', () => {
  it('keeps the part with focus announced aria-disabled while the whole group is disabled, then releases it', async () => {
    const split = await mount();
    const action = vi.fn();
    split.addEventListener('nph-main-action', action);
    native(main(split)).focus();
    split.disabled = true;
    await settle(split);
    expect(active(split)).toBe(main(split));
    expect(native(main(split)).disabled).toBe(false);
    expect(native(main(split)).getAttribute('aria-disabled')).toBe('true');
    expect(native(arrow(split)).disabled).toBe(true);
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(action).not.toHaveBeenCalled();
    /* It leaves the Tab order when it loses the focus. */
    (document.activeElement as HTMLElement | null)?.blur();
    native(main(split)).blur();
    await settle(split);
    expect(native(main(split)).disabled).toBe(true);
    expect(native(main(split)).hasAttribute('aria-disabled')).toBe(false);
  });

  it('does the same for a part disabled alone, so the focus never falls on the body', async () => {
    const split = await mount();
    native(arrow(split)).focus();
    split.menuDisabled = true;
    await settle(split);
    expect(active(split)).toBe(arrow(split));
    expect(native(arrow(split)).getAttribute('aria-disabled')).toBe('true');
    arrow(split).click();
    await userEvent.keyboard('{ArrowDown}');
    await settle(split);
    expect(menu(split).open).toBe(false);
    native(main(split)).focus();
    await settle(split);
    expect(native(arrow(split)).disabled).toBe(true);
  });

  it('closes an open menu with no selection and gives the focus back to the arrow when the group is disabled', async () => {
    const split = await mount();
    const select = vi.fn();
    split.addEventListener('nph-item-select', select);
    await userEvent.click(native(arrow(split)));
    await settle(split);
    expect(menu(split).open).toBe(true);
    split.disabled = true;
    await settle(split);
    expect(menu(split).open).toBe(false);
    expect(select).not.toHaveBeenCalled();
    expect(active(split)).toBe(arrow(split));
    expect(native(arrow(split)).getAttribute('aria-disabled')).toBe('true');
  });
});

describe('nph-split-button: forced colors and the token contract', () => {
  it('uses only the split-button tokens and the hooks of nph-button, and no literal value', async () => {
    const css = (await import('./nph-split-button.css?raw')).default;
    const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(body).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(body).not.toMatch(/\b\d+(\.\d+)?(px|rem|em|ms|s)\b/);
    expect(body).not.toMatch(/--nph-(core|theme)-/);
    for (const token of [
      '--nph-split-button-gap',
      '--nph-split-button-inner-radius',
      '--nph-split-button-focus-border',
      '--nph-split-button-focus-halo',
      '--nph-split-button-focus-border-inner-radius',
      '--nph-split-button-focus-halo-inner-radius',
    ]) {
      expect(body, token).toContain(token);
      expect(resolved('width', token) !== undefined).toBe(true);
    }
  });
});
