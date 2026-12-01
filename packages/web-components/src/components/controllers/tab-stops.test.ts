/** The Lit adapter of the tab stops, on a real host in a real browser (P145, item 3). */
import { LitElement } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';
import { useTabStops } from './tab-stops';

const TAG = 'behaviors-tab-stops-host';

afterEach(() => {
  document.body.replaceChildren();
});

describe('useTabStops', () => {
  it('gives every element its Tab order back when the host leaves the page', async () => {
    if (customElements.get(TAG) === undefined) {
      customElements.define(TAG, class extends LitElement {});
    }
    const host = document.createElement(TAG) as LitElement;
    const buttons = [document.createElement('button'), document.createElement('button')];
    host.append(...buttons);
    document.body.append(host);
    await host.updateComplete;
    const stops = useTabStops<HTMLButtonElement>(host);
    stops.apply(buttons, buttons[0]);
    expect(buttons[1]?.getAttribute('tabindex')).toBe('-1');
    host.remove();
    expect(buttons.map((button) => button.hasAttribute('tabindex'))).toEqual([false, false]);
  });
});
