import { computePosition, flip, offset, platform, shift, size, type Middleware, type Placement } from '@floating-ui/dom';
import { isRTL } from './direction';

export type Side = 'top' | 'right' | 'bottom' | 'left';
export type Alignment = 'start' | 'center' | 'end';

/** What a surface is placed against: an element, or a box that is not one, such as the point of a click. */
export type Anchor = Element | { getBoundingClientRect(): DOMRect };

export interface PositionOptions {
  /** The side the surface asks for; it turns to the opposite one only when that has more room. */
  side: Side;
  align: Alignment;
  /**
   * The distance to the anchor on a side, in pixels. Default: `marginGap`, the margin of the side of
   * the surface that faces the anchor, so the value stays in the CSS of the component.
   */
  gap?: (side: Side) => number;
  /**
   * Sides to try, in order, when the requested one lacks room. The default is the opposite side; with
   * more, the surface takes the first that fits, or the one with the most room when none does.
   */
  fallbacks?: readonly Side[];
  /**
   * Where the surface starts along the anchor, instead of an alignment: the coordinate of its corner
   * on the axis that runs along the anchor (`x` on the top and bottom sides, `y` on the others), in
   * pixels. `align` is ignored when this is given.
   */
  along?: (context: { anchor: { x: number; y: number; width: number; height: number }; width: number; height: number; side: Side; rtl: boolean }) => number;
  /**
   * Called with the room the side has, so a surface taller than it can limit its height and scroll. The
   * surface is measured again when its size changes.
   */
  fit?: (context: { room: number; height: number; side: Side }) => void;
  /**
   * When the window pushes the surface over the anchor, it stays beside it on the main axis and the
   * window cuts what does not fit, so the anchor can still be clicked.
   */
  keepClear?: boolean;
  /** The anchor counts as out of the window when this is true, besides being scrolled out. */
  hidden?: () => boolean;
  /** The distance the surface keeps from the window edge, in pixels. Default 0. */
  padding?: number;
  /** The writing direction, when the anchor is not an element that has one. Default: the anchor's. */
  rtl?: boolean;
  /**
   * The element whose place in the window decides whether the surface is shown, when that is not the
   * anchor: a point has no place of its own. `null`: always shown.
   */
  visibleFor?: Element | null;
  /** The surface also turns along the anchor (start to end) when it does not fit, besides to the opposite side. */
  flipAlong?: boolean;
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
  /** Where the box of the surface sits in the window, margin excluded, in pixels. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** How far the window pushed the surface from where it would sit, along each axis, in pixels. */
  pushed: { x: number; y: number };
}

/**
 * The distance a surface keeps from its anchor on a side, carried by the margin of the side that faces
 * the anchor, in pixels. The side is written as `data-side` first, so a rule of the component that sets
 * the margin by side applies before the margin is read.
 */
