/** The `value` of the element an event came from, or an empty text when it has none. The elements of Nephos keep their value in a property. */
export function valueOfEvent(event: Event, from: 'target' | 'currentTarget' = 'target'): string {
  const element = event[from];
  return element instanceof HTMLElement && 'value' in element && typeof element.value === 'string' ? element.value : '';
}
/** The `checked` of the element an event came from: a switch, a checkbox or a radio. */
export function checkedOfEvent(event: Event): boolean {
  const element = event.target;
  return element instanceof HTMLElement && 'checked' in element && element.checked === true;
}
