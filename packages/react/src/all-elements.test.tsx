import { act, createElement, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ELEMENT_CASES } from './testing/elements-table';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/**
 * An element that answers an event only when something changed. `nph-input-otp` drops an `input` that leaves the code as it was, so the test
 * types a character in its inner field first, as a person would. The wrapper is the same; the component is what asks for it.
 */
const BEFORE_NATIVE_EVENT: Readonly<Record<string, (element: HTMLElement) => void>> = {
  'nph-input-otp': (element) => {
    const inner = element.shadowRoot?.querySelector('input');
    /* A different character each time: an event of a child also reaches the field, and what it read is the code now. */
    if (inner) inner.value = String((Number(inner.value || '0') % 9) + 1);
  },
};

let cleanup: (() => Promise<void>) | undefined;
afterEach(async () => {
  await cleanup?.();
  cleanup = undefined;
});

/** Renders the wrapper with the given props and gives the element it made. */
async function mount(Component: ComponentType<Record<string, unknown>>, tag: string, props: Record<string, unknown>): Promise<HTMLElement> {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => root.render(createElement(Component, props)));
  cleanup = async () => {
    await act(async () => root.unmount());
    host.remove();
  };
  const element = host.querySelector(tag);
  if (!(element instanceof HTMLElement)) throw new Error(`${tag} was not rendered`);
  /* The shadow root is drawn after the first update; a test that reaches into it waits for that. */
  await (element as { updateComplete?: Promise<unknown> }).updateComplete;
  return element;
}

/* The same proof the Angular package has in `elements.spec.ts`: every element of the manifest has a wrapper, and the wrapper takes the
 * properties and the events the element has. The names are checked by the compiler in `testing/elements-table.ts`; this runs them. */
describe('every wrapper of the package (P147)', () => {
  it('covers the elements of the manifest: there are as many as the entry points', () => {
    expect(ELEMENT_CASES.length).toBeGreaterThanOrEqual(70);
    expect(new Set(ELEMENT_CASES.map(({ tag }) => tag)).size).toBe(ELEMENT_CASES.length);
  });

  describe.each(ELEMENT_CASES.map((entry) => [entry.tag, entry] as const))('%s', (_tag, entry) => {
    const Component = entry.Component as ComponentType<Record<string, unknown>>;

    it('renders its custom element and keeps the class of the component', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const element = await mount(Component, entry.tag, {});
      expect(element.localName).toBe(entry.tag);
      expect(element).toBeInstanceOf(customElements.get(entry.tag));
      vi.restoreAllMocks();
    });

    it('runs the handler of each event once, for the event of the element and not for the one of a child', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const events = [
        ...entry.events.map((event) => ({ ...event, make: () => new CustomEvent(event.name, { detail: {}, bubbles: true, composed: true }) })),
        ...entry.native.map((event) => ({ ...event, make: () => new Event(event.name, { bubbles: true, composed: true }) })),
      ];
      const handlers = Object.fromEntries(events.map(({ prop }) => [prop, vi.fn()]));
      const element = await mount(Component, entry.tag, handlers);
      const child = document.createElement('span');
      element.append(child);
      for (const event of events) {
        const handler = handlers[event.prop];
        child.dispatchEvent(event.make());
        expect(handler, `${event.prop} ran for an event of a child`).not.toHaveBeenCalled();
        BEFORE_NATIVE_EVENT[entry.tag]?.(element);
        element.dispatchEvent(event.make());
        expect(handler, `${event.prop} did not run once for ${event.name}`).toHaveBeenCalledTimes(1);
      }
      vi.restoreAllMocks();
    });

    it('writes a property of the element, not an attribute', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      /* The first input whose default is a string, a number or a boolean gets another value of the same type; an object would break a
       * component that reads its text. `open` is left out: an overlay with no anchor closes itself at once. The wrapper must write the
       * value as a property of the element, which an attribute could not carry back. */
      const bare = document.createElement(entry.tag) as unknown as Record<string, unknown>;
      const name = entry.inputs.find((input) => input !== 'open' && ['string', 'number', 'boolean'].includes(typeof bare[input]));
      if (name === undefined) return;
      const current = bare[name];
      const next = typeof current === 'boolean' ? !current : typeof current === 'number' ? current + 1 : `${String(current)}x`;
      const element = await mount(Component, entry.tag, { [name]: next });
      expect((element as unknown as Record<string, unknown>)[name]).toBe(next);
      vi.restoreAllMocks();
    });
  });
});
