/**
 * The texts the services of the package write on the elements. The components write no word of their own, so the application gives
 * them, already localized.
 */
export interface NphLabels {
  /** The accessible name of the close button of a dialog and of a toast. */
  readonly closeLabel?: string;
  /** The accessible name of the region of the toasts. */
  readonly toastRegionLabel?: string;
}

const reported = new Set<string>();

/**
 * The label a service needs. A missing or empty label is reported once on the console, with a message that names the text and the
 * service, and is an empty string, as the components take it: the element then reports the missing name itself.
 */
export function readLabel(labels: NphLabels | undefined, name: keyof NphLabels, service: string): string {
  const value = labels?.[name]?.trim() ?? '';
  const key = `${service}:${name}`;
  if (value === '' && !reported.has(key)) {
    reported.add(key);
    console.error(`[@iatec/nephos-react] ${service} needs the label "${name}". Add <NphProvider labels={{ ${name}: '...' }}> above it.`);
  }
  return value;
}
