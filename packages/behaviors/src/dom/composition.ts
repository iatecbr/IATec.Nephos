/**
 * The key belongs to an input method (IME) that is composing text, so a handler of Enter, the arrows or a
 * typed letter must leave it alone. `isComposing` covers the key pressed during a composition. Safari fires
 * `compositionend` before the `keydown` that closes it, so that key arrives with `isComposing` false and
 * `keyCode` 229, the code every browser gives a key the input method handled. `keyCode` is deprecated and is
 * the only signal for this case.
 */
export function isComposing(event: KeyboardEvent): boolean {
  return event.isComposing || event.keyCode === 229;
}
