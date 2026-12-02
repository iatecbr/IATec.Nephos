/**
 * The logo of the proof application. It is a demo mark, not the Nephos brand: the brand library is not exported (`fichas/nph-sidebar.md`, `logo-src`).
 * An image cannot read the CSS tokens, so the colors are written in the drawing (`sistemas` 600 and 700) and the file stays a data address, with no asset to ship.
 */
const MARK = `<rect width="32" height="32" rx="8" fill="#2f68c5"/><path d="M9 23V9h3.4l7.2 9.2V9H23v14h-3.4l-7.2-9.2V23z" fill="#fff"/>`;
const address = (width: number, body: string): string =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="32" viewBox="0 0 ${width} 32">${body}</svg>`)}`;
export const DEMO_LOGO = address(
  140,
  `${MARK}<text x="42" y="22" font-family="Noto Sans, system-ui, sans-serif" font-size="20" font-weight="600" fill="#234e94">Nephos</text>`,
);
export const DEMO_LOGO_MARK = address(32, MARK);
