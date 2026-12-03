import { act, createElement, useEffect, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  NphDialogFooter,
  NphProvider,
  useNphDialog,
  useNphDialogOverlay,
  useNphDialogState,
  useNphLabels,
  useNphToast,
  type NphDialogController,
  type NphProviderProps,
  type NphToastController,
} from './index';
import { NphButton } from './elements/nph-button/nph-button';
import { NphSidebar } from './elements/nph-sidebar/nph-sidebar';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let host: HTMLElement | undefined;

async function render(node: ReactNode): Promise<void> {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root?.render(node));
}

/** Captures what the hooks give, from inside the provider. */
function Probe({ on }: { readonly on: (value: { toast: NphToastController; dialogs: NphDialogController; labels: object }) => void }) {
  const toast = useNphToast();
  const dialogs = useNphDialog();
  const labels = useNphLabels();
  useEffect(() => {
    on({ toast, dialogs, labels });
  }, [on, toast, dialogs, labels]);
  return null;
}

async function mount(props: NphProviderProps = {}) {
  let services!: { toast: NphToastController; dialogs: NphDialogController; labels: object };
  await render(
    createElement(NphProvider, { labels: { closeLabel: 'Close', toastRegionLabel: 'Notifications' }, ...props }, createElement(Probe, { on: (value) => (services = value) })),
  );
  return services;
}

/**
 * Listens after the provider and stops the default of every click, so a test never navigates the page of the runner. It records
 * whether the click was already prevented when it got there, which is what the provider decided.
 */
function guardNavigation(): { prevented: boolean[]; stop(): void } {
  const prevented: boolean[] = [];
  const listener = (event: MouseEvent) => {
    prevented.push(event.defaultPrevented);
    event.preventDefault();
  };
  document.addEventListener('click', listener);
  return { prevented, stop: () => document.removeEventListener('click', listener) };
}

const tick = (ms = 0) => act(async () => void (await new Promise((resolve) => setTimeout(resolve, ms))));

afterEach(async () => {
  await act(async () => root?.unmount());
  host?.remove();
  document.querySelectorAll('nph-dialog, nph-toast-region, nph-notification').forEach((element) => element.remove());
  root = undefined;
  host = undefined;
  vi.restoreAllMocks();
});

describe('the hooks outside the provider', () => {
  it('throw an error that names the hook and what is missing', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const Bad = () => {
      useNphToast();
      return null;
    };
    await expect(render(createElement(Bad))).rejects.toThrow(/useNphToast\(\) was called outside <NphProvider>/);
  });
});

describe('the labels', () => {
  it('reach the hooks and keep the same controllers across renders', async () => {
    const seen: object[] = [];
    const App = ({ closeLabel }: { closeLabel: string }) =>
      createElement(NphProvider, { labels: { closeLabel } }, createElement(Probe, { on: (value) => seen.push(value) }));
    await render(createElement(App, { closeLabel: 'Close' }));
    await act(async () => root?.render(createElement(App, { closeLabel: 'Dismiss' })));
    const [first, second] = seen as Array<{ toast: object; dialogs: object; labels: { closeLabel: string } }>;
    expect(first?.labels.closeLabel).toBe('Close');
    expect(second?.labels.closeLabel).toBe('Dismiss');
    expect(second?.toast).toBe(first?.toast);
    expect(second?.dialogs).toBe(first?.dialogs);
  });
});

describe('the toasts', () => {
  it('mount one region, present a toast in it and dismiss it', async () => {
    const { toast } = await mount({ toasts: true });
    await vi.waitFor(() => expect(document.querySelector('nph-toast-region')).not.toBeNull());
    const overlay = await toast.create({ description: 'Saved', severity: 'success' });
    await overlay.present();
    const region = document.querySelector('nph-toast-region');
    expect(region?.contains(overlay.element)).toBe(true);
    expect((overlay.element as unknown as { description: string }).description).toBe('Saved');
    const dismissed = overlay.onDidDismiss();
    await overlay.dismiss(undefined, 'done');
    expect(await dismissed).toEqual({ role: 'done' });
    expect(document.querySelectorAll('nph-toast-region')).toHaveLength(1);
    expect(region?.contains(overlay.element)).toBe(false);
  });

  it('never write undefined over an option left out, and take the default duration', async () => {
    const { toast } = await mount({ toasts: { duration: 8000 } });
    const overlay = await toast.create({ description: 'Hello' });
    expect((overlay.element as unknown as { duration: number }).duration).toBe(8000);
  });
});

