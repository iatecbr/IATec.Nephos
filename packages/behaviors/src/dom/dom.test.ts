/** The DOM bindings of the behaviors, in a real browser (P21, item 5; P145, item 6). */
import { afterEach, describe, expect, it } from 'vitest';
import { createTabStops } from './tab-stops';
import { isComposing } from './composition';
import { isRTL } from './direction';
import { revealActive } from './reveal';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('dir');
});

describe('isRTL', () => {
  it('reads the direction now, from the page or from an ancestor, through a shadow root', () => {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    const inner = document.createElement('span');
    root.append(inner);
    document.body.append(host);
    expect(isRTL(inner)).toBe(false);
    document.documentElement.setAttribute('dir', 'rtl');
    expect(isRTL(inner)).toBe(true);
    host.setAttribute('dir', 'ltr');
    expect(isRTL(inner)).toBe(false);
  });
});

describe('createTabStops', () => {
  const buttons = (count: number): HTMLButtonElement[] => {
    const list = Array.from({ length: count }, () => document.createElement('button'));
    document.body.append(...list);
    return list;
  };

  it('takes the tabindex off the stop and writes -1 on the others', () => {
    const [a, b, c] = buttons(3) as [HTMLButtonElement, HTMLButtonElement, HTMLButtonElement];
    const stops = createTabStops<HTMLButtonElement>();
    a.setAttribute('tabindex', '-1');
    stops.apply([a, b, c], a);
    expect(a.hasAttribute('tabindex')).toBe(false);
    expect(b.getAttribute('tabindex')).toBe('-1');
    expect(c.getAttribute('tabindex')).toBe('-1');
    stops.apply([a, b, c], c);
    expect(c.hasAttribute('tabindex')).toBe(false);
    expect(a.getAttribute('tabindex')).toBe('-1');
  });

  it('writes -1 on every item when there is no stop', () => {
    const list = buttons(2);
    createTabStops<HTMLButtonElement>().apply(list, undefined);
    expect(list.map((button) => button.getAttribute('tabindex'))).toEqual(['-1', '-1']);
  });

  it('gives the Tab order back to an item that left the set, and to every item on release', () => {
    const [a, b, c] = buttons(3) as [HTMLButtonElement, HTMLButtonElement, HTMLButtonElement];
    const stops = createTabStops<HTMLButtonElement>();
    stops.apply([a, b, c], a);
    stops.apply([a, b], a);
    expect(c.hasAttribute('tabindex')).toBe(false);
    expect(b.getAttribute('tabindex')).toBe('-1');
    stops.release(new Set([b]));
    expect(b.getAttribute('tabindex')).toBe('-1');
    stops.release();
    expect(b.hasAttribute('tabindex')).toBe(false);
  });

  it('never touches an element it did not write', () => {
    const [a, b] = buttons(2) as [HTMLButtonElement, HTMLButtonElement];
    b.setAttribute('tabindex', '3');
    const stops = createTabStops<HTMLButtonElement>();
    stops.apply([a], a);
    stops.release();
    expect(b.getAttribute('tabindex')).toBe('3');
  });
});

describe('revealActive', () => {
  function list(): { scroller: HTMLElement; rows: HTMLElement[] } {
    const scroller = document.createElement('div');
    scroller.style.cssText = 'height: 100px; overflow: auto;';
    const rows = Array.from({ length: 10 }, () => {
      const row = document.createElement('div');
      row.style.cssText = 'height: 40px;';
      return row;
    });
    scroller.append(...rows);
    document.body.append(scroller);
    return { scroller, rows };
  }

  it('scrolls down just enough to show a row below the view', () => {
    const { scroller, rows } = list();
    revealActive(scroller, rows[4] as HTMLElement);
    expect(scroller.scrollTop).toBe(100);
  });

  it('scrolls up to the top of a row above the view', () => {
    const { scroller, rows } = list();
    scroller.scrollTop = 200;
    revealActive(scroller, rows[2] as HTMLElement);
    expect(scroller.scrollTop).toBe(80);
  });

  it('leaves the list alone when the row is in view, and never scrolls the page', () => {
    const { scroller, rows } = list();
    const page = document.scrollingElement?.scrollTop ?? 0;
    revealActive(scroller, rows[1] as HTMLElement);
    expect(scroller.scrollTop).toBe(0);
    expect(document.scrollingElement?.scrollTop ?? 0).toBe(page);
  });
});

describe('isComposing', () => {
  const key = (init: KeyboardEventInit): KeyboardEvent => new KeyboardEvent('keydown', { key: 'Enter', ...init });

  it('is true for a key pressed during a composition', () => {
    expect(isComposing(key({ isComposing: true }))).toBe(true);
  });

  it('is true for the key Safari sends right after the composition ends, with keyCode 229 and isComposing false', () => {
    expect(isComposing(key({ isComposing: false, keyCode: 229 }))).toBe(true);
  });

  it('is false for an ordinary key', () => {
    expect(isComposing(key({}))).toBe(false);
    expect(isComposing(key({ keyCode: 13 }))).toBe(false);
  });
});
