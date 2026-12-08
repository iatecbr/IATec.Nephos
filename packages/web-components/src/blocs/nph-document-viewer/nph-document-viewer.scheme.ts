/**
 * The light scheme of the sheet (DP-DV1): a PDF is white paper, so the sheet and its boxes keep the light values in both
 * themes.
 *
 * The rule `[data-nph-color-scheme="light"]` of `tokens.css` lives in the page's stylesheet and does not reach an
 * element inside a shadow root, so the block takes the body of that one rule from the generated CSS and gives it to its
 * own `.sheet`. Nothing is copied by hand: a change of a light value in the tokens reaches the sheet with the next build.
 */
import tokensCss from '../../tokens/generated/tokens.css?raw';

const SELECTOR = '[data-nph-color-scheme="light"] {';

function lightBody(source: string): string {
  const start = source.indexOf(SELECTOR);
  if (start === -1) return '';
  const open = start + SELECTOR.length;
  const close = source.indexOf('\n}', open);
  return close === -1 ? '' : source.slice(open, close);
}

/** The light values of the semantic tokens, as the body of a `.sheet` rule. */
export const LIGHT_SHEET_CSS = `.sheet {${lightBody(tokensCss)}\n}`;
