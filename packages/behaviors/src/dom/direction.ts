/**
 * The element is laid out right to left, read now from its computed style: a `dir` that changes
 * after the mount is never stale, so a key handler calls this when the key is pressed.
 */
export function isRTL(element: Element): boolean {
  return getComputedStyle(element).direction === 'rtl';
}
