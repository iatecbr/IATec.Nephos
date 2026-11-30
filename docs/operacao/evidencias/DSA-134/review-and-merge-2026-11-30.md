```json
{
  "task": "DSA-134",
  "gate": "review-and-merge",
  "date": "2026-11-30",
  "owner": "helifiora",
  "command": "git merge-base --is-ancestor 071ec5d4 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "57d2a03c",
  "external_origin": null
}
```

# DSA-134 — the move compared against the baseline, 2026-11-30

The comparison that the `review-and-merge` gate asks for, made on branch `chore/monorepo-workspaces` at `ca94a546`, over
`docs/monorepo-decision` (PR 1) and `origin/v/5.0.0` at `1bc9f057`, against
[`baseline-2026-11-30.md`](baseline-2026-11-30.md). Recorded by Kiro, the agent Helielton operates, on the same machine,
with Node 24.16.0 and npm 12.0.2. The comparison was written before the merge; the section below was added after it.

## The merge

PR #228 (`chore/monorepo-workspaces`) was merged on 2026-11-30 (21:04:35Z), at commit `57d2a03c`, by `helifiora`, right
after PR #227. The PR head, `071ec5d4`, is an ancestor of the tip of the integration branch, and the tree of `57d2a03c` is
the tree of that head, so the proofs below hold for the merged branch.

```text
git merge-base --is-ancestor 071ec5d4 origin/v/5.0.0
```

No output. Exit code `0`. Checked against `origin/v/5.0.0` at `57d2a03c`.

**No review and no review comment are recorded on the pull request.** The Copilot review was requested with
`gh pr edit 228 --add-reviewer @copilot` and again through the API, and neither request registered a reviewer. The rule of
`AGENTS.md` (the merge waits for the last Copilot review of the current head) was not met; the code owner merged.

**The pipelines at the PR head.** The Build stage passed: `npm ci` with the workspaces and the Font Awesome token,
`build:lib`, `test:package`, `pack:check`, the version guard and `npm pack -w @iatec/nephos`. The Storybook pipeline
passed. The Test stage failed after about 35 seconds; its log was not read. The time matches `npm run test:naming`, which
the stage runs before the browser tests, so the browser tests of this head did not run in the pipeline; they ran on this
machine (below).

**What the gate asks and does not get.** Exit 0 on `npm run test:naming`, `npm run test:spelling` and `npm test`. The three
fail on `v/5.0.0` without this task: `test:naming` was run on `origin/v/5.0.0` at `1bc9f057` and failed with the same 22
words of DSA-133; the hang of cspell on `design.md` is recorded in DSA-85, DSA-91 and DSA-110; the `nph-sidebar` test
fails in the baseline. The code owner closed the gate with these failures of the base open.

## The proof commands, from the root

| Command | Result |
|---|---|
| `npm ci` | exit 0 in a clean copy of the three manifests and the lockfile (`--offline --ignore-scripts --allow-remote=all`, from the npm cache, because this machine has no Font Awesome token; npm 12 refuses a tarball URL without `--allow-remote`); 486 packages and the link `node_modules/@iatec/nephos -> ../../packages/web-components` |
| `npm run build:tokens` | exit 0, no diff in `packages/web-components/src/tokens/generated/tokens.css` |
| `npm run test:tokens` | exit 0, 43 checks (41 of the base and the 2 of the old path) |
| `node scripts/build-tokens.mjs && node scripts/test-invariance.mjs` | exit 0, the gate command of DSA-81 and DSA-84 as it is recorded |
| `npm run build:lib` | exit 0 |
| `npm run test:package` | exit 0, 3852 checks, 70 components, 67 documented import lines: the numbers of the base |
| `npm run pack:check` | exit 0 |
| `npm test` | 1474 suites, 11624 tests; 1 failed on this head, the one that fails on the base; see "Tests and stories" |
| `npm run typecheck` | exit 0 |
| `npm run build-storybook` | exit 0 |
| `npm run test:naming` | exit 1, only on the base: 22 Portuguese words in `docs/operacao/tarefas/DSA-133.md` and its evidence, which `v/5.0.0` already has; no other hit, no layout failure, self-test 2395 cases |
| `npm run test:spelling` | 22 configuration probes pass; cspell hangs on `design.md` on the base too (DSA-85, DSA-91, DSA-110), so the run is `cspell --exclude design.md`: 33 issues in 11 files, all in files and words of the base (`DSA-133.md`, `DSA-115.md`, `DSA-129.md`, `DSA-125.md`, `DSA-58.md`, `nph-rich-text-editor`, `nph-split-button`, `in-private-netns.mjs`, `language-exceptions.json`) |
| `npm run test:i18n` | exit 0 |
| `npm run test:operacao` | exit 0 |
| `node scripts/verificar-operacao.mjs --gerar-metadata` | the 68 Metadata files change only in the `tests` and `storybook` paths of their sheets (147 lines); a second run changes nothing |
| `node scripts/shard-rerun.mjs --self-test` | 21 probes, as expected |

## The packed tarball

