/** The floating layer of the behaviors, in a real browser: position, the dismiss stack and presence (P145, DSA-136). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindLayer, type Layer } from './layer';
import { createPresence } from './presence';
import { measureLength } from './measure';
import { marginGap, position } from './position';

afterEach(() => {
  document.body.replaceChildren();
});

const box = (css: string): HTMLDivElement => {
  const element = document.createElement('div');
  element.style.cssText = css;
  document.body.append(element);
  return element;
};

describe('position', () => {
  const surfaceCss = 'position:fixed;width:100px;height:50px;margin:0;';

  it('puts the surface under the anchor, centered, with the gap', async () => {
    const anchor = box('position:fixed;left:200px;top:100px;width:40px;height:20px;');
    const surface = box(surfaceCss);
    const placed = await position(anchor, surface, { side: 'bottom', align: 'center', gap: () => 8 });
    expect(placed.side).toBe('bottom');
    expect(surface.getBoundingClientRect().top).toBe(128);
    expect(surface.getBoundingClientRect().left).toBe(170);
  });

  it('aligns to the start and to the end of the anchor', async () => {
    const anchor = box('position:fixed;left:200px;top:100px;width:40px;height:20px;');
    const surface = box(surfaceCss);
    await position(anchor, surface, { side: 'bottom', align: 'start', gap: () => 0 });
    expect(surface.getBoundingClientRect().left).toBe(200);
    await position(anchor, surface, { side: 'bottom', align: 'end', gap: () => 0 });
    expect(surface.getBoundingClientRect().right).toBe(240);
  });

  it('turns to the opposite side only when the requested one lacks room', async () => {
    const anchor = box(`position:fixed;left:200px;bottom:4px;width:40px;height:20px;`);
    const surface = box(surfaceCss);
    expect((await position(anchor, surface, { side: 'bottom', align: 'center', gap: () => 0 })).side).toBe('top');
    const high = box('position:fixed;left:200px;top:4px;width:40px;height:20px;');
    expect((await position(high, surface, { side: 'bottom', align: 'center', gap: () => 0 })).side).toBe('bottom');
  });

  it('never leaves the window and reports how far it was pushed', async () => {
    const anchor = box('position:fixed;left:0px;top:100px;width:20px;height:20px;');
    const surface = box(surfaceCss);
    const placed = await position(anchor, surface, { side: 'bottom', align: 'center', gap: () => 0 });
    expect(surface.getBoundingClientRect().left).toBe(0);
    expect(placed.pushed.x).toBe(-40);
  });

  it('hides the surface when the anchor is out of the window, and shows it again', async () => {
    const anchor = box('position:fixed;left:200px;top:-100px;width:40px;height:20px;');
    const surface = box(surfaceCss);
    expect((await position(anchor, surface, { side: 'bottom', align: 'center', gap: () => 0 })).visible).toBe(false);
    expect(surface.style.visibility).toBe('hidden');
    anchor.style.top = '100px';
    expect((await position(anchor, surface, { side: 'bottom', align: 'center', gap: () => 0 })).visible).toBe(true);
    expect(surface.style.visibility).toBe('');
  });
});

describe('position options', () => {
  const surfaceCss = 'position:fixed;width:100px;height:50px;margin:0;';
  const anchorAt = (css: string): HTMLDivElement => box(`position:fixed;width:40px;height:20px;${css}`);

  it('reads the direction of the anchor, not of the surface, for start and end', async () => {
    const anchor = anchorAt('left:300px;top:100px;direction:rtl;');
    const surface = box(surfaceCss);
    await position(anchor, surface, { side: 'bottom', align: 'start', gap: () => 0 });
    expect(surface.getBoundingClientRect().right).toBe(340);
  });

  it('takes the direction given when the anchor is not an element', async () => {
    const surface = box(surfaceCss);
    const point = { getBoundingClientRect: () => new DOMRect(300, 100, 0, 0) };
    await position(point, surface, { side: 'bottom', align: 'start', rtl: true, gap: () => 0 });
    expect(surface.getBoundingClientRect().right).toBe(300);
    await position(point, surface, { side: 'bottom', align: 'start', rtl: false, gap: () => 0 });
    expect(surface.getBoundingClientRect().left).toBe(300);
  });

  it('places a surface against a point and turns along it when it does not fit', async () => {
    const surface = box(surfaceCss);
    const point = { getBoundingClientRect: () => new DOMRect(document.documentElement.clientWidth - 20, 100, 0, 0) };
    await position(point, surface, { side: 'bottom', align: 'start', flipAlong: true, gap: () => 0 });
    expect(surface.getBoundingClientRect().right).toBe(document.documentElement.clientWidth - 20);
  });

  it('puts the corner where `along` says, and keeps clear of the anchor when the window would cover it', async () => {
    const anchor = anchorAt('left:300px;top:100px;');
    const surface = box(surfaceCss);
    await position(anchor, surface, { side: 'bottom', align: 'center', gap: () => 0, along: () => 250 });
    expect(surface.getBoundingClientRect().left).toBe(250);
    const tall = box('position:fixed;width:100px;height:2000px;margin:0;');
    await position(anchor, tall, { side: 'bottom', align: 'start', gap: () => 0, keepClear: true });
    const kept = tall.getBoundingClientRect();
    expect(kept.top >= 120 || kept.bottom <= 100).toBe(true);
    await position(anchor, tall, { side: 'bottom', align: 'start', gap: () => 0 });
    const clamped = tall.getBoundingClientRect();
    expect(clamped.top < 120 && clamped.bottom > 100).toBe(true);
  });

  it('lets a surface that is taller than the room limit itself, and keeps it in the window', async () => {
    const anchor = anchorAt('left:100px;top:100px;');
    const surface = box('position:fixed;width:100px;height:3000px;margin:0;');
    await position(anchor, surface, {
      side: 'bottom',
      align: 'start',
      gap: () => 0,
      prepare: () => (surface.style.maxHeight = ''),
      fit: ({ room, height }) => {
        if (height > room) surface.style.maxHeight = `${room}px`;
      },
    });
    expect(surface.getBoundingClientRect().bottom).toBeLessThanOrEqual(document.documentElement.clientHeight);
  });

  it('keeps the padding from the window edge and decides visibility by another element', async () => {
    const anchor = anchorAt('left:0px;top:100px;');
    const surface = box(surfaceCss);
    await position(anchor, surface, { side: 'bottom', align: 'start', padding: 8, gap: () => 0 });
    expect(surface.getBoundingClientRect().left).toBe(8);
    const away = anchorAt('left:0px;top:-500px;');
    expect((await position(away, surface, { side: 'bottom', align: 'start', gap: () => 0, visibleFor: null })).visible).toBe(true);
    expect((await position(anchor, surface, { side: 'bottom', align: 'start', gap: () => 0, visibleFor: away })).visible).toBe(false);
  });

  it('tries the fallbacks in order', async () => {
    const anchor = anchorAt('left:300px;top:0px;');
    const surface = box(surfaceCss);
    const placed = await position(anchor, surface, { side: 'top', align: 'center', gap: () => 0, fallbacks: ['bottom', 'left', 'right'] });
    expect(placed.side).toBe('bottom');
  });
});

describe('marginGap', () => {
  it('reads the margin of the side that faces the anchor, after writing the side', () => {
    const style = document.createElement('style');
    style.textContent = "#gap { margin: 1px 2px 3px 4px; } #gap[data-side='left'] { margin-right: 9px; }";
    document.body.append(style);
    const surface = box('');
    surface.id = 'gap';
    expect(marginGap(surface, 'bottom')).toBe(1);
    expect(marginGap(surface, 'top')).toBe(3);
    expect(marginGap(surface, 'right')).toBe(4);
    expect(marginGap(surface, 'left')).toBe(9);
    expect(surface.getAttribute('data-side')).toBe('left');
  });

  it('is the gap `position` uses when none is given', async () => {
    const anchor = box('position:fixed;left:200px;top:100px;width:40px;height:20px;');
    const surface = box('position:fixed;width:100px;height:50px;margin:6px 0 0 0;');
    await position(anchor, surface, { side: 'bottom', align: 'center' });
    expect(surface.getBoundingClientRect().top).toBe(126);
    expect(surface.getAttribute('data-side')).toBe('bottom');
  });
});

describe('measureLength', () => {
  it('gives a length token back in pixels, inside an element or a shadow root, and leaves nothing behind', () => {
    const host = box('--probe-length: 2.5rem;');
    expect(measureLength(host, '--probe-length')).toBe(40);
    expect(host.childElementCount).toBe(0);
    const root = box('--probe-length: 12px;').attachShadow({ mode: 'open' });
    expect(measureLength(root, '--probe-length')).toBe(12);
    expect(root.childElementCount).toBe(0);
  });
});

describe('createPresence', () => {
  it('leaves at once when the surface has no transition', () => {
    const surface = box('');
    const presence = createPresence();
    const done = vi.fn();
    presence.leave(surface, done);
    expect(done).toHaveBeenCalledOnce();
    expect(presence.leaving).toBe(false);
    expect(surface.inert).toBe(true);
  });

  it('waits for the transition, and a new enter stops the exit', async () => {
    const surface = box('transition: opacity 50ms;');
    const presence = createPresence();
    const done = vi.fn();
    presence.leave(surface, done);
    expect(presence.leaving).toBe(true);
    expect(presence.enter(surface)).toBe(true);
    expect(surface.inert).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(done).not.toHaveBeenCalled();
    expect(presence.enter(surface)).toBe(false);
    presence.leave(surface, done);
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(done).toHaveBeenCalledOnce();
  });
});

describe('createPresence, inert', () => {
  it('leaves the surface usable while it leaves when asked not to make it inert', () => {
    const surface = box('transition: opacity 50ms;');
    const presence = createPresence();
    presence.leave(surface, () => undefined, false);
    expect(surface.inert).toBe(false);
    presence.cancel();
  });
});

describe('bindLayer', () => {
  const layers: Layer[] = [];
  afterEach(() => {
    for (const layer of layers.splice(0)) layer.release();
  });
  const open = (inside: Node[], onDismiss = vi.fn(), isOpen = () => true) => {
    const surface = box('');
    const layer = bindLayer({
      surface,
      anchor: null,
      host: surface,
      isOpen,
      inside: () => inside,
      onDismiss,
      onReposition: () => undefined,
    });
    layers.push(layer);
    return { surface, layer, onDismiss };
  };
  const escape = (): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.body.dispatchEvent(event);
    return event;
  };

  it('closes the last layer opened only, and takes the key', () => {
    const first = open([]);
    const second = open([]);
    const event = escape();
    expect(second.onDismiss).toHaveBeenCalledWith('escape');
    expect(first.onDismiss).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(true);
  });

  it('skips a layer that is leaving and lets the one below take Escape', () => {
    const first = open([]);
    open([], vi.fn(), () => false);
    escape();
    expect(first.onDismiss).toHaveBeenCalledWith('escape');
  });

  it('leaves Escape alone when a control inside already used it', () => {
    const { onDismiss } = open([]);
    document.body.addEventListener('keydown', (event) => event.preventDefault(), { once: true });
    escape();
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('dismisses on a press outside, but not inside', () => {
    const inside = box('');
    const { onDismiss } = open([inside]);
    inside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
    expect(onDismiss).not.toHaveBeenCalled();
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
    expect(onDismiss).toHaveBeenCalledWith('outside');
  });

  it('takes Escape in the capture phase, on its own, for the keys it is given', () => {
    const first = open([]);
    const onDismiss = vi.fn();
    const surface = box('');
    layers.push(
      bindLayer({ surface, anchor: null, host: surface, escape: 'capture', escapeKeys: ['Escape', 'Esc'], outside: false, isOpen: () => true, onDismiss, onReposition: () => undefined }),
    );
    document.body.addEventListener('keydown', (event) => event.stopPropagation(), { once: true });
    const event = new KeyboardEvent('keydown', { key: 'Esc', bubbles: true, cancelable: true });
    document.body.dispatchEvent(event);
    expect(onDismiss).toHaveBeenCalledWith('escape');
    expect(first.onDismiss).not.toHaveBeenCalled();
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('does not place again for a scroll it is told to ignore', async () => {
    const onReposition = vi.fn();
    const surface = box('');
    layers.push(
      bindLayer({ surface, anchor: null, host: surface, isOpen: () => true, ignoreScroll: () => true, onDismiss: () => undefined, onReposition }),
    );
    window.dispatchEvent(new Event('scroll'));
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    expect(onReposition).not.toHaveBeenCalled();
  });

  it('stops listening once released', () => {
    const { layer, onDismiss } = open([]);
    layer.release();
    escape();
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('places again once for many scrolls in a frame', async () => {
    const onReposition = vi.fn();
    const surface = box('');
    const layer = bindLayer({ surface, anchor: null, host: surface, isOpen: () => true, inside: () => [], onDismiss: () => undefined, onReposition });
    layers.push(layer);
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('resize'));
    layer.reposition();
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    expect(onReposition).toHaveBeenCalledOnce();
  });
});
