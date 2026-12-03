/** The brands of the design system: the values `data-nph-brand` takes. */
export const BRANDS = ['sistemas', 'gerencial', 'educacao', 'comercial', 'financeiro', 'igrejas', 'rh'] as const;
export type Brand = (typeof BRANDS)[number];

/** The brand and the scheme the page is served with: `index.html` and the tokens start there. */
export const DEFAULT_BRAND: Brand = 'sistemas';

/** The color schemes: the values `data-nph-color-scheme` takes. */
export const COLOR_SCHEMES = ['light', 'dark'] as const;
export type ColorScheme = (typeof COLOR_SCHEMES)[number];
export const DEFAULT_COLOR_SCHEME: ColorScheme = 'light';

/** How often the summary e-mail goes out. */
export const DIGESTS = ['daily', 'weekly', 'never'] as const;
export type Digest = (typeof DIGESTS)[number];

/** The most alerts a person can ask for in a day. */
export const MAX_DAILY_LIMIT = 50;

/**
 * What the person sets. The model of a form has no `null`: an empty text stands for "not filled in", and a choice that is a list of
 * values is a `string` until the form checks it.
 */
export interface UserSettings {
  profile: {
    name: string;
    email: string;
    phone: string;
    /** Clean HTML, as `nph-rich-text-editor` gives it. */
    bio: string;
  };
  notifications: {
    email: boolean;
    push: boolean;
    digest: string;
    mentions: boolean;
    reports: boolean;
    dailyLimit: number;
  };
  appearance: {
    brand: string;
    colorScheme: string;
  };
}

export function isBrand(value: string): value is Brand {
  return (BRANDS as readonly string[]).includes(value);
}

export function isColorScheme(value: string): value is ColorScheme {
  return (COLOR_SCHEMES as readonly string[]).includes(value);
}
