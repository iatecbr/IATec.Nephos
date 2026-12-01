/** The Lit adapter of the reference by id, on a real host in a real browser (P145, item 3; DSA-139). */
import { LitElement } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';
import { useReference } from './reference';

const TAG = 'behaviors-reference-host';

class ReferenceHost extends LitElement {
  declare for: string;
  readonly wired: HTMLElement[] = [];
  readonly reference = useReference(this, {
    id: () => (this.for ?? '').trim(),
    haspopup: 'dialog',
    onAttach: (found) => {
      this.wired.push(found);
    },
    onDetach: (found) => {
      this.wired.splice(this.wired.indexOf(found), 1);
    },
  });
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('useReference', () => {
  it('looks up the element when the host connects and releases it when the host leaves', async () => {
    if (customElements.get(TAG) === undefined) {
      customElements.define(TAG, ReferenceHost);
    }
    const trigger = document.createElement('button');
    trigger.id = 'opener';
    document.body.append(trigger);
    const host = document.createElement(TAG) as ReferenceHost;
    host.for = 'opener';
    document.body.append(host);
    await host.updateComplete;
    expect(host.reference.current).toBe(trigger);
    expect(host.wired).toEqual([trigger]);
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    host.remove();
    expect(host.reference.current).toBeNull();
    expect(host.wired).toEqual([]);
    expect(trigger.hasAttribute('aria-haspopup')).toBe(false);
    document.body.append(host);
    expect(host.reference.current).toBe(trigger);
  });
});
