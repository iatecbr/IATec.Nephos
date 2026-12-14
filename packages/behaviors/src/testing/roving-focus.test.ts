/**
 * The roving focus contract, in a real browser: it passes on a set built from the behaviors, and it
 * fails on each way of breaking that set. A contract that cannot fail would replace component
 * checks with nothing (P145, item 6).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { hasCommandModifier, nextIndex, type NextIndexOptions } from '../core';
import { createTabStops, isRTL } from '../dom';
import { expectRovingFocus } from './roving-focus';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('dir');
});

type Breakage = 'none' | 'no-wrap' | 'no-rtl' | 'no-home-end' | 'modifier' | 'vertical-too';

/** A row of buttons with one Tab stop, wired by hand from the behaviors, and optionally broken. */
function mountSet(count: number, options: NextIndexOptions & { breakage?: Breakage } = {}): HTMLButtonElement[] {
  const group = document.createElement('div');
  const buttons = Array.from({ length: count }, (_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `Item ${String(index + 1)}`;
    return button;
  });
  group.append(...buttons);
  document.body.append(group);
  const stops = createTabStops<HTMLButtonElement>();
  stops.apply(buttons, buttons[0]);
  const breakage = options.breakage ?? 'none';
  group.addEventListener('keydown', (event) => {
    if (breakage !== 'modifier' && hasCommandModifier(event)) return;
    const from = buttons.indexOf(event.target as HTMLButtonElement);
    let key = event.key;
    if (breakage === 'no-home-end' && (key === 'Home' || key === 'End')) return;
    if (breakage === 'vertical-too' && key === 'ArrowDown') key = 'ArrowRight';
    const rtl = breakage === 'no-rtl' ? false : isRTL(group);
    const next = nextIndex(count, from, { key }, { ...options, rtl: options.rtl ?? rtl });
    if (next === undefined) return;
    event.preventDefault();
    /* An arrow that would jump from one end to the other stays where it is. */
    if (breakage === 'no-wrap' && key.startsWith('Arrow') && Math.abs(next - from) > 1) return;
    const target = buttons[next];
    if (target === undefined) return;
    stops.apply(buttons, target);
    target.focus();
  });
  return buttons;
}

describe('expectRovingFocus', () => {
  it('passes on a horizontal set that follows the toolbar pattern', async () => {
    const items = mountSet(4);
    await expectRovingFocus({ items: () => items });
  });

  it('passes on a set of both axes, no Home and End and no mirroring, as a radio group', async () => {
    const items = mountSet(3, { orientation: 'both', homeEnd: false, rtl: false });
    await expectRovingFocus({ items: () => items, orientation: 'both', homeEnd: false, rtl: 'ignore' });
  });

  it('puts the page direction back, also when it was set before', async () => {
    document.documentElement.setAttribute('dir', 'ltr');
    const items = mountSet(3);
    await expectRovingFocus({ items: () => items });
    expect(document.documentElement.getAttribute('dir')).toBe('ltr');
  });

  for (const breakage of ['no-wrap', 'no-rtl', 'no-home-end', 'modifier', 'vertical-too'] as const) {
    it(`fails on a set broken by ${breakage}`, async () => {
      const items = mountSet(4, { breakage });
      await expect(expectRovingFocus({ items: () => items })).rejects.toThrow();
    });
  }

  it('fails when it is told the wrong pattern', async () => {
    const items = mountSet(3);
    await expect(expectRovingFocus({ items: () => items, orientation: 'both' })).rejects.toThrow();
  });

  it('needs at least two items', async () => {
    const items = mountSet(1);
    await expect(expectRovingFocus({ items: () => items })).rejects.toThrow(/at least two/);
  });
});
