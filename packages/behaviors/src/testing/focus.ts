/**
 * `element` holds the focus: it is the active element of the document, or the active element of a
 * shadow root on the way down from it. A host that delegates its focus holds it too.
 */
export function holdsFocus(element: Element): boolean {
  let active: Element | null = document.activeElement;
  while (active !== null) {
    if (active === element) {
      return true;
    }
    active = active.shadowRoot?.activeElement ?? null;
  }
  return false;
}

/** The item of `items` that holds the focus, or `undefined`. */
export function focusedItem<T extends Element>(items: readonly T[]): T | undefined {
  return items.find(holdsFocus);
}
