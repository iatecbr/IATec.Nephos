/** The element a component points to by id, in a real browser (P145, item 6; DSA-139). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createReference, type Reference, type ReferenceOptions } from './reference';

const frame = (): Promise<void> => new Promise((resolve) => requestAnimationFrame(() => resolve()));
const references: Reference<HTMLElement>[] = [];

afterEach(() => {
  for (const reference of references.splice(0)) reference.disconnect();
  document.body.replaceChildren();
});

function setup(id: string, options: Partial<ReferenceOptions<HTMLElement>> = {}) {
  const host = document.createElement('div');
  document.body.append(host);
  const onAttach = vi.fn();
  const onDetach = vi.fn();
  const onLookup = vi.fn();
  let wanted = id;
  const reference = createReference<HTMLElement>({ host, id: () => wanted, onAttach, onDetach, onLookup, ...options });
  references.push(reference);
  return {
    host,
    reference,
    onAttach,
    onDetach,
    onLookup,
    setId: (next: string) => {
      wanted = next;
    },
  };
}

function button(id: string, parent: Node = document.body): HTMLButtonElement {
  const element = document.createElement('button');
  element.id = id;
  parent.appendChild(element);
  return element;
}

describe('createReference', () => {
  it('finds the element with the id in the root of the host and wires it', () => {
    const trigger = button('opener');
    const { reference, onAttach, onLookup } = setup('opener');
    reference.connect();
    expect(reference.current).toBe(trigger);
    expect(onAttach).toHaveBeenCalledWith(trigger);
    expect(onLookup).toHaveBeenCalled();
  });

  it('does not take the host, an element of another root or an empty id', () => {
    const { host, reference } = setup('self');
    host.id = 'self';
    reference.connect();
    expect(reference.current).toBeNull();
    const shadow = document.createElement('div');
    document.body.append(shadow);
    button('inner', shadow.attachShadow({ mode: 'open' }));
    const other = setup('inner');
    other.reference.connect();
    expect(other.reference.current).toBeNull();
    const empty = setup('');
    empty.reference.connect();
    expect(empty.reference.waiting).toBe(false);
  });

  it('looks once more on the next frame, and stops there', async () => {
    const { reference, onAttach } = setup('later');
    reference.connect();
    expect(reference.waiting).toBe(true);
    const trigger = button('later');
    await frame();
    expect(reference.waiting).toBe(false);
    expect(reference.current).toBe(trigger);
    expect(onAttach).toHaveBeenCalledOnce();

    const missing = setup('never');
    missing.reference.connect();
    await frame();
    expect(missing.reference.waiting).toBe(false);
    button('never');
    await frame();
    expect(missing.reference.current).toBeNull();
  });

  it('writes aria-haspopup only when the element has none, and removes only its own', () => {
    const bare = button('bare');
    const set = button('set');
    set.setAttribute('aria-haspopup', 'listbox');
    const first = setup('bare', { haspopup: 'menu' });
    const second = setup('set', { haspopup: 'menu' });
    first.reference.connect();
    second.reference.connect();
    expect(bare.getAttribute('aria-haspopup')).toBe('menu');
    expect(set.getAttribute('aria-haspopup')).toBe('listbox');
    first.reference.disconnect();
    second.reference.disconnect();
    expect(bare.hasAttribute('aria-haspopup')).toBe(false);
    expect(set.getAttribute('aria-haspopup')).toBe('listbox');
  });

  it('releases the element while it is still current, then forgets it', () => {
    const trigger = button('opener');
    const seen: (HTMLElement | null)[] = [];
    const { reference } = setup('opener', {
      onDetach: (element) => {
        seen.push(element, reference.current);
      },
    });
    reference.connect();
    reference.disconnect();
    expect(seen).toEqual([trigger, trigger]);
    expect(reference.current).toBeNull();
  });

  it('with watch, finds a node that takes the id; without it, does not', async () => {
    const old = button('swap');
    const watched = setup('swap', { watch: true });
    const plain = setup('swap');
    watched.reference.connect();
    plain.reference.connect();
    old.remove();
    const replacement = button('swap');
    await Promise.resolve();
    await frame();
    expect(watched.reference.current).toBe(replacement);
    expect(watched.onDetach).toHaveBeenCalledWith(old);
    expect(plain.reference.current).toBe(old);
  });

  it('with watch, says when a change of the root left the same element', async () => {
    button('stay');
    const onUnchanged = vi.fn();
    const { reference } = setup('stay', { watch: true, onUnchanged });
    reference.connect();
    document.body.append(document.createElement('span'));
    await Promise.resolve();
    expect(onUnchanged).toHaveBeenCalled();
  });

  it('cancels a look that is due when the host leaves', async () => {
    const { reference, onAttach } = setup('late');
    reference.connect();
    reference.disconnect();
    button('late');
    await frame();
    expect(reference.current).toBeNull();
    expect(onAttach).not.toHaveBeenCalled();
  });

  it('follows a new id on refresh', () => {
    const first = button('one');
    const second = button('two');
    const { reference, setId, onDetach } = setup('one');
    reference.connect();
    expect(reference.current).toBe(first);
    setId('two');
    reference.refresh();
    expect(onDetach).toHaveBeenCalledWith(first);
    expect(reference.current).toBe(second);
  });
});
