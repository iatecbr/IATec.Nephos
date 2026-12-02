/** The theme: the brand and the color scheme written to the attributes the design system reads, and nothing for a value it does not know. */
import { applyTheme } from './theme';
import { BRANDS, COLOR_SCHEMES, DEFAULT_BRAND, DEFAULT_COLOR_SCHEME } from './user-settings.model';

function root(): HTMLElement {
  return document.createElement('html');
}

describe('the theme', () => {
  it.each(BRANDS)('writes the brand %s', (brand) => {
    const element = root();
    applyTheme({ brand, colorScheme: 'light' }, element);
    expect(element.getAttribute('data-nph-brand')).toBe(brand);
  });

  it.each(COLOR_SCHEMES)('writes the color scheme %s', (colorScheme) => {
    const element = root();
    applyTheme({ brand: DEFAULT_BRAND, colorScheme }, element);
    expect(element.getAttribute('data-nph-color-scheme')).toBe(colorScheme);
  });

  it('leaves each attribute as it was when the value is not one the design system has', () => {
    const element = root();
    applyTheme({ brand: 'rh', colorScheme: 'dark' }, element);
    applyTheme({ brand: '', colorScheme: 'sepia' }, element);
    expect([element.getAttribute('data-nph-brand'), element.getAttribute('data-nph-color-scheme')]).toEqual(['rh', 'dark']);
  });

  it('writes on the document element when no element is given', () => {
    applyTheme({ brand: 'comercial', colorScheme: 'dark' });
    expect(document.documentElement.getAttribute('data-nph-brand')).toBe('comercial');
    applyTheme({ brand: DEFAULT_BRAND, colorScheme: DEFAULT_COLOR_SCHEME });
  });
});