export function marginGap(surface: HTMLElement, side: Side): number {
  surface.setAttribute('data-side', side);
  const style = getComputedStyle(surface);
  const margin = { bottom: style.marginTop, top: style.marginBottom, right: style.marginLeft, left: style.marginRight }[side];
  return parseFloat(margin) || 0;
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
export async function position(anchor: Anchor, surface: HTMLElement, options: PositionOptions): Promise<Position> {
  const gap = options.gap ?? ((side: Side): number => marginGap(surface, side));
  const box = (options.visibleFor === undefined ? anchor : options.visibleFor)?.getBoundingClientRect();
  const view = { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight };
  const visible =
    !(options.hidden?.() ?? false) &&
    (box === undefined || (box.bottom > 0 && box.top < view.height && box.right > 0 && box.left < view.width));
  surface.style.visibility = visible ? '' : 'hidden';
  if (!visible) {
    const { width, height } = surface.getBoundingClientRect();
    return { visible, side: options.side, x: 0, y: 0, width, height, pushed: { x: 0, y: 0 } };
  }
  if (options.maxWidth !== undefined) {
    surface.style.maxWidth = `${options.maxWidth}px`;
  }
  surface.style.top = '0px';
  surface.style.left = '0px';
  options.prepare?.();
  const { width, height } = surface.getBoundingClientRect();

  const alongMiddleware = (along: NonNullable<typeof options.along>): Middleware => ({
    name: 'along',
    async fn({ x, y, placement: current, rects, elements }) {
      const side = sideOf(current);
      const rtl = (await platform.isRTL?.(elements.floating)) ?? false;
      const value = along({ anchor: rects.reference, width: rects.floating.width, height: rects.floating.height, side, rtl });
      return side === 'top' || side === 'bottom' ? { x: value, y } : { x, y: value };
    },
  });
  const fitMiddleware = (fit: NonNullable<typeof options.fit>): Middleware =>
    size({
      padding: options.padding ?? 0,
      apply({ availableHeight, rects, placement: current }) {
        fit({ room: availableHeight, height: rects.floating.height, side: sideOf(current) });
      },
    });
  /* Remembers where the surface sits before the window moves it, for `keepClear`. */
  const marked: { x: number; y: number } = { x: 0, y: 0 };
  const mark = (): Middleware => ({
    name: 'mark',
    fn({ x, y }) {
      marked.x = x;
      marked.y = y;
      return {};
    },
  });
  const clear = (): Middleware => ({
    name: 'keepClear',
    fn({ x, y, placement: current, rects }) {
      const f = rects.floating;
      const r = rects.reference;
      const covers = x < r.x + r.width && x + f.width > r.x && y < r.y + r.height && y + f.height > r.y;
      if (!covers) return {};
      const side = sideOf(current);
      return side === 'top' || side === 'bottom' ? { y: marked.y } : { x: marked.x };
    },
  });
  const placement: Placement = options.align === 'center' ? options.side : `${options.side}-${options.align}`;
  const other: Alignment = options.align === 'end' ? 'start' : 'end';
  const along: Placement[] =
    options.flipAlong === true && options.align !== 'center'
      ? [`${options.side}-${other}`, `${OPPOSITE[options.side]}-${options.align}`, `${OPPOSITE[options.side]}-${other}`]
      : [];
  const fallbacks = along.length > 0 ? along : (options.fallbacks ?? [OPPOSITE[options.side]]).map((side): Placement => (options.align === 'center' ? side : `${side}-${options.align}`));
  const result = await computePosition(anchor, surface, {
    placement,
    strategy: 'fixed',
    /* `start` and `end` follow the writing direction of the anchor, not of the surface. */
    platform: { ...platform, isRTL: () => options.rtl ?? (anchor instanceof Element ? isRTL(anchor) : false) },
    middleware: [
      offset(({ placement: current }) => gap(sideOf(current))),
      flip({ crossAxis: options.flipAlong === true, fallbackPlacements: fallbacks, fallbackStrategy: 'bestFit', padding: options.padding ?? 0 }),
      ...(options.fit ? [fitMiddleware(options.fit)] : []),
      ...(options.along ? [alongMiddleware(options.along)] : []),
      ...(options.keepClear ? [mark()] : []),
      shift({ crossAxis: true, padding: options.padding ?? 0 }),
      ...(options.keepClear ? [clear()] : []),
    ],
  });
  /* The gap callback may set the side on the surface, and the margin below is read after it: ask once more for the side that won. */
  gap(sideOf(result.placement));
  const style = getComputedStyle(surface);
  surface.style.left = `${result.x - parseFloat(style.marginLeft)}px`;
  surface.style.top = `${result.y - parseFloat(style.marginTop)}px`;
  const moved = result.middlewareData.shift ?? { x: 0, y: 0 };
  return {
    visible,
    side: sideOf(result.placement),
    x: result.x,
    y: result.y,
    width,
    height,
    pushed: { x: -moved.x, y: -moved.y },
  };
}
