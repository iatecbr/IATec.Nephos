/**
 * What the specs of the orders share: the page, the dialog and the toasts are real elements in a real browser, so a spec moves the person's
 * hands (type, choose, click, focus) on those elements and waits for the page to answer. It is read only by specs.
 */
import type { NphDatePicker } from '@iatec/nephos/nph-date-picker';
import type { NphDialog } from '@iatec/nephos/nph-dialog';
import type { NphSelect } from '@iatec/nephos/nph-select';

/** The element that has the focus, looking into the open shadow roots. */
export function deepActive(): Element | null {
  let active: Element | null = document.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

/** Whether the focus is on `host` or inside it, shadow roots included. */
export function hasFocus(host: Element): boolean {
  let node: Node | null = deepActive();
  while (node) {
    if (node === host) {
      return true;
    }
    node = node instanceof ShadowRoot ? node.host : node.parentNode;
  }
  return false;
}

/** The person types in the native input inside the element: `input` fires there and the host sees it. */
export function typeInto(element: Element, text: string): void {
  const inner = element.shadowRoot?.querySelector('input, textarea');
  if (!inner) {
    throw new Error('the element drew no native control');
  }
  (inner as HTMLInputElement).value = text;
  inner.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  inner.dispatchEvent(new Event('change', { bubbles: true }));
}

/** The person chooses an option of an `nph-select`. */
export function choose(select: NphSelect, value: string): void {
  select.value = value;
  select.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

/** The person picks a day in an `nph-date-picker`; `''` clears it. */
export function pickDate(picker: NphDatePicker, day: string): void {
  picker.value = day;
  picker.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
}

/** The person leaves the element: the form marks it touched. */
export function leave(element: Element): void {
  element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));
}

/** The dialog that is open, once it is. */
export function openDialog(): Promise<NphDialog> {
  return vi.waitFor(() => {
    const dialog = document.querySelector<NphDialog>('nph-dialog');
    if (!dialog?.open) {
      throw new Error('no open dialog');
    }
    return dialog;
  });
}

/** Resolves when no dialog is left in the page: the exit has ended and the controller removed it. */
export function dialogGone(): Promise<void> {
  return vi.waitFor(() => {
    if (document.querySelector('nph-dialog')) {
      throw new Error('the dialog is still there');
    }
  });
}

/** The two buttons of the footer of a dialog: the secondary one first, the primary one last. */
export function footerButtons(dialog: Element): { readonly cancel: HTMLElement; readonly save: HTMLElement } {
  const [cancel, save] = Array.from(dialog.querySelectorAll<HTMLElement>(':scope > nph-button[slot="footer"]'));
  if (!cancel || !save) {
    throw new Error('the footer has no two buttons');
  }
  return { cancel, save };
}

/** The toasts on the page, newest last, as `{ severity, description }`. */
export function toasts(): Array<{ severity: string; description: string }> {
  return Array.from(document.querySelectorAll<HTMLElement & { severity: string; description: string }>('nph-notification')).map((toast) => ({
    severity: toast.severity,
    description: toast.description,
  }));
}

/** Removes what a spec leaves in the page: dialogs, toasts and the toast region. */
export function clearPage(): void {
  document.querySelectorAll('nph-dialog, nph-notification, nph-toast-region').forEach((element) => element.remove());
}

/** A promise the spec settles by hand, to hold a request open. */
export function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void; reject: (error: unknown) => void } {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

