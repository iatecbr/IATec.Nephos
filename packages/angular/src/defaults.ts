/**
 * Merges the defaults an application gives over the defaults of a component: a key the application leaves out, or
 * gives as `undefined`, keeps the value of the component. The result is a new object; neither input changes.
 */
export function mergeDefaults<T extends object>(
  component: Readonly<T>,
  application?: { readonly [K in keyof T]?: T[K] | undefined },
): T {
  const merged = { ...component };
  for (const [key, value] of Object.entries(application ?? {})) {
    if (value !== undefined) {
      (merged as Record<string, unknown>)[key] = value;
    }
  }
  return merged as T;
}
