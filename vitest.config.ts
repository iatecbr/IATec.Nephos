/**
 * Vitest em modo browser (P21, item 5).
 *
 * Navegador de verdade, nao DOM simulado: `currentColor`, custom properties
 * resolvidas e transbordo do desenho so podem ser verificados onde ha layout.
 * O Chromium vem do Playwright e nao e versionado.
 *
 * Two projects run in the same `npm test`. `unit` is the tests written per
 * component. `storybook` renders every story of `.storybook/main.js` through
 * the Storybook Vitest integration and runs the accessibility gate on each one
 * (P72); its rule set is in `.storybook/preview.js`.
 */
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { configDefaults, defineConfig, type Plugin } from 'vitest/config';

/**
 * Time a test may take. Vitest browser mode gives 15 s by default. On the shared Azure agents
 * the host load reaches 13 to 35 on 8 cores before the job starts, and a docs story that takes
 * 5 s at load 1 takes 11 s at load 15, a click may wait the whole 15 s, and the run fails
 * with "Test timed out" on a test that is right (P131). The budget is raised and no test is
 * skipped: a test that hangs still fails, only after 30 s.
 */
const TEST_TIMEOUT = 30_000;

/**
 * Time a story may take (amendment of P131, 08/12/2026). A documentation story renders a whole reading page and
 * runs the accessibility check on it: `nph-scheduler.docs.stories` takes 16.7 s at load 13 and passed 30 s at
 * load 20 to 80 on the Azure agents. A story asserts no timing, so the longer budget hides no wrong result; a
 * story that hangs still fails, after 60 s.
 */
const STORY_TIMEOUT = 60_000;
/**
 * How long a `vi.waitFor` or an `expect.poll` with no timeout of its own waits in the `unit` project. Vitest
 * waits 1 s and, on a loaded agent, a right wait ran out (build of 08/12/2026). The wait ends as soon as it
 * passes, so only a wrong test takes longer. The setup file `shared/testing/wait-for.ts` reads it.
 */
const WAIT_FOR_TIMEOUT = 10_000;

/**
 * Test files that run in Node, with no browser: the pure logic of a component (dates, events,
 * layout arithmetic), with no DOM, no layout and no Lit. Vitest starts no Chromium page for them, so
 * they cost no iframe, no import over HTTP and no wait on a loaded agent. A file joins the list by
 * its name, `<name>.logic.test.ts`, and must import no module that touches `document` or `window`.
 */
/* The A2UI core and transports have no DOM (P157, items 4 and 6), so their tests run in Node, as the core of `packages/behaviors` does. */
const NODE_TESTS = ['packages/web-components/src/components/**/*.logic.test.ts', 'packages/web-components/src/a2ui/core/**/*.test.ts', 'packages/web-components/src/a2ui/transports/**/*.test.ts'];
/** A new object per project: Vitest writes the project name into each instance. */
const browser = () => ({
  enabled: true,
  headless: true,
  provider: playwright(),
  screenshotFailures: false,
  instances: [{ browser: 'chromium' as const }],
});

/**
 * Diagnostics for the intermittent "Failed to fetch dynamically imported
 * module" on the Azure agents, kept on in the pipeline to read the next
 * failure. With `NEPHOS_TEST_DIAGNOSTICS` set, the browser Vite server of each
 * project logs to stderr every top-level test import, every response at or
 * above 400 and every response closed before it finished. It tells whether the
 * failing request reached Vite and what Vite answered. Off by default.
 */
const TOP_LEVEL_IMPORT = /(\.test\.ts|\.stories\.[jt]s|setup-file-with-project-annotations\.js)\?/;
/** The repository has no Node type definitions; this is the part used here. */
const node = (
  globalThis as unknown as {
    process: { env: Record<string, string | undefined>; stderr: { write(text: string): void } };
  }
).process;
/**
 * Retries of a failed test, on the Azure agents only (`TF_BUILD`). A stall of the shared host freezes Chromium
 * for about 2 minutes and several tests time out together (build of 08/12/2026: `nph-table`, `nph-tree` and
 * `nph-pagination.docs`, all right when run alone). Vitest runs again only the test that failed, in place,
 * instead of the 15 minutes of a whole shard; a test that is wrong fails every attempt and still fails the run.
 * Locally there is no retry, so a flaky test is seen.
 */
const RETRY = node.env.TF_BUILD ? 2 : 0;
const requestLog = (project: string): Plugin[] =>
  node.env.NEPHOS_TEST_DIAGNOSTICS
    ? [
        {
          name: 'nephos:request-log',
          configureServer(server) {
            server.middlewares.use((req, res, next) => {
              const start = Date.now();
              const url = (req as { url?: string }).url ?? '';
              let finished = false;
              const log = (outcome: string) =>
                node.stderr.write(
                  `[nephos-diag] ${new Date().toISOString()} ${project} ${outcome} ${Date.now() - start}ms ${url}\n`,
                );
              res.on('finish', () => {
                finished = true;
                if (res.statusCode >= 400 || TOP_LEVEL_IMPORT.test(url)) {
                  log(`${res.statusCode} ${res.statusMessage}`);
                }
              });
              res.on('close', () => {
                if (!finished) log('closed-before-finish');
              });
              next();
            });
          },
        },
      ]
    : [];

export default defineConfig({
  test: {
    projects: [
      {
        plugins: requestLog('unit'),
        test: {
          name: 'unit',
          testTimeout: TEST_TIMEOUT,
          retry: RETRY,
          include: ['packages/web-components/src/**/*.test.ts', 'packages/behaviors/src/{dom,testing}/**/*.test.ts'],
          exclude: [...configDefaults.exclude, ...NODE_TESTS],
          setupFiles: ['packages/web-components/src/shared/testing/wait-for.ts'],
          provide: { waitForTimeout: WAIT_FOR_TIMEOUT },
          expect: { poll: { timeout: WAIT_FOR_TIMEOUT } },
          browser: browser(),
        },
      },
      {
        /*
         * The pure core of the behaviors (P145, item 6) in Node: P21 item 5 asks for a real browser
         * because layout and focus need one, and the core has neither. No browser starts for it.
         */
        test: {
          name: 'behaviors',
          testTimeout: TEST_TIMEOUT,
          include: ['packages/behaviors/src/core/**/*.test.ts', ...NODE_TESTS],
          environment: 'node',
        },
      },
      {
        plugins: [storybookTest({ configDir: '.storybook' }), ...requestLog('storybook')],
        test: {
          name: 'storybook',
          testTimeout: STORY_TIMEOUT,
          retry: RETRY,
          browser: browser(),
        },
      },
    ],
  },
});
