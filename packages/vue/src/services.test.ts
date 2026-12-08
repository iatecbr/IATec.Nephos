import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp, defineComponent, h, nextTick, ref, type App } from 'vue';
import {
  createNephos,
  NphDialogFooter,
  NphOverlayHost,
  useNphDialog,
  useNphDialogOverlay,
  useNphDialogState,
  useNphLabels,
  useNphToast,
  type NphDialogController,
  type NphOptions,
  type NphToastController,
} from './index';
import { NphButton } from './elements/nph-button/nph-button';
import { NphSidebar } from './elements/nph-sidebar/nph-sidebar';

interface Services {
  toast: NphToastController;
  dialogs: NphDialogController;
  labels: ReturnType<typeof useNphLabels>;
}

let app: App | undefined;
let host: HTMLElement | undefined;

/** Mounts an application with the plugin, and gives back what the composables give inside it. */
async function mount(options: NphOptions = {}, { withHost = true }: { withHost?: boolean } = {}): Promise<Services> {
  let services!: Services;
  const Root = defineComponent({
    setup() {
      services = { toast: useNphToast(), dialogs: useNphDialog(), labels: useNphLabels() };
      return () => [h('main'), withHost ? h(NphOverlayHost) : null];
    },
  });
  host = document.createElement('div');
  document.body.append(host);
  app = createApp(Root).use(createNephos({ labels: { closeLabel: 'Close', toastRegionLabel: 'Notifications' }, ...options }));
  app.mount(host);
  await nextTick();
  return services;
}

