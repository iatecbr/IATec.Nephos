/**
 * The tests of the React wrappers and hooks (P147), in a real browser: a property set on a custom element and an event it
 * fires only exist there. They import `@iatec/nephos`, so `npm run build:lib` runs first, as for the Angular package; for
 * that reason the root `npm test` does not run them, and `npm run test:react` does.
 */
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  /* Known up front, so Vite does not optimize them in the middle of the run and reload the test (P147). */
  optimizeDeps: {
    /* The tests import every element, and each pulls its own dependencies: crawl them all first, or Vite finds one in the middle and reloads. */
    entries: ['src/**/*.test.{ts,tsx}'],
    include: ['react', 'react/jsx-dev-runtime', 'react-dom', 'react-dom/client', '@lit/react', 'lit/directives/live.js'],
  },
  test: {
    name: 'react',
    include: ['src/**/*.test.{ts,tsx}'],
    testTimeout: 30_000,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      screenshotFailures: false,
      instances: [{ browser: 'chromium' }],
    },
  },
});
