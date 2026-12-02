/**
 * What the specs of the settings share: the person's hands (type, choose, leave, switch) on real elements in a real browser, and the clean-up
 * of what a spec leaves in the page. It is read only by specs.
 */
import type { NphRadio } from '@iatec/nephos/nph-radio';
import type { NphSelect } from '@iatec/nephos/nph-select';
import { DEFAULT_BRAND, DEFAULT_COLOR_SCHEME } from './user-settings.model';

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

/** The person checks a radio: it fires `input` and `change` as the element does. */
export function check(radio: NphRadio): void {
  radio.checked = true;
  radio.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  radio.dispatchEvent(new Event('change', { bubbles: true }));
}

/** The person flips an `nph-switch` or an `nph-checkbox`. */
export function flip(element: HTMLElement & { checked: boolean }): void {
  element.checked = !element.checked;
  element.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
}

/** The person leaves the element: the form marks it touched. */
export function leave(element: Element): void {
  element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));
}

/** The toasts on the page, newest last, as `{ severity, description }`. */
export function toasts(): Array<{ severity: string; description: string }> {
  return Array.from(document.querySelectorAll<HTMLElement & { severity: string; description: string }>('nph-notification')).map((toast) => ({
    severity: toast.severity,
    description: toast.description,
  }));
}

/** Removes what a spec leaves in the page: the toasts and their region, and the theme it set. */
export function clearPage(): void {
  document.querySelectorAll('nph-notification, nph-toast-region').forEach((element) => element.remove());
  document.documentElement.setAttribute('data-nph-brand', DEFAULT_BRAND);
  document.documentElement.setAttribute('data-nph-color-scheme', DEFAULT_COLOR_SCHEME);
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
