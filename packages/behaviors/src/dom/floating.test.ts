/** The floating layer of the behaviors, in a real browser: position, the dismiss stack and presence (P145, DSA-136). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindLayer, type Layer } from './layer';
import { createPresence } from './presence';
import { position } from './position';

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