/**
 * Listens after the plugin and stops the default of every click, so a test never navigates the page of the runner. It records
 * whether the click was already prevented when it got there, which is what the plugin decided.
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

const tick = (ms = 0) => new Promise<void>((resolve) => setTimeout(resolve, ms));

afterEach(() => {
  app?.unmount();
  host?.remove();
  document.querySelectorAll('nph-dialog, nph-toast-region, nph-notification').forEach((element) => element.remove());
  app = undefined;
  host = undefined;
  vi.restoreAllMocks();
});

describe('the composables outside the plugin', () => {
  it('throw an error that names the composable and what is missing', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const Bad = defineComponent({
      setup() {
        useNphToast();
        return () => null;
      },
    });
    const bad = createApp(Bad);
    bad.config.errorHandler = (error) => {
      throw error;
    };
    expect(() => bad.mount(document.createElement('div'))).toThrow(/useNphToast\(\) was called outside an application that uses createNephos/);
  });

  it('make <NphOverlayHost> fail in an application without the plugin', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const bad = createApp({ render: () => h(NphOverlayHost) });
    bad.config.errorHandler = (error) => {
      throw error;
    };
    expect(() => bad.mount(document.createElement('div'))).toThrow(/<NphOverlayHost> was used in an application without createNephos/);
  });
});

describe('the labels', () => {
  it('follow a getter, in the composable and in the services', async () => {
    const closeLabel = ref('Close');
    const { dialogs, labels } = await mount({ labels: () => ({ closeLabel: closeLabel.value }) });
    expect(labels.value.closeLabel).toBe('Close');
    closeLabel.value = 'Dismiss';
    await nextTick();
    expect(labels.value.closeLabel).toBe('Dismiss');
    const dialog = await dialogs.create({ heading: 'Labels', render: () => h('p', 'x') });
    expect(dialog.element.closeLabel).toBe('Dismiss');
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

  it('are usable from the plugin object, outside a component', async () => {
    const nephos = createNephos({ labels: { closeLabel: 'Close', toastRegionLabel: 'Notifications' }, toasts: true });
    host = document.createElement('div');
    document.body.append(host);
    app = createApp({ render: () => h('main') }).use(nephos);
    app.mount(host);
    const overlay = await nephos.toasts.create({ description: 'Outside' });
    await overlay.present();
    expect(document.querySelector('nph-toast-region')?.contains(overlay.element)).toBe(true);
  });
});

describe('the dialogs', () => {
  const Content = defineComponent({
    name: 'Content',
    props: { greeting: { type: String, default: 'Hi' } },
    setup(props) {
      const overlay = useNphDialogOverlay<{ name: string }, string>();
      const state = useNphDialogState();
      return () => [
        h('p', { id: 'content' }, `${props.greeting} ${overlay.data?.name} ${state.value}`),
        h(NphDialogFooter, null, () => h(NphButton, { id: 'save', onClick: () => void overlay.dismiss('saved', 'save') }, () => 'Save')),
      ];
    },
  });

  it('render the component and the footer inside nph-dialog, open, and resolve the result', async () => {
    const { dialogs } = await mount();
    const dialog = await dialogs.create<{ name: string }, string>({ heading: 'Edit', data: { name: 'Ana' }, component: Content, props: { greeting: 'Hello' } });
    await dialog.present();
    expect(dialog.state).toBe('presented');
    expect(dialog.element.isConnected).toBe(true);
    expect(dialog.element.open).toBe(true);
    expect(dialog.element.heading).toBe('Edit');
    expect(dialog.element.closeLabel).toBe('Close');
    expect(dialog.element.querySelector('#content')?.textContent).toBe('Hello Ana presented');
    const footer = dialog.element.querySelector(':scope > [slot="footer"]');
    expect(footer?.querySelector('#save')).not.toBeNull();
    const result = dialog.onDidDismiss();
    dialog.element.querySelector('#save')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(await result).toEqual({ data: 'saved', role: 'save' });
    expect(dialog.element.isConnected).toBe(false);
    expect(dialogs.opened).toHaveLength(0);
  });

  it('render a function as the content, and keep what the application provides', async () => {
    const seen: unknown[] = [];
    const Child = defineComponent({
      setup() {
        seen.push(useNphLabels().value.closeLabel);
        return () => h('p', { id: 'fn' }, 'fn');
      },
    });
    const { dialogs } = await mount();
    const dialog = await dialogs.create({ heading: 'Fn', render: () => h(Child) });
    await dialog.present();
    expect(dialog.element.querySelector('#fn')).not.toBeNull();
    expect(seen).toEqual(['Close']);
  });

  it('ask for the content when the options bring none', async () => {
    const { dialogs } = await mount();
    await expect(dialogs.create({ heading: 'Empty' })).rejects.toThrow(/give `component` or `render`/);
  });

  it('refuse to open without <NphOverlayHost />, with an error that says what to do', async () => {
    const { dialogs } = await mount({}, { withHost: false });
    const dialog = await dialogs.create({ heading: 'Lost', render: () => h('p', 'x') });
    await expect(dialog.present()).rejects.toThrow(/needs <NphOverlayHost \/>/);
    expect(dialog.element.isConnected).toBe(false);
  });

  it('close on the nph-close of the component and respect canDismiss', async () => {
    const { dialogs } = await mount();
    const dialog = await dialogs.create({ heading: 'Keep', canDismiss: () => false, render: () => h('p', 'x') });
    await dialog.present();
    dialog.element.dispatchEvent(new CustomEvent('nph-close', { detail: { source: 'escape' }, cancelable: true, bubbles: true, composed: true }));
    await tick(50);
    expect(dialog.state).toBe('presented');
    await dialog.dismiss(undefined, 'forced');
    expect(dialog.state).toBe('dismissed');
  });

  it('are closed when the application unmounts', async () => {
    const { dialogs } = await mount();
    const dialog = await dialogs.create({ heading: 'Gone', render: () => h('p', 'x') });
    await dialog.present();
    const result = dialog.onDidDismiss();
    app?.unmount();
    expect((await result).role).toBe('destroyed');
    expect(dialog.element.isConnected).toBe(false);
    app = undefined;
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

  it('strip the base path, and leave the click to the browser outside it', async () => {
    const navigate = vi.fn();
    await mount({ navigate, basePath: '/app' });
    const guard = guardNavigation();
    const inside = linkInside('nph-sidebar', '/app/orders');
    inside.click();
    const outside = linkInside('nph-sidebar', '/other');
    outside.click();
    await tick();
    expect(navigate.mock.calls).toEqual([['/orders']]);
    guard.stop();
    inside.element.remove();
    outside.element.remove();
  });

  it('leave the click to the browser without navigate, and after the application unmounts', async () => {
    await mount();
    const guard = guardNavigation();
    const { element, click } = linkInside('nph-sidebar', '/orders');
    click();
    expect(guard.prevented).toEqual([false]);
    guard.stop();
    element.remove();
  });

  it('stop listening when the application unmounts', async () => {
    const navigate = vi.fn();
    await mount({ navigate });
    app?.unmount();
    app = undefined;
    const guard = guardNavigation();
    const { element, click } = linkInside('nph-sidebar', '/orders');
    click();
    await tick();
    expect(navigate).not.toHaveBeenCalled();
    guard.stop();
    element.remove();
  });
});

describe('the events of the wrappers', () => {
  it('run the listener only for the event of the element itself', async () => {
    const seen: string[] = [];
    host = document.createElement('div');
    document.body.append(host);
    app = createApp({ render: () => h(NphSidebar, { onNphItemSelect: (event: Event) => seen.push((event.target as Element).localName) }) });
    app.mount(host);
    await nextTick();
    const outer = document.querySelector('nph-sidebar') as HTMLElement;
    const inner = document.createElement('div');
    outer.append(inner);
    inner.dispatchEvent(new CustomEvent('nph-item-select', { bubbles: true, detail: {} }));
    outer.dispatchEvent(new CustomEvent('nph-item-select', { bubbles: true, detail: {} }));
    expect(seen).toEqual(['nph-sidebar']);
  });

  it('use the listener of the last render without binding the event again', async () => {
    const calls: string[] = [];
    const label = ref('a');
    const add = vi.spyOn(HTMLElement.prototype, 'addEventListener');
    host = document.createElement('div');
    document.body.append(host);
    app = createApp({ render: () => h(NphSidebar, { onNphItemSelect: () => calls.push(label.value) }) });
    app.mount(host);
    await nextTick();
    const bound = add.mock.calls.filter(([name]) => name === 'nph-item-select').length;
    label.value = 'b';
    await nextTick();
    expect(add.mock.calls.filter(([name]) => name === 'nph-item-select').length).toBe(bound);
    document.querySelector('nph-sidebar')?.dispatchEvent(new CustomEvent('nph-item-select', { detail: {} }));
    expect(calls).toEqual(['b']);
  });
});
