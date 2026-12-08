/**
 * The tests of the Vue wrappers, the plugin and the composables (P151), in a real browser: a property set on a custom element and an
 * event it fires only exist there. They import `@iatec/nephos`, so `npm run build:lib` runs first, as for the other framework packages;
 * for that reason the root `npm test` does not run them, and `npm run test:vue` does.
 */
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
export default defineConfig({
  /* The tests compile a template in the browser, as an application that writes `<nph-button disabled>` does: the build with the compiler. */
  resolve: { alias: { vue: 'vue/dist/vue.esm-bundler.js' } },
  define: { __VUE_OPTIONS_API__: 'true', __VUE_PROD_DEVTOOLS__: 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false' },
  /* Known up front, so Vite does not optimize them in the middle of the run and reload the test (P151). */
  optimizeDeps: {
    /* The tests import every element, and each pulls its own dependencies: crawl them all first, or Vite finds one in the middle and reloads. */
    entries: ['src/**/*.test.ts'],
    include: ['vue', 'lit/directives/live.js', 'lit/directives/keyed.js', 'lit/directives/repeat.js', 'lit/directives/style-map.js'],
  },
  test: {
    name: 'vue',
    include: ['src/**/*.test.ts'],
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
