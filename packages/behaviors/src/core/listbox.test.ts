/**
 * The step of the active descendant in Node (P145, item 6). The comparison with the copies proves
 * the move of each listbox is identical.
 */
import { describe, expect, it } from 'vitest';
import { LISTBOX_PAGE_STEP, stepIndex } from './listbox';

describe('stepIndex', () => {
  it('moves by the step and stops at both ends, never wrapping', () => {
    expect(stepIndex(5, 1, 1)).toBe(2);
    expect(stepIndex(5, 4, 1)).toBe(4);
    expect(stepIndex(5, 0, -1)).toBe(0);
    expect(stepIndex(30, 3, LISTBOX_PAGE_STEP)).toBe(13);
    expect(stepIndex(30, 25, LISTBOX_PAGE_STEP)).toBe(29);
    expect(stepIndex(30, 3, -LISTBOX_PAGE_STEP)).toBe(0);
  });

  it('goes to the first option forward and the last one back when none is active', () => {
    expect(stepIndex(5, -1, 1)).toBe(0);
    expect(stepIndex(5, -1, LISTBOX_PAGE_STEP)).toBe(0);
    expect(stepIndex(5, -1, -1)).toBe(4);
  });

  it('answers -1 when there is no option', () => {
    expect(stepIndex(0, -1, 1)).toBe(-1);
    expect(stepIndex(0, -1, -1)).toBe(-1);
  });

  it('pages by ten options', () => {
    expect(LISTBOX_PAGE_STEP).toBe(10);
  });
});

/* The step of the copies (select, combobox, multi combobox, tree select), as they wrote it before P145. */
function copy(count: number, index: number, delta: number): number {
  if (count === 0) return -1;
  if (index === -1) return delta > 0 ? 0 : count - 1;
  return Math.min(Math.max(index + delta, 0), count - 1);
}
/* The step of `nph-command`: no wrap, and nothing past an end, which leaves the active row where it was. */
function command(count: number, at: number, direction: 1 | -1): number {
  if (count === 0) return -1;
  if (at === -1) return direction === 1 ? 0 : count - 1;
  return at + direction >= 0 && at + direction < count ? at + direction : at;
}

describe('stepIndex matches the copies it replaces', () => {
  it('select, combobox, multi combobox and tree select, for every small list and step', () => {
    for (let count = 0; count <= 25; count += 1) {
      for (let from = -1; from < count; from += 1) {
        for (const delta of [1, -1, LISTBOX_PAGE_STEP, -LISTBOX_PAGE_STEP]) {
          expect(stepIndex(count, from, delta), `${String(delta)} from ${String(from)} of ${String(count)}`).toBe(copy(count, from, delta));
        }
      }
    }
  });

  it('command, for every small list and direction', () => {
    for (let count = 0; count <= 8; count += 1) {
      for (let from = -1; from < count; from += 1) {
        for (const direction of [1, -1] as const) {
          expect(stepIndex(count, from, direction)).toBe(command(count, from, direction));
        }
      }
    }
  });
});
