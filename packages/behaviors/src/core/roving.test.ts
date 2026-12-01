/**
 * The roving index in Node (P145, item 6). The cases state the WAI-ARIA rule; the comparison with
 * the copies proves the move of each component is identical, over every small set.
 */
import { describe, expect, it } from 'vitest';
import { hasCommandModifier } from './keys';
import { nextIndex, pickTabStop } from './roving';

const ARROWS = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', 'a', ' '];

describe('nextIndex', () => {
  it('moves forward and back on the horizontal axis, and wraps at both ends', () => {
    expect(nextIndex(4, 0, { key: 'ArrowRight' })).toBe(1);
    expect(nextIndex(4, 3, { key: 'ArrowRight' })).toBe(0);
    expect(nextIndex(4, 0, { key: 'ArrowLeft' })).toBe(3);
    expect(nextIndex(4, 2, { key: 'ArrowLeft' })).toBe(1);
  });

  it('leaves Up and Down alone on a horizontal set, and Left and Right on a vertical one', () => {
    expect(nextIndex(4, 0, { key: 'ArrowDown' })).toBeUndefined();
    expect(nextIndex(4, 0, { key: 'ArrowUp' })).toBeUndefined();
    expect(nextIndex(4, 0, { key: 'ArrowRight' }, { orientation: 'vertical' })).toBeUndefined();
    expect(nextIndex(4, 0, { key: 'ArrowDown' }, { orientation: 'vertical' })).toBe(1);
  });

  it('answers both pairs of arrows when the orientation is both', () => {
    expect(nextIndex(3, 0, { key: 'ArrowRight' }, { orientation: 'both' })).toBe(1);
    expect(nextIndex(3, 0, { key: 'ArrowDown' }, { orientation: 'both' })).toBe(1);
    expect(nextIndex(3, 0, { key: 'ArrowLeft' }, { orientation: 'both' })).toBe(2);
    expect(nextIndex(3, 0, { key: 'ArrowUp' }, { orientation: 'both' })).toBe(2);
  });

  it('swaps Left and Right in right-to-left writing, and never Up and Down', () => {
    expect(nextIndex(4, 0, { key: 'ArrowLeft' }, { rtl: true })).toBe(1);
    expect(nextIndex(4, 0, { key: 'ArrowRight' }, { rtl: true })).toBe(3);
    expect(nextIndex(4, 0, { key: 'ArrowDown' }, { orientation: 'both', rtl: true })).toBe(1);
  });

  it('goes to the first and the last item with Home and End, unless they are turned off', () => {
    expect(nextIndex(5, 2, { key: 'Home' })).toBe(0);
    expect(nextIndex(5, 2, { key: 'End' })).toBe(4);
    expect(nextIndex(5, 2, { key: 'Home' }, { homeEnd: false })).toBeUndefined();
    expect(nextIndex(5, 2, { key: 'End' }, { homeEnd: false })).toBeUndefined();
  });

  it('takes the key of an empty set and moves nothing', () => {
    expect(nextIndex(0, -1, { key: 'ArrowRight' })).toBe(-1);
    expect(nextIndex(0, -1, { key: 'Home' })).toBe(-1);
    expect(nextIndex(0, -1, { key: 'Enter' })).toBeUndefined();
  });

  it('counts from just before the first item when the current one is not in the set', () => {
    expect(nextIndex(4, -1, { key: 'ArrowRight' })).toBe(0);
    expect(nextIndex(4, -1, { key: 'ArrowLeft' })).toBe(2);
  });

  it('does not read the modifiers: the caller decides', () => {
    expect(nextIndex(3, 0, { key: 'ArrowRight', ctrlKey: true })).toBe(1);
    expect(hasCommandModifier({ key: 'ArrowRight', ctrlKey: true })).toBe(true);
    expect(hasCommandModifier({ key: 'ArrowRight', altKey: true })).toBe(true);
    expect(hasCommandModifier({ key: 'ArrowRight', metaKey: true })).toBe(true);
    expect(hasCommandModifier({ key: 'ArrowRight', shiftKey: true })).toBe(false);
  });
});

/* The arithmetic of the copies, as each component wrote it before P145. */
function toggleGroupOrToolbar(enabled: number, position: number, key: string, rtl: boolean): number | undefined {
  const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
  const backward = rtl ? 'ArrowRight' : 'ArrowLeft';
  if (key === forward) return (position + 1) % enabled;
  if (key === backward) return (position - 1 + enabled) % enabled;
  if (key === 'Home') return 0;
  if (key === 'End') return enabled - 1;
  return undefined;
}
function tabs(enabled: number, at: number, key: string, rtl: boolean): number | undefined {
  if (key === 'ArrowRight' || key === 'ArrowLeft') {
    const forward = (key === 'ArrowRight') !== rtl;
    return (at + (forward ? 1 : -1) + enabled) % enabled;
  }
  if (key === 'Home') return 0;
  if (key === 'End') return enabled - 1;
  return undefined;
}
function radio(responsive: number, index: number, key: string): number | undefined {
  const step = ['ArrowDown', 'ArrowRight'].includes(key) ? 1 : ['ArrowUp', 'ArrowLeft'].includes(key) ? -1 : 0;
  if (step === 0) return undefined;
  return (index + step + responsive) % responsive;
}
/** An index of the copies and of `nextIndex` reach the same item: `-0` and `0` are the same slot. */
const slot = (value: number | undefined): number | undefined => (value === undefined ? undefined : value + 0);

describe('nextIndex matches the copies it replaces', () => {
  for (let count = 1; count <= 6; count += 1) {
    it(`toggle group and toolbar, ${String(count)} item(s)`, () => {
      for (let from = 0; from < count; from += 1) {
        for (const key of ARROWS) {
          for (const rtl of [false, true]) {
            expect(slot(nextIndex(count, from, { key }, { rtl })), `${key} from ${String(from)}`).toBe(toggleGroupOrToolbar(count, from, key, rtl));
          }
        }
      }
    });

    it(`tabs, ${String(count)} enabled tab(s), from -1 too`, () => {
      for (let from = -1; from < count; from += 1) {
        for (const key of ARROWS) {
          for (const rtl of [false, true]) {
            expect(slot(nextIndex(count, from, { key }, { rtl })), `${key} from ${String(from)}`).toBe(slot(tabs(count, from, key, rtl)));
          }
        }
      }
    });

    it(`radio, ${String(count)} reachable radio(s), from -1 too`, () => {
      for (let from = -1; from < count; from += 1) {
        for (const key of ARROWS) {
          const options = { orientation: 'both', rtl: false, homeEnd: false } as const;
          expect(slot(nextIndex(count, from, { key }, options)), `${key} from ${String(from)}`).toBe(slot(radio(count, from, key)));
        }
      }
    });
  }
});

describe('pickTabStop', () => {
  const items = [
    { id: 'a', pressed: false, focused: false },
    { id: 'b', pressed: true, focused: false },
    { id: 'c', pressed: true, focused: true },
  ];

  it('takes the first item that matches the first preference that matches', () => {
    expect(pickTabStop(items, (item) => item.focused, (item) => item.pressed)?.id).toBe('c');
    expect(pickTabStop(items, (item) => item.id === 'x', (item) => item.pressed)?.id).toBe('b');
  });

  it('falls back to the first item, and to nothing in an empty set', () => {
    expect(pickTabStop(items, (item) => item.id === 'x')?.id).toBe('a');
    expect(pickTabStop(items)?.id).toBe('a');
    expect(pickTabStop([], () => true)).toBeUndefined();
  });
});
