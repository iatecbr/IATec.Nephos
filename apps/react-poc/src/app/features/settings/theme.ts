import { isBrand, isColorScheme } from './user-settings.model';

/**
 * Writes the brand and the color scheme on the document element, as the theme contract of the design system asks (P20): the tokens
 * follow the two attributes. A value that is not a brand or a scheme leaves the attribute as it is.
 */
export function applyTheme(appearance: { readonly brand: string; readonly colorScheme: string }, root: HTMLElement = document.documentElement): void {
  if (isBrand(appearance.brand)) {
    root.setAttribute('data-nph-brand', appearance.brand);
  }
  if (isColorScheme(appearance.colorScheme)) {
    root.setAttribute('data-nph-color-scheme', appearance.colorScheme);
  }
}