describe('the dialogs', () => {
  function Content() {
    const overlay = useNphDialogOverlay<{ name: string }, string>();
    const state = useNphDialogState();
    return createElement(
      'div',
      null,
      createElement('p', { id: 'content' }, `${overlay.data?.name} ${state}`),
      createElement(
        NphDialogFooter,
        null,
        createElement(NphButton, { text: 'Save', id: 'save', onClick: () => void overlay.dismiss('saved', 'save') }),
      ),
    );
  }

  it('render the content and the footer inside nph-dialog, open, and resolve the result', async () => {
    const { dialogs } = await mount();
    const dialog = await dialogs.create<{ name: string }, string>({
      heading: 'Edit',
      data: { name: 'Ana' },
      render: () => createElement(Content),
    });
    const present = act(async () => dialog.present());
    await present;
    expect(dialog.state).toBe('presented');
    expect(dialog.element.isConnected).toBe(true);
    expect(dialog.element.open).toBe(true);
    expect(dialog.element.heading).toBe('Edit');
    expect(dialog.element.closeLabel).toBe('Close');
    expect(dialog.element.querySelector('#content')?.textContent).toBe('Ana presented');
    const footer = dialog.element.querySelector(':scope > [slot="footer"]');
    expect(footer?.querySelector('#save')).not.toBeNull();
    const result = dialog.onDidDismiss();
    await act(async () => void dialog.element.querySelector('#save')?.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(await result).toEqual({ data: 'saved', role: 'save' });
    expect(dialog.element.isConnected).toBe(false);
    expect(dialogs.opened).toHaveLength(0);
  });

  it('close on the nph-close of the component and respect canDismiss', async () => {
    const { dialogs } = await mount();
    const dialog = await dialogs.create({ heading: 'Keep', canDismiss: () => false, render: () => createElement('p', null, 'x') });
    await act(async () => dialog.present());
    dialog.element.dispatchEvent(
      new CustomEvent('nph-close', { detail: { source: 'escape' }, cancelable: true, bubbles: true, composed: true }),
    );
    await tick(50);
    expect(dialog.state).toBe('presented');
    await act(async () => void dialog.dismiss(undefined, 'forced'));
    expect(dialog.state).toBe('dismissed');
  });

  it('are closed when the provider unmounts', async () => {
    const { dialogs } = await mount();
    const dialog = await dialogs.create({ heading: 'Gone', render: () => createElement('p', null, 'x') });
    await act(async () => dialog.present());
    const result = dialog.onDidDismiss();
    await act(async () => root?.unmount());
    expect((await result).role).toBe('destroyed');
    expect(dialog.element.isConnected).toBe(false);
    root = undefined;
  });
});

describe('the router links', () => {
  function linkInside(tag: string, href: string) {
    const element = document.createElement(tag);
    const link = document.createElement('a');
    link.href = href;
    link.textContent = 'Link';
    element.append(link);
    document.body.append(element);
    const click = (init: MouseEventInit = {}) => link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, button: 0, ...init }));
    return { element, click };
  }

  it('send the click on a link drawn from data to navigate, and keep the others', async () => {
    const navigate = vi.fn();
    await mount({ navigate });
    const guard = guardNavigation();
    const { element, click } = linkInside('nph-sidebar', '/orders?page=2');
    click();
    await tick();
    expect(navigate).toHaveBeenCalledWith('/orders?page=2');
    navigate.mockClear();
    click({ ctrlKey: true });
    await tick();
    expect(navigate).not.toHaveBeenCalled();
    expect(guard.prevented).toEqual([true, false]);
    guard.stop();
    element.remove();
  });

  it('listen to an element that asks for it with data-nph-router-links, and to no other', async () => {
    const navigate = vi.fn();
    await mount({ navigate });
    const guard = guardNavigation();
    const plain = linkInside('div', '/a');
    plain.click();
    const marked = linkInside('div', '/b');
    marked.element.setAttribute('data-nph-router-links', '');
    marked.click();
    await tick();
    expect(navigate.mock.calls).toEqual([['/b']]);
    guard.stop();
    plain.element.remove();
    marked.element.remove();
  });

  it('leave the click to the browser without navigate', async () => {
    await mount();
    const guard = guardNavigation();
    const { element, click } = linkInside('nph-sidebar', '/orders');
    click();
    expect(guard.prevented).toEqual([false]);
    guard.stop();
    element.remove();
  });
});

describe('the events of the wrappers', () => {
  it('run the handler only for the event of the element itself', async () => {
    const seen: string[] = [];
    await render(createElement(NphSidebar, { onNphItemSelect: (event: Event) => seen.push((event.target as Element).localName) }));
    const outer = document.querySelector('nph-sidebar') as HTMLElement;
    const inner = document.createElement('div');
    outer.append(inner);
    inner.dispatchEvent(new CustomEvent('nph-item-select', { bubbles: true, detail: {} }));
    outer.dispatchEvent(new CustomEvent('nph-item-select', { bubbles: true, detail: {} }));
    expect(seen).toEqual(['nph-sidebar']);
  });

  it('use the handler of the last render without binding the listener again', async () => {
    const calls: string[] = [];
    const add = vi.spyOn(HTMLElement.prototype, 'addEventListener');
    const App = ({ label }: { label: string }) =>
      createElement(NphSidebar, { onNphItemSelect: () => calls.push(label) });
    await render(createElement(App, { label: 'a' }));
    const bound = add.mock.calls.filter(([name]) => name === 'nph-item-select').length;
    await act(async () => root?.render(createElement(App, { label: 'b' })));
    expect(add.mock.calls.filter(([name]) => name === 'nph-item-select').length).toBe(bound);
    document.querySelector('nph-sidebar')?.dispatchEvent(new CustomEvent('nph-item-select', { detail: {} }));
    expect(calls).toEqual(['b']);
  });
});
