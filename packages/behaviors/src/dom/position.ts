import { computePosition, flip, offset, platform, shift, type Placement } from '@floating-ui/dom';
import { isRTL } from './direction';

export type Side = 'top' | 'right' | 'bottom' | 'left';
export type Alignment = 'start' | 'center' | 'end';

export interface PositionOptions {
  /** The side the surface asks for; it turns to the opposite one only when that has more room. */
  side: Side;
  align: Alignment;
  /**
   * The distance to the anchor on a side, in pixels. A component reads it from the margin of the
   * side that faces the anchor, so the value stays in its CSS.
   */
  gap: (side: Side) => number;
  /**
   * Sides to try, in order, when the requested one lacks room. The default is the opposite side; with
   * more, the surface takes the first that fits, or the one with the most room when none does.
   */
  fallbacks?: readonly Side[];
  /** The width the surface may take, in pixels. Left alone when it is absent. */
  maxWidth?: number;
  /** Runs after the width is set and the position is reset, and before the surface is measured. */
  prepare?: () => void;
}

export interface Position {
  /** False when the anchor is scrolled out of the window: the surface is hidden, not stuck to the edge. */
  visible: boolean;
  /** The side the surface took. */
  side: Side;
  width: number;
  height: number;
  /** How far the window pushed the surface from where it would sit, along each axis, in pixels. */
  pushed: { x: number; y: number };
}

const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

function sideOf(placement: Placement): Side {
  return placement.split('-')[0] as Side;
}

/**
 * Places a surface, already in the top layer, against its anchor with Floating UI: on the side asked
 * for, aligned to the anchor, turned to the opposite side only when it has more room, and never
 * outside the window. The result is written as `left` and `top`, discounting the margin of the
 * surface, which is how a component keeps its gap in CSS.
 */
export async function position(anchor: Element, surface: HTMLElement, options: PositionOptions): Promise<Position> {
  const box = anchor.getBoundingClientRect();
  const view = { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight };
  const visible = box.bottom > 0 && box.top < view.height && box.right > 0 && box.left < view.width;
  surface.style.visibility = visible ? '' : 'hidden';
  if (!visible) {
    const { width, height } = surface.getBoundingClientRect();
    return { visible, side: options.side, width, height, pushed: { x: 0, y: 0 } };
  }
  if (options.maxWidth !== undefined) {
    surface.style.maxWidth = `${options.maxWidth}px`;
  }
  surface.style.top = '0px';
  surface.style.left = '0px';
  options.prepare?.();
  const { width, height } = surface.getBoundingClientRect();

  const placement: Placement = options.align === 'center' ? options.side : `${options.side}-${options.align}`;
  const fallbacks = (options.fallbacks ?? [OPPOSITE[options.side]]).map((side): Placement => (options.align === 'center' ? side : `${side}-${options.align}`));
  const result = await computePosition(anchor, surface, {
    placement,
    strategy: 'fixed',
    /* `start` and `end` follow the writing direction of the anchor, not of the surface. */
    platform: { ...platform, isRTL: () => isRTL(anchor) },
    middleware: [
      offset(({ placement: current }) => options.gap(sideOf(current))),
      flip({ crossAxis: false, fallbackPlacements: fallbacks, fallbackStrategy: 'bestFit' }),
      shift({ crossAxis: true }),
    ],
  });
  /* The gap callback may set the side on the surface, and the margin below is read after it: ask once more for the side that won. */
  options.gap(sideOf(result.placement));
  const style = getComputedStyle(surface);
  surface.style.left = `${result.x - parseFloat(style.marginLeft)}px`;
  surface.style.top = `${result.y - parseFloat(style.marginTop)}px`;
  const moved = result.middlewareData.shift ?? { x: 0, y: 0 };
  return {
    visible,
    side: sideOf(result.placement),
    width,
    height,
    pushed: { x: -moved.x, y: -moved.y },
  };
}
