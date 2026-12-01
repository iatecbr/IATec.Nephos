export type ArrowSide = 'top' | 'right' | 'bottom' | 'left';
export type ArrowAlignment = 'start' | 'center' | 'end';

export interface ArrowOffsetInput {
  /** The side of the anchor the surface took. */
  side: ArrowSide;
  align: ArrowAlignment;
  /** Right-to-left writing: `start` and `end` flip on the top and bottom sides. */
  rtl: boolean;
  /** The length of the edge that faces the anchor, in pixels. */
  length: number;
  /** The length of the arrow along that edge, in pixels. */
  arrowLength: number;
  /** The closest the arrow may come to a corner, in pixels. */
  inset: number;
  /** How far the window pushed the surface along that edge, in pixels; the arrow slides back by it. */
  shift: number;
}

/**
 * Where the arrow starts along the edge that faces the anchor, in pixels from the low corner (the
 * left on the top and bottom sides, the top on the others). `start` and `end` keep it `inset` from
 * their corner and `center` puts it in the middle; when the window pushed the surface, the arrow
 * slides back by the same amount, so the tip still points to the anchor, and never gets closer to a
 * corner than `inset`.
 */
export function findArrowOffset(input: ArrowOffsetInput): number {
  const horizontalSide = input.side === 'bottom' || input.side === 'top';
  const low = input.inset;
  const high = Math.max(input.length - input.inset - input.arrowLength, low);
  /* The physical corner the alignment counts from: the inline start flips in right-to-left writing. */
  const fromLow = horizontalSide ? (input.align === 'start') !== input.rtl : input.align === 'start';
  const offset = input.align === 'center' ? (input.length - input.arrowLength) / 2 : fromLow ? low : high;
  return Math.min(Math.max(offset + input.shift, low), high);
}
