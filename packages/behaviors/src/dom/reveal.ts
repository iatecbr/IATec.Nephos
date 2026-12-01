/**
 * Scrolls `scroller` just enough to show `item`, and scrolls nothing else: the active option of a
 * listbox comes into its list without moving the page, which `scrollIntoView` would also scroll.
 */
export function revealActive(scroller: Element, item: Element): void {
  const box = scroller.getBoundingClientRect();
  const row = item.getBoundingClientRect();
  if (row.top < box.top) {
    scroller.scrollTop -= box.top - row.top;
  } else if (row.bottom > box.bottom) {
    scroller.scrollTop += row.bottom - box.bottom;
  }
}
