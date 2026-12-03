import { createElement, act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { NphButton } from './elements/nph-button/nph-button';
import { NphInput } from './elements/nph-input/nph-input';
import { NphTabs } from './elements/nph-tabs/nph-tabs';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let host: HTMLElement | undefined;

async function render(node: ReturnType<typeof createElement>): Promise<HTMLElement> {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root?.render(node));
  return host;
}

afterEach(async () => {
  await act(async () => root?.unmount());
  host?.remove();
  root = undefined;
  host = undefined;
});

describe('the React wrappers (P147)', () => {
  it('register the element and set a prop as a property of the element', async () => {
    const container = await render(createElement(NphButton, { text: 'Save', severity: 'primary' }));
    const element = container.querySelector('nph-button');
    expect(element).not.toBeNull();
    expect(customElements.get('nph-button')).toBeDefined();
    expect((element as unknown as { text: string }).text).toBe('Save');
    expect((element as unknown as { severity: string }).severity).toBe('primary');
  });

  it('give the ref the element, with the class of the component', async () => {
    let element: HTMLElement | null = null;
    await render(
      createElement(NphButton, {
        text: 'Ref',
        ref: (node: HTMLElement | null) => {
          element = node;
        },
      }),
    );
    expect(element).toBeInstanceOf(customElements.get('nph-button'));
  });

  it('turn an nph- event into an on<Event> prop that receives the CustomEvent', async () => {
    const received: Array<CustomEvent<unknown>> = [];
    const container = await render(
      createElement(NphTabs, { onNphTabChange: (event: CustomEvent<unknown>) => received.push(event) }),
    );
    const element = container.querySelector('nph-tabs');
    expect(element).not.toBeNull();
    element?.dispatchEvent(new CustomEvent('nph-tab-change', { detail: { value: 'b' }, bubbles: true }));
    expect(received).toHaveLength(1);
    expect(received[0]?.detail).toEqual({ value: 'b' });
  });

  it('keep a native event as the onClick of React', async () => {
    let clicks = 0;
    const container = await render(createElement(NphButton, { text: 'Go', onClick: () => (clicks += 1) }));
    container.querySelector('nph-button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(clicks).toBe(1);
  });

  /* React 19 binds onInput and onChange only on its native controls, never on a custom element: the wrapper has to. */
  it('bind onInput and onChange of a form control, with the value on the target', async () => {
    const seen: string[] = [];
    const container = await render(
      createElement(NphInput, {
        label: 'Name',
        value: 'Ada',
        onInput: (event: Event) => seen.push(`input:${(event.target as unknown as { value: string }).value}`),
        onChange: (event: Event) => seen.push(`change:${(event.target as unknown as { value: string }).value}`),
      }),
    );
    const element = container.querySelector('nph-input') as unknown as HTMLElement & { value: string };
    expect(element.value).toBe('Ada');
    element.value = 'Grace';
    element.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    expect(seen).toEqual(['input:Grace', 'change:Grace']);
  });
});
