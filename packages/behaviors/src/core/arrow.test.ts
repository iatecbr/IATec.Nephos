/** The offset of the arrow in Node (P145, item 6): the arithmetic `nph-popover` and `nph-popconfirm` copied. */
import { describe, expect, it } from 'vitest';
import { findArrowOffset, type ArrowOffsetInput } from './arrow';

const base: ArrowOffsetInput = { side: 'bottom', align: 'center', rtl: false, length: 200, arrowLength: 16, inset: 12, shift: 0 };

describe('findArrowOffset', () => {
  it('puts the arrow in the middle for center, and at the inset of its corner for start and end', () => {
    expect(findArrowOffset(base)).toBe(92);
    expect(findArrowOffset({ ...base, align: 'start' })).toBe(12);
    expect(findArrowOffset({ ...base, align: 'end' })).toBe(172);
  });

  it('flips start and end in right-to-left writing on the top and bottom sides only', () => {
    expect(findArrowOffset({ ...base, align: 'start', rtl: true })).toBe(172);
    expect(findArrowOffset({ ...base, side: 'top', align: 'end', rtl: true })).toBe(12);
    expect(findArrowOffset({ ...base, side: 'left', align: 'start', rtl: true })).toBe(12);
    expect(findArrowOffset({ ...base, side: 'right', align: 'end', rtl: true })).toBe(172);
  });

  it('slides back by the shift of the window, never closer to a corner than the inset', () => {
    expect(findArrowOffset({ ...base, shift: 30 })).toBe(122);
    expect(findArrowOffset({ ...base, shift: -500 })).toBe(12);
    expect(findArrowOffset({ ...base, shift: 500 })).toBe(172);
  });

  it('stays at the inset when the edge is shorter than the arrow and both insets', () => {
    expect(findArrowOffset({ ...base, length: 20, align: 'end' })).toBe(12);
    expect(findArrowOffset({ ...base, length: 20 })).toBe(12);
  });
});