`npm pack -w @iatec/nephos` gives `iatec-nephos-5.0.0-rc.4.tgz`, with the **same 201 files** as the baseline. The sha256 of the
`.tgz` is not a stable number: it changes with the module order of `custom-elements.json` on each build (two builds of this
head gave `bc166d9f...` and `17ae890a...`), so the comparison is file by file. 196 of the 201 files are byte for byte the
baseline: every `.js`, every `.d.ts`, `tokens.css`, `scrollbar.css` and `LICENSE`. Five differ, and none of them by the move
of a component or a token:

| File | Why |
|---|---|
| `package.json` | Only `scripts` and `devDependencies`. The decision moves the development dependencies to the root and gives the package its own scripts (`build:lib`, `test:package`, `pack:check`, `prepack`, `postpack`, `prepublishOnly`). Name, version, `exports`, `files`, `customElements`, `sideEffects`, `publishConfig` and `peerDependencies` are the same |
| `README.md`, `README.pt-BR.md`, `README.es.md` | The `prepack` copies them from the root, byte for byte; they differ from the baseline because PR 1 names Helielton next to Elvys and PR 2 writes the new token path in them |
| `dist/custom-elements.json` | The same 70 modules, with the same content, in another order. The analyzer orders the modules differently on each run: three runs on the base gave three hashes and the same modules. The order is not a property of the base that the move could keep |

To keep the JavaScript identical, the library build runs Vite in the package and a plugin gives back to the label of each
inlined dependency its text of before (`// node_modules/d3-array/...`, which would read `// ../../node_modules/...`): the
`nph-chart` and `nph-rich-text-editor` modules carry those labels.

## Dependencies

`npm ls --all --json` exits 0 in the repository and in the clean copy. The root is `nephos-monorepo`; the tree has the 594
pairs of the baseline and one more, the workspace `@iatec/nephos@5.0.0-rc.4`. In the lockfile, `lit` and the packages it depends on
(`lit-element`, `lit-html`, `@lit/reactive-element`, `@lit-labs/ssr-dom-shim`, `@types/trusted-types`) and the three Font
Awesome packages lose `"dev": true`, because they are now peers of a workspace.

## Tests and stories

- **Tests:** 1474 suites and 11624 tests, the same list as the baseline (the sorted `<file> :: <test>`, with the package
  prefix taken off, is identical). On this head one fails: `nph-sidebar.test.ts`, "token contract every custom property read exists in
  tokens.css...", the failure of the base (`--nph-sidebar-item-radius`). In the first full run after the move, at
  `2c2ecc67` before a rebase, `nph-date-picker.test.ts`, "D-2: the views inside the panel keeps the range panel of the
  size when both columns switch to the views", also failed once; it passed 126 of 126 in three runs of its file alone and
  passed in the full run on this head. It depends on the load of the run, not on a path.
- **Stories:** 618, the same IDs as the baseline; 616 come from `packages/web-components/src/components/` and 2 from
  `stories/`.

## `--proxima` and `--exemplos`

Both outputs are byte for byte the ones of the baseline, compared with the task still `ready` on both sides. Once the
task left `ready`, it left the eligible queue of `--proxima`; nothing else in the output changes.

## The commands recorded in `docs/operacao/`

The paths of the scripts cited in commands do not move: `scripts/verificar-operacao.mjs`, `scripts/build-tokens.mjs` and
`scripts/test-invariance.mjs`, and every `npm run` name the records cite still exists at the root. The gate command of
DSA-81 and DSA-84 ran above.

## A file under the old path fails

| Probe | Before the guard | With the guard |
|---|---|---|
| `src/tokens/source/probe.ts` at the root, `npm run build:tokens` | builds and writes `tokens.css` | exit 1, "src/tokens/ exists at the repository root: the tokens live in packages/web-components/src/tokens/ (DSA-134)", nothing written |
| the same file, `npm run test:naming` | the file is not reported | `FAILED layout: src/tokens/source/probe.ts is under src/ at the root, which the package left` |
| `node scripts/test-invariance.mjs` with the generator of before the guard | — | exit 1: "the build stops on a src/tokens/ at the root" fails, so the proof fails first |

## `npm run version:rc`

In a throwaway worktree of this head, `npm run version:rc` moved `5.0.0-rc.4` to `5.0.0-rc.5` in
`packages/web-components/package.json` and in `package-lock.json`, with no Git tag. With npm 12 it needed
`npm_config_allow_remote=all` and, without a Font Awesome token, `npm_config_offline=true`; the validated npm 11 has no
`allow-remote` setting.

## The pipelines

`azure-pipelines.yml` reads the version from `packages/web-components/package.json`, checks the token diff on the new path
and packs with `npm pack -w @iatec/nephos`. `azure-pipelines.storybook.yml` runs `npm ci` and `npm run build-storybook` at
the root and publishes `storybook-static/`, which do not change. Their results on the pull request are in "The merge",
above.

## For the owners on the day of the merge

Any instruction outside this repository that names `src/` (a vault note, an agent prompt, a local script) now names a path
the package left: update it to `packages/web-components/src/`.
