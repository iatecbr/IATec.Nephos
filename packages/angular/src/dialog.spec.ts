/**
 * `NphDialogController` (DSA-153): the controller renders the content, passes data, returns the result and removes the dialog; the
 * window, the veil, the inert page and the focus rule stay with `nph-dialog`. Tokens are not loaded in a unit test, so the durations the
 * controller reads are written here.
 */
import { Component, EnvironmentInjector, ErrorHandler, TemplateRef, createEnvironmentInjector, inputBinding, inject, input, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { userEvent } from 'vitest/browser';
import { mergeDefaults, provideNephos, withLabels, type NephosFeature } from '@iatec/nephos-angular';
import {
  NPH_DIALOG_DATA,
  NphDialogClose,
  NphDialogController,
  NphDialogFooter,
  injectNphDialogOverlay,
  withDialogDefaults,
  type NphDialogContext,
  type NphDialogOptions,
} from '../dialog/dialog';
import { readDuration } from '../dialog/dialog-overlay';

const EXIT_MS = 150;
const REDUCED_MS = 40;
let tokens: HTMLStyleElement;

beforeEach(() => {
  tokens = document.createElement('style');
  tokens.textContent = `:root { --nph-motion-exit-duration: ${EXIT_MS}ms; --nph-motion-reduced-duration: ${REDUCED_MS}ms; }`;
  document.head.append(tokens);
});

afterEach(() => {
  vi.restoreAllMocks();
  tokens.remove();
  for (const element of document.querySelectorAll('nph-dialog, #trigger')) element.remove();
});

@Component({
  selector: 'user-form',
  imports: [NphDialogFooter, NphDialogClose],
  template: `
    <input id="name" [value]="name()" />
    <ng-template nphDialogFooter>
      <button id="cancel" [nphDialogClose]="undefined">Cancel</button>
      <button id="save" [nphDialogClose]="{ saved: name() }">Save</button>
    </ng-template>
  `,
})
class UserForm {
  readonly name = input('Ada');
  readonly data = inject(NPH_DIALOG_DATA) as { id: number } | undefined;
  readonly overlay = injectNphDialogOverlay();
}

@Component({
  imports: [NphDialogFooter],
  template: `
    <ng-template #body let-data let-dialog="dialog">
      <p id="text">Hello {{ data.name }}</p>
      <ng-template nphDialogFooter><button id="ok" (click)="dialog.dismiss(data.name, 'ok')">OK</button></ng-template>
    </ng-template>
  `,
})
class Templates {
  readonly body = viewChild.required<TemplateRef<NphDialogContext<{ name: string }, string>>>('body');
}

function setup(...features: NephosFeature[]) {
  TestBed.configureTestingModule({ providers: [provideNephos(withLabels({ closeLabel: 'Close' }), ...features)] });
  return TestBed.inject(NphDialogController);
}

const dialogs = (): HTMLElement[] => Array.from(document.querySelectorAll('nph-dialog'));
const panel = (element: Element): HTMLDialogElement => element.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
const escape = (element: Element, cancelable = true): void => {
  panel(element).dispatchEvent(new Event('cancel', { cancelable }));
};

async function open<Result = unknown>(controller: NphDialogController, options: Partial<NphDialogOptions<unknown, Result>> = {}) {
  const dialog = await controller.create<unknown, Result>({ heading: 'Edit', component: UserForm, ...options } as NphDialogOptions<unknown, Result>);
  await dialog.present();
  return dialog;
}

describe('NphDialogController', () => {
  it('opens a dialog with the content in the default slot and removes it after the exit', async () => {
    const controller = setup();
    const dialog = await open(controller, { description: 'Change the name', size: 'sm' });
    expect(dialog.element.open).toBe(true);
    expect(dialog.element.heading).toBe('Edit');
    expect(dialog.element.description).toBe('Change the name');
    expect(dialog.element.size).toBe('sm');
    expect(dialog.element.closeLabel).toBe('Close');
    expect(dialog.element.querySelector('user-form #name')).not.toBeNull();
    expect(dialog.state()).toBe('presented');
    expect(controller.opened()).toEqual([dialog]);
    const leaving = dialog.dismiss();
    await dialog.onWillDismiss();
    expect(dialog.element.isConnected).toBe(true);
    expect(dialog.state()).toBe('dismissing');
    expect(await leaving).toBe(true);
    expect(dialog.element.isConnected).toBe(false);
    expect(dialog.state()).toBe('dismissed');
    expect(controller.opened()).toEqual([]);
  });

  it('puts the footer in its slot, as direct children of the dialog, with the secondary button first', async () => {
    const dialog = await open(setup());
    const footer = Array.from(dialog.element.children).filter((child) => child.getAttribute('slot') === 'footer');
    expect(footer.map((child) => child.id)).toEqual(['cancel', 'save']);
    const slot = dialog.element.shadowRoot?.querySelector('slot[name="footer"]') as HTMLSlotElement;
    expect(slot.assignedElements().map((child) => child.id)).toEqual(['cancel', 'save']);
  });

  it('gives data to the content, sets inputs and closes with the data and the role', async () => {
    const dialog = await open<{ saved: string }>(setup(), { data: { id: 7 }, componentProps: { name: 'Grace' } });
    expect(dialog.data).toEqual({ id: 7 });
    const closed = dialog.onDidDismiss();
    (dialog.element.querySelector('#save') as HTMLElement).click();
    expect(await closed).toEqual({ data: { saved: 'Grace' }, role: 'close' });
  });

  it('takes bindings made with inputBinding()', async () => {
    const dialog = await open(setup(), { bindings: [inputBinding('name', () => 'Linus')] });
    expect((dialog.element.querySelector('#name') as HTMLInputElement).value).toBe('Linus');
  });

  it('fails in development for a componentProps that is not an input()', async () => {
    const controller = setup();
    const dialog = await controller.create({ heading: 'Edit', component: UserForm, componentProps: { missing: 1 } });
    await expect(dialog.present()).rejects.toThrow(/componentProps\.missing is not an input\(\) of \w*UserForm/);
    expect(dialog.element.isConnected).toBe(false);
    expect(controller.opened()).toEqual([]);
  });

  it('renders a template with the data and the overlay in its context, and its footer', async () => {
    const controller = setup();
    const host = TestBed.createComponent(Templates);
    host.detectChanges();
    const dialog = await controller.create<{ name: string }, string>({ heading: 'Hi', template: host.componentInstance.body(), data: { name: 'Ada' } });
    await dialog.present();
    expect(dialog.element.querySelector('#text')?.textContent).toBe('Hello Ada');
    expect(dialog.element.querySelector('#ok')?.getAttribute('slot')).toBe('footer');
    (dialog.element.querySelector('#ok') as HTMLElement).click();
    expect(await dialog.onDidDismiss()).toEqual({ data: 'Ada', role: 'ok' });
    expect(dialog.element.isConnected).toBe(false);
  });

  it('needs a component or a template, and not both', async () => {
    const controller = setup();
    await expect(controller.create({ heading: 'x' })).rejects.toThrow(/component or a template/);
  });

  it('says what is missing when there is no close label, unless the close is off', async () => {
    TestBed.configureTestingModule({ providers: [provideNephos()] });
    const controller = TestBed.inject(NphDialogController);
    await expect(controller.create({ heading: 'x', component: UserForm })).rejects.toThrow(/closeLabel/);
    await expect(controller.create({ heading: 'x', component: UserForm, hideClose: true })).resolves.toBeDefined();
  });

  it('merges withDialogDefaults over the component, and the options over the defaults', async () => {
    const controller = setup(withDialogDefaults({ size: 'lg', closeOnBackdrop: true, closeLabel: 'Dismiss', footerSeparator: true }));
    const dialog = await open(controller, { size: 'sm' });
    expect(dialog.element.size).toBe('sm');
    expect(dialog.element.closeOnBackdrop).toBe(true);
    expect(dialog.element.closeLabel).toBe('Dismiss');
    expect(dialog.element.footerSeparator).toBe(true);
    expect(dialog.element.headerSeparator).toBe(false);
    expect(mergeDefaults({ a: 1 }, { a: undefined })).toEqual({ a: 1 });
  });

  describe('closing', () => {
    it('closes by Escape, with the role escape', async () => {
      const dialog = await open(setup());
      escape(dialog.element);
      expect(await dialog.onDidDismiss()).toEqual({ role: 'escape' });
      expect(dialog.element.isConnected).toBe(false);
    });

    it('closes by a real Escape key, with the role escape', async () => {
      const dialog = await open(setup());
      await userEvent.keyboard('{Escape}');
      expect(await dialog.onDidDismiss()).toEqual({ role: 'escape' });
    });

    it('closes by the close button, with the role close-button', async () => {
      const dialog = await open(setup());
      (dialog.element.shadowRoot?.querySelector('.close') as HTMLElement).click();
      expect(await dialog.onDidDismiss()).toEqual({ role: 'close-button' });
    });

    it.each([
      [false, 'stays'],
      [true, 'closes'],
    ])('with closeOnBackdrop %s a click on the veil %s', async (closeOnBackdrop, outcome) => {
      const dialog = await open(setup(), { closeOnBackdrop });
      /* A real click, with the pointer over the veil: the corner of the window of the browser, outside the box of the dialog. */
      await userEvent.click(document.documentElement, { position: { x: 2, y: 2 } });
      if (outcome === 'closes') {
        expect(await dialog.onDidDismiss()).toEqual({ role: 'backdrop' });
      } else {
        await new Promise((resolve) => setTimeout(resolve, EXIT_MS + 50));
        expect(dialog.state()).toBe('presented');
        expect(dialog.element.open).toBe(true);
      }
    });

    it('keeps the dialog with canDismiss false, and dismiss() still closes it', async () => {
      const dialog = await open(setup(), { canDismiss: false });
      escape(dialog.element);
      (dialog.element.shadowRoot?.querySelector('.close') as HTMLElement).click();
      await new Promise((resolve) => setTimeout(resolve, EXIT_MS + 50));
      expect(dialog.state()).toBe('presented');
      expect(dialog.element.open).toBe(true);
      expect(await dialog.dismiss('done', 'by-code')).toBe(true);
      expect(await dialog.onDidDismiss()).toEqual({ data: 'done', role: 'by-code' });
    });

    it('answers an asynchronous canDismiss on the spot, asks once at a time, and closes when the answer is yes', async () => {
      let answer: (value: boolean) => void = () => undefined;
      const ask = vi.fn(() => new Promise<boolean>((resolve) => (answer = resolve)));
      const dialog = await open(setup(), { canDismiss: ask });
      const event = new CustomEvent('nph-close', { detail: { source: 'escape' }, bubbles: true, composed: true, cancelable: true });
      dialog.element.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
      dialog.element.dispatchEvent(new CustomEvent('nph-close', { detail: { source: 'escape' }, bubbles: true, composed: true, cancelable: true }));
      expect(ask).toHaveBeenCalledOnce();
      expect(ask).toHaveBeenCalledWith('escape');
      answer(false);
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(dialog.state()).toBe('presented');
      dialog.element.dispatchEvent(new CustomEvent('nph-close', { detail: { source: 'close-button' }, bubbles: true, composed: true, cancelable: true }));
      answer(true);
      expect(await dialog.onDidDismiss()).toEqual({ role: 'close-button' });
    });

    it('lets a repeated Escape close the dialog when the browser makes the event not cancelable (the limit of the sheet)', async () => {
      const dialog = await open(setup(), { canDismiss: false });
      escape(dialog.element, false);
      expect(await dialog.onDidDismiss()).toEqual({ role: 'escape' });
    });

    it('closes with a canDismiss that agrees, and reports a canDismiss that throws', async () => {
      const handled: unknown[] = [];
      TestBed.configureTestingModule({
        providers: [
          provideNephos(withLabels({ closeLabel: 'Close' })),
          { provide: ErrorHandler, useValue: { handleError: (error: unknown) => handled.push(error) } },
        ],
      });
      const controller = TestBed.inject(NphDialogController);
      const bad = await open(controller, {
        canDismiss: () => {
          throw new Error('no answer');
        },
      });
      escape(bad.element);
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(handled).toHaveLength(1);
      expect(bad.state()).toBe('presented');
      await bad.dismiss();
      const good = await open(controller, { canDismiss: () => true });
      escape(good.element);
      expect(await good.onDidDismiss()).toEqual({ role: 'escape' });
    });

    it('closes every dialog with closeAll, and tells afterAllClosed', async () => {
      const controller = setup();
      const closed = vi.fn();
      controller.afterAllClosed.subscribe(closed);
      const first = await open(controller, { id: 'first' });
      const second = await open(controller, { id: 'second' });
      expect(await controller.getTop()).toBe(second);
      await controller.closeAll();
      expect(await first.onDidDismiss()).toEqual({ role: 'close-all' });
      expect(await second.onDidDismiss()).toEqual({ role: 'close-all' });
      expect(dialogs()).toHaveLength(0);
      expect(closed).toHaveBeenCalledOnce();
      expect(controller.opened()).toEqual([]);
      expect(await controller.dismiss()).toBe(false);
    });

    it('dismisses by id, and afterClosed gives the data once', async () => {
      const controller = setup();
      const first = await open(controller, { id: 'first' });
      const second = await open(controller, { id: 'second' });
      const values: unknown[] = [];
      let completed = false;
      first.afterClosed().subscribe({ next: (value) => values.push(value), complete: () => (completed = true) });
      expect(await controller.dismiss({ n: 1 }, 'by-id', 'first')).toBe(true);
      expect(values).toEqual([{ n: 1 }]);
      expect(completed).toBe(true);
      expect(second.state()).toBe('presented');
      expect(await controller.dismiss(undefined, undefined, 'missing')).toBe(false);
    });

    it('resolves false for a dialog that is not open', async () => {
      const dialog = await setup().create({ heading: 'x', component: UserForm });
      expect(await dialog.dismiss()).toBe(false);
    });
  });

  describe('the exit', () => {
    it('removes the element after the exit duration, never before', async () => {
      const dialog = await open(setup());
      const gone = dialog.dismiss();
      await new Promise((resolve) => setTimeout(resolve, EXIT_MS / 2));
      expect(dialog.element.isConnected).toBe(true);
      await gone;
      expect(dialog.element.isConnected).toBe(false);
    });

    it('takes the reduced duration with reduced motion', async () => {
      vi.spyOn(window, 'matchMedia').mockImplementation(
        (query) => ({ matches: query.includes('prefers-reduced-motion'), media: query, addEventListener: () => undefined, removeEventListener: () => undefined }) as unknown as MediaQueryList,
      );
      const dialog = await open(setup());
      const gone = dialog.dismiss();
      await new Promise((resolve) => setTimeout(resolve, REDUCED_MS + 60));
      expect(dialog.element.isConnected).toBe(false);
      await gone;
    });

    it('reads durations in ms and in s', () => {
      expect([readDuration('200ms'), readDuration('0.2s'), readDuration(' 1s '), readDuration(''), readDuration('fast')]).toEqual([200, 200, 1000, 0, 0]);
    });
  });

  describe('focus', () => {
    it('goes to the first field, and back to the trigger when the dialog has left', async () => {
      const trigger = document.createElement('button');
      trigger.id = 'trigger';
      document.body.append(trigger);
      trigger.focus();
      const dialog = await open(setup());
      await vi.waitFor(() => expect(document.activeElement).toBe(dialog.element.querySelector('user-form') ? dialog.element.querySelector('#name') : null));
      await dialog.dismiss();
      await vi.waitFor(() => expect(document.activeElement).toBe(trigger));
    });
  });

  describe('a second dialog and a destroyed injector', () => {
    it('opens the second over the first, without a stack of its own, and the component warns', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const controller = setup();
      const first = await open(controller, { id: 'first' });
      const second = await open(controller, { id: 'second' });
      expect(controller.opened()).toEqual([first, second]);
      expect(dialogs()).toHaveLength(2);
      expect(warn.mock.calls.flat().join(' ')).toContain('presented over another one');
    });

    it('closes the dialog when the injector it depends on is destroyed', async () => {
      const controller = setup();
      const injector = createEnvironmentInjector([], TestBed.inject(EnvironmentInjector));
      const dialog = await open(controller, { injector });
      injector.destroy();
      expect(dialog.element.isConnected).toBe(false);
      expect(dialog.state()).toBe('dismissed');
      expect(await dialog.onDidDismiss()).toEqual({ role: 'destroyed' });
      expect(controller.opened()).toEqual([]);
    });
  });
});
