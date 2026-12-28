# Nephos — instructions for agents

> **Before creating or changing any UI, read and follow `GOVERNANCA.md` and
> `design.md`. Before using a component, open its sheet at
> `fichas/<name>.md`.**

> **This is the shared contract for all agents.** `CLAUDE.md` is not a mirror
> of this file: it adds only what is exclusive to Claude and points here for
> everything else. A rule that applies to any agent changes here, and only
> here.

## Mandatory preflight

Before analyzing, proposing, editing or implementing:

1. Read `GOVERNANCA.md`, `README.md`, `design.md`,
   `docs/decisoes-tecnicas.md`, the component sheet at `fichas/<name>.md` and
   the applicable foundation note. The sheet template is `fichas/_modelo.md`.
   When `product.md` exists with approved content, read it too. When
   `docs/operacao/` exists, open the indicated task and its evidence before
   any short session context.
2. Consult the Figma `DS-IA-NEPHOS 5.0` to state or change token values and
   visual decisions. Without access, ask for an export or a verifiable
   confirmation.
3. Declare the sources read, the applicable constraints, the gaps or
   conflicts, and the evidence that already exists in the repository.
4. Verify that every token, component, variant and state exists in the
   current source.
5. Stop and ask for confirmation when facing a decision gap, a required
   sheet, a missing source of truth or a conflict between current sources.

## Safeguards against documentation errors

1. The current state and the canonical source win over sessions, lists and
   historical or superseded decisions. History explains the past; it never
   creates a current rule.
2. A delegated decision stays open until it has verifiable evidence in the
   appropriate source. Do not declare it closed because there is an owner, a
   recommendation or a prior conversation.
3. Close a pending item only with a decision or evidence, a date, an owner and
   a verifiable location. Close only the part that is proven.
4. When creating, merging, removing or making a component internal, check the
   current list, numbering, total, progress formula, remaining items, plan,
   contract and derived documents. Count only the complete list; do not add
   P0 a second time.
5. Update the canonical source first. A historical or superseded document
   receives only a supersession note to avoid contradiction; do not rewrite
   it as a current rule.
6. If a check fails, fix the method and run it again before declaring a
   result.

## Branch and pull request flow — v5

- The current integration branch is `v/5.0.0`. For each deliverable, create a
  short branch from `origin/v/5.0.0`, with the prefix defined in
  `contributing.md`.
- The yardstick is risk. If the change, when wrong, breaks something or
  changes someone else's work, it goes through a pull request. If not, it goes
  by direct push to `v/5.0.0`. When in doubt, pull request.
- **Direct push to `v/5.0.0`**, after the proof passes:

  | Change | Proof before the push |
  |---|---|
  | Task and evidence record in `docs/operacao/` | `node scripts/verificar-operacao.mjs` and `npm run test:naming` exit 0; a Figma name or interface text quoted in Portuguese goes between backticks, or gets its exception in `scripts/language-exceptions.json` in the same push (`docs/operacao/README.md`, §5b) |
  | Token-only: `packages/web-components/src/tokens/source/*.tokens.json`, the generated `tokens.css` and the token and count passages of the documentation | `npm run build:tokens`, `npm run test:tokens`, `npm test`, `npm run typecheck` and `npm run test:i18n` pass |
  | Text fix that does not change a rule: error, link, count or status | `git diff --check` and `npm run test:naming` exit 0; `npm run test:i18n` when the text has a translation |
  | Record of an already approved technical decision | `node scripts/verificar-operacao.mjs` and `npm run test:naming` exit 0 |

- **Pull request from the task branch to `v/5.0.0`**: component code, CSS,
  story and test; `scripts/`, including the token generator and the verifier;
  Storybook, dependency and configuration; agent or contribution rule
  (`AGENTS.md`, `CLAUDE.md`, `contributing.md`, `GOVERNANCA.md`); component
  sheet; new technical decision. In those four files, a count, link or status
  is a text fix and goes by direct push; changing what the rule commands goes
  through a pull request.
- Direct-push changes go together in a single push. Independent,
  already-validated pull request changes go in a batch pull request, with one
  commit per item.
- A new technical decision is reviewed in the pull request that brings it. The
  merge is the approval: after it, the decision is not left "awaiting review",
  and no review is requested on an already closed pull request.
- Copilot (`copilot-pull-request-reviewer`) reviews every pull request; no
  human reviewer is requested. Elvys or Helielton merges the pull requests,
  their own and the ones Claude opens; Claude does not merge its own pull
  request.
- Whoever opens a pull request requests the Copilot review in the same step:
  `gh pr edit <number> --add-reviewer @copilot`.
- Every review thread gets a reply. A defect is fixed with a regression
  test; a finding that is not actionable gets the reason; a finding that
  needs Indiane's decision becomes a pending decision, and the reply says
  so. A thread is resolved only when the fix is already in the pull request,
  or when the reply closes the matter.
- After fixing the comments of a round, push and request a new Copilot
  review of the new head with the same command. The pull request is ready
  for the merge only when the last Copilot review is of the current head and
  no actionable thread is open.
- After any new commit, Copilot's included, every proof the change requires
  runs again on the final head before the merge. The base broke twice for
  lack of this: Copilot commits that entered after the last proof of PR #94
  (`d82d2c3`) and of PR #98 (`4905d5c`) were merged without a rerun and
  needed the hotfixes #97 and #104.
- This convention holds until a versioned instruction replaces it. The default
  branch setting on GitHub does not change this integration target.

## Mandatory rules

- Every component is a Web Component written with Lit and with the `nph-`
  prefix.
- Every new component and every new block is delivered as a Web Component and with its wrappers, all in the same pull request that
  creates it: the element in Lit with the `nph-` prefix, its Angular component, its React component and its Vue component. A block is no exception: it
  is a Web Component too (`piece` `blocos/<name>`), its code lives in `packages/web-components/src/blocs/<name>/` and not among the components (P150), and it is not done with the element alone. After `npm run build:lib`, run the three
  generators and commit what they write with the component. `npm run generate:wrappers` does the three after `build:lib`, and
  `npm run generate:wrappers:check` proves nothing is left to generate; the agent hook `generate-wrappers` (in `.kiro/hooks`) runs the first one when a file of
  `packages/web-components/src/components/` or `src/blocs/` changed (and regenerates the skills, see the last item below):
  - **Angular.** `npm run generate:angular` writes `packages/angular/nph-<name>/` from the manifest and the source. An element that
    takes part in a form also gets its line in `packages/angular/scripts/form-controls.json`. The pull request is not ready while
    `npm run generate:check -w @iatec/nephos-angular` or `npm run test:angular` fails (P146).
  - **React.** `npm run generate:react` writes `packages/react/src/elements/<name>/` (`src/blocs/<name>/` for a block), `packages/react/src/testing/elements-table.ts`
    and the `exports` of `packages/react/package.json`. The pull request is not ready while
    `npm run generate:check -w @iatec/nephos-react` or `npm run test:react` fails (P147). The table is checked by the compiler: a
    property or an event of the element that the wrapper does not take fails `tsc`.
  - **Vue.** `npm run generate:vue` writes `packages/vue/src/elements/<name>/` (`src/blocs/<name>/` for a block), `packages/vue/src/testing/elements-table.ts`
    and the `exports` of `packages/vue/package.json`. An element that takes part in a form also gets its line in
    `packages/vue/scripts/v-model.json`, the table of its `v-model`, which is the package's own and shares nothing with the Angular one. The
    pull request is not ready while `npm run generate:check -w @iatec/nephos-vue` or `npm run test:vue` fails (P151). The table is checked by the
    compiler as in React, and `test:vue` fails when a form control of the Angular table has no `v-model`.
  - **Skills.** The references of the agent skills (`skills/*/references/`, P152) are generated from the sheets, the manifest and the token sources, so a
    change to a component, a block, a sheet (`fichas/`), `design.md` or a token regenerates them. `npm run generate:skills` writes them after `build:lib`, and
    `npm run generate:skills:check` proves nothing is left to generate; the pull request is not ready while the check fails, and the references are
    committed with the change that caused them. The hook `generate-wrappers` runs the generator too. The skills stay at the root of the repository
    and are not in `@iatec/nephos` (amendment of DSA-190): a consumer takes `skills/<name>/` from a clone at the tag of the version it uses
    (`docs/consuming.md`).
  - Never edit a generated folder or file by hand. If an element needs a service the package gives (a dialog, a toast, links drawn from
    data), the pull request also updates the provider of the package that owns it, and the three packages are kept equal (`npm run
    test:react` and `npm run test:vue` run the parity test against the Angular package).
- Components consume only semantic tokens; never literal values, `core/*` or
  `theme/*`.
- Use **Font Awesome Pro**. **Classic** is the default family: every content,
  action, state, feedback and direction icon. **Duotone is allowed only in
  structural navigation** — menu, sidebar, navigation group, shortcut and
  location indicator. Outside navigation, Duotone is forbidden: no button,
  field, feedback, validation, alert, table or destructive action. Never mix
  Duotone and Classic in the same navigation group. Light is the default style
  and Solid marks the active item; Thin and Sharp remain forbidden. The license key lives in an environment variable and
  **never** enters the repository.
- For each component, first derive the structural reference from Obra in
  Figma, configure it with Nephos tokens and obtain visual approval. Only then
  implement in the repository. The full order is in **The order of a
  component**, below, and is enforced by the verifier.
- While the licensing of Obra CE/shadcn is under validation, use it only as a
  visual and structural reference; never copy code, assets, tokens or
  components into Nephos deliverables.
- Record the date, owner, evidence source, changed decision and synchronized
  documents on completion.
- Two skills for whoever changes this repository live in `.kiro/skills/` (P155). `nephos-pr-proof` and `node scripts/pr-proof.mjs` say whether a change goes by push or by pull
  request and which proofs to run; `nephos-component-audit` and `node scripts/audit-component.mjs <tag>` audit a piece before its task goes to `in-review`. They help apply the
  rules of this file, and do not replace them: where they differ, this file wins and the script or the skill is fixed.
- Code is linted with Oxlint (P154). `npm run lint` exits 0, and, after the builds, `npm run lint:ratchet` reports no rule above `scripts/lint-baseline.json`. A new
  warning is fixed, and not added to the baseline; `// oxlint-disable-next-line <rule> -- <reason>` always says why, and a directive that disables nothing fails.
- Language: code (names, technical file names, comments, messages and test
  descriptions), sheets, the documentation of this repository and Storybook in
  English; Figma and the vault in Portuguese; commit, pull request and comment
  to reviewers in Portuguese. The only Portuguese in code is the dictionary of
  the interface texts of the proof app, `apps/angular-poc/src/app/core/messages/messages.pt-BR.ts` (P146). Contract keys, command-line flags, script names,
  files cited in commands recorded in `docs/operacao/` and public names do not
  change (P64 and its amendments, in `docs/decisoes-tecnicas.md`; contract
  keys in `DSA-15`). In a story, the title, name, export and anchor are also
  identifiers in English, and all visible text comes from `.storybook/i18n/`
  (Storybook naming item of P64).
  The proof is `npm run test:naming`, on every change that touches
  `packages/`, `stories/`, `.storybook/`, `scripts/` or the documentation; a new
  exception goes into `scripts/naming-exceptions.json` or into
  `scripts/language-exceptions.json` with its class, a new word goes into
  `scripts/naming-vocabulary.json`, and all three are reviewed in the PR.

## The order of a component

**Accepted Figma documentation → local code → final sheet → review and PR.**
It holds for every agent. Component code and sheets are written by Elvys or
Helielton and their agents; Claude in Figma takes only tokens. Who does each
step, and what to do when Indiane sends a component to code, is in
[`docs/operacao/component-handoff.md`](docs/operacao/component-handoff.md).
A **component task** is one that declares `owner: "elvys"` or
`owner: "helielton"` and a filled-in `piece` in
`docs/operacao/tarefas/<ID>.md`.

1. **Before any component code**, the documentation of the piece in the Figma
   `DS-IA-NEPHOS 5.0` must be **accepted by whoever accepts its level** —
   a component (`piece` `nph-<name>`) by Indiane; a block (`piece`
   `blocos/<name>`) by Thassila or Indiane — and recorded in the
   `figma-docs-accepted` gate, with `result: "passed"` and evidence in
   `docs/operacao/evidencias/<ID>/`. While the gate has not passed, the task
   stays `blocked` — it is not `ready` or `in-progress`, and no code
   starts.
2. **The evidence proves provenance**, not the taste of whoever accepted:
   `owner` in the list of the piece's level (the list is in
   `docs/operacao/README.md`, §5b; a `piece` with no known level fails),
   `external_origin` `internal-allowed` with the URL
   or the frame ID in Figma, `date`, `author` and `converted_decision` naming
   the **frame** and the **`COMPONENT_SET`**. Restricted Figma content is
   **not** copied into the evidence: what goes in is the converted decision.
3. **While the task is `ready` or `in-progress`, local code without a sheet
   is allowed.** A sheet required in the first commit becomes a form filled in
   blind; the contract of the piece comes out of practice.
4. **Before `in-review` and `done`**, the canonical sheet at
   `fichas/<piece>.md` must exist, built from `fichas/_modelo.md` — for a
   block, `fichas/blocos/<name>.md`.

The verifier enforces the three moments — `V30` the gate, `V31` the provenance
of the evidence, `V28` the sheet — `V28` and `V31` on every task, `V30` only on
tasks with `owner: "claude-code"`. Full contract in
[`docs/operacao/README.md`](docs/operacao/README.md), §2b and §5b.

## Prohibitions

- NEVER write a component with React, Vue, Angular, Svelte or another
  framework: a component is written only in Lit. A framework package
  (`packages/<framework>`, P144, P146) only adapts the custom elements to its
  platform (injection, forms, routes, the life cycle of overlays) and carries
  no markup, CSS or visual of its own; keyboard, focus and ARIA stay in the
  components and in `packages/behaviors`.
- NEVER use Tailwind or another utility CSS framework.
- NEVER install shadcn/ui, Radix or another component library. Obra is a
  visual and structural reference, not a code dependency.
- NEVER write literal color, spacing, radius, elevation, typography or motion
  values in component CSS.
- NEVER invent tokens, components, variants, states, combinations, progress
  metrics or product decisions.
- NEVER declare a branch, commit, Storybook, component or publication as
  existing without verifiable evidence in the repository.
- NEVER write component code before the `figma-docs-accepted` gate
  passes, nor take the task to `in-review` or `done` without the
  canonical sheet.

## Behaviors

Interaction behavior that more than one component needs (keyboard, focus,
selection, typeahead, ARIA wiring) lives once in `packages/behaviors`
(`@iatec/nephos-behaviors`, P145), private and bundled into `@iatec/nephos`.
Before writing or changing interaction code:

1. Read [`docs/behaviors.md`](docs/behaviors.md): the catalog, the rules and
   the components that already use each behavior. Use an existing behavior
   before writing a new one.
2. Search the pattern with `npx -y modern-web-guidance@latest search
   "<pattern>"` and apply the retrieved guide; check the result against the
   `wcag-audit-patterns` checklist and the WAI-ARIA pattern the catalog
   names.
3. A new behavior starts as a pure function in `src/core/`, with its test in
   the `node` project, before any binding or adapter.
4. A migration is identical: the existing tests of the component pass
   unchanged, and a difference between copies becomes an option, never a
   silent fix.

## Where the agent may write

| May write | Never writes |
|---|---|
| `packages/web-components/src/components/<name>/` — implementation, CSS, story and test of the piece (P03); `packages/web-components/src/blocs/<name>/` — the same four files of a block (P150) | `packages/web-components/src/tokens/generated/` — generated by `npm run build:tokens` |
| `packages/web-components/src/tokens/source/*.tokens.json` — only with evidence of reading Figma | `.npmrc` — local credential configuration, outside Git |
| `packages/web-components/src/styles/` and `packages/web-components/src/shared/` — P03 pattern; create only when the piece requires it | `storybook-static/` — build artifact |
| `fichas/<name>.md` — from `fichas/_modelo.md` | `.env` and variants — a secret never enters the repository |
| `.storybook/i18n/` — the language dictionaries, one `.json` file per language (`pt-BR.json`, `en.json`, `es.json`), gathered in `index.js` | `.claude/` and `.agents/` — local tools, ignored by Git |
| `scripts/` — generator and validations — and `packages/web-components/scripts/` with the package build configuration next to it (P75, P144), always by recorded decision | Any file outside this repository |
| `packages/web-components/src/a2ui/` — the A2UI feature (P157): `core/` over the root of `@a2ui/web_core`, `catalog/` with the adapter elements that render the Nephos pieces, `transports/`; the host `nph-a2ui-surface` is a component in `src/components/` | `lit`, the DOM or the universal layer of `@a2ui/web_core` inside `packages/web-components/src/a2ui/core/`: the core imports only the root of the library |
| `packages/behaviors/` — the private behaviors package: `src/core`, `src/dom` and `src/testing` (P145), with no `lit` in it; the Lit adapters are in `packages/web-components/src/components/controllers/` | `@floating-ui/dom` or any other library inside `packages/behaviors/src/core/`: the core is pure |
| `packages/angular/` — the hand-written code and tests of the Angular package (P146), with no markup, CSS or visual of its own; `packages/angular/scripts/` — its generator | `packages/angular/nph-*/` and `packages/angular/blocs/` — generated by `npm run generate:angular` (P146, P150); never edit by hand |
| `packages/react/` — the hand-written code and tests of the React package (P147), with no markup, CSS or visual of its own; `packages/react/scripts/` — its generator | `packages/react/src/elements/`, `packages/react/src/blocs/` and `packages/react/src/platform/breakpoints.ts` — generated by `npm run generate:react` (P147); never edit by hand |
| `packages/vue/` — the hand-written code and tests of the Vue package (P151), with no markup, CSS or visual of its own; `packages/vue/scripts/` — its generator and its `v-model.json` | `packages/vue/src/elements/`, `packages/vue/src/blocs/` and `packages/vue/src/platform/breakpoints.ts` — generated by `npm run generate:vue` (P151); never edit by hand |
| `apps/angular-poc/` — the private proof app (P146), never published; `apps/react-poc/` — the private React proof app (P147), never published; `apps/vue-poc/` — the private Vue proof app (P151), never published | `packages/web-components/src/shared/metadata/` — generated by `node scripts/verificar-operacao.mjs --gerar-metadata` (P63); never edit by hand |
| `skills/<name>/` — the hand-written files of an agent skill: `SKILL.md`, process, decision trees and framework binding; in `nephos-code-style` also `rules/`, `examples/` and `config/` (P152, amendment of DSA-202) | `skills/*/references/` — generated by `npm run generate:skills` from the sheets, the manifest and the token sources; never edit by hand (P152) |
| `.kiro/skills/<name>/` — the hand-written skills for whoever changes this repository: `SKILL.md`, `references/` and `evaluation/` (P155) | |
| `docs/` and `stories/` | |

Outside this list, stop and ask for authorization. Spreading files into a new
directory without a recorded decision is the same as inventing structure.

## Versions in use — look them up, do not assume

The model knows the version from its training, not the one in this
repository. Before using an API, check the version here and, when in doubt,
read the documentation for that version.

| Dependency | Version declared in `package.json` |
|---|---|
| `lit` | ^3.3.3 |
| `@fortawesome/pro-light-svg-icons` and `pro-solid-svg-icons` | 6.7.2 (pinned) |
| `storybook` and `@storybook/web-components-vite` | ^10.6.5 |
| `@storybook/addon-a11y` and `@storybook/addon-vitest` | ^10.6.5 |
| `style-dictionary` | ^5.5.2 |
| `vite` | ^8.2.2 |
| `vitest` and `@vitest/browser-playwright` | ^5.0.5 |
| `playwright` | ^1.62.1 |
| `react`, `react-dom`, `@types/react` and `@types/react-dom` (`devDependencies` of the root, for `packages/react`, P147) | ^19.3.1, ^19.3.1, ^19.3.4 and ^19.3.0 |
| `@lit/react` (`dependencies` of `packages/react`; also in the root `devDependencies`) | ^1.0.8 |
| `react-router` and `@vitejs/plugin-react` (`devDependencies` of the root, for `apps/react-poc`, P147) | ^7.18.8 and ^6.3.1 |
| `vue` (`devDependencies` of the root, for `packages/vue`; the peer of the package is `^3.5.0`, P151) | ^3.5.48 |
| `vue-router`, `@vitejs/plugin-vue` and `vue-tsc` (`devDependencies` of the root, for `apps/vue-poc`, P151) | ^5.7.6, ^6.1.2 and ^3.4.4 |
| `lexical` and the `@lexical/*` packages (`devDependencies`, bundled into `nph-rich-text-editor`) | ^0.53.0 |
| `d3-scale`, `d3-shape` and `d3-array` (`devDependencies`, bundled into `nph-chart`; types in `@types/d3-*`) | ^4.0.3, ^3.2.1 and ^3.2.5 |
| `@a2ui/web_core` (`devDependencies`, pinned, bundled into `@iatec/nephos/a2ui`, P157) | 0.19.1 |
| `typescript` | ~6.0 |
| `@angular/core`, `common`, `forms`, `router`, `cdk`, `platform-browser`, `compiler`, `compiler-cli`, `build` and `cli` (`devDependencies` of the root, for `packages/angular`, P146) | ^22.3.4; `build` and `cli` ^22.3.2 |
| `ng-packagr` | ^22.3.0 |
| `rxjs` and `tslib` (`devDependencies`, for `packages/angular`) | ^7.8.2 and ^2.9.1 |
| `@fontsource/noto-sans` and `@fontsource/ibm-plex-mono` | ^5.3.0 |
| `cspell` | ^10.4.0 |
| `oxlint` and `oxlint-tsgolint` (`devDependencies` of the root, pinned, P154) | 1.97.0 and 7.0.2009 |

Validated environment: Node 24.18.0 and npm 11.16.0. The package manager is
**npm**. When this table and `package.json` diverge, `package.json` wins — and
the table is wrong and must be corrected in the same PR.

## Current technical decisions

**P01, P02, P03, P17, P19, P20 and P21 are current decisions and must be
followed. Do not change, replace or reopen them without explaining the
technical conflict, recording a change proposal and requesting human
review.**

Status: *adopted and technically reviewed*; the adoption and the review of each
one are recorded in `docs/decisoes-tecnicas.md`. They hold for the current work.
P62 (`nph-label`, typography and dimensions) was also reviewed: P62.1, P62.2
and P62.3 as recorded; P62.4 was resolved by migrating the generator from `px`
to `rem` — **merged in PR #12**. **P62.5** keeps `core/radius` in `px`: do not
convert the radius. See `docs/decisoes-tecnicas.md`. A later change requires a
concrete technical conflict, a recorded proposal and a human decision.

In summary, and without replacing a reading of the note: open Shadow DOM
(P01); CSS custom properties as the public API and `::part` for internal
parts, with internal classes outside the contract (P02); component, CSS, story
and test together in `packages/web-components/src/components/<name>/` (P03); JSON as the source format
of the tokens and CSS custom properties as the generated format (P17);
`@storybook/web-components-vite` kept (P19); Style Dictionary v5 as the
generator, with `data-nph-brand` and `data-nph-color-scheme` as the public
theme contract (P20); and the technical plan for `nph-icon`, with the
component contract and the validation base (P21). The Azure Pipeline
`azure-pipelines.yml` (`docs/release.md`) builds, tests and publishes the
packages `@iatec/nephos`, `@iatec/nephos-angular`, `@iatec/nephos-react` and
`@iatec/nephos-vue`, in lockstep, to the private feed (P75, P146, P153); the Storybook has its own pipeline,
`azure-pipelines.storybook.yml`, which builds it on pull requests and
publishes it as the private Build artifact `files` on every merge into
`v/5.0.0` and on `v5.*` tags (P19). P144 makes the repository an npm
workspaces monorepo: the package `@iatec/nephos` lives in
`packages/web-components`, and every command runs from the root with the same
name as before (`npm run build:tokens`, `npm test`, `npm run build:lib`,
`node scripts/verificar-operacao.mjs`). A file written under the old `src/` at
the root fails `npm run build:tokens` and `npm run test:naming`. P145 adds
the private workspace `packages/behaviors` (`@iatec/nephos-behaviors`): pure
behavior in `src/core`, bound to the DOM in `src/dom`, bundled into the
published package and never part of its contract. The package has no `lit`: the
adapters of Lit live in `packages/web-components/src/components/controllers/`.
P146 adds the Angular package `@iatec/nephos-angular` (`packages/angular`) and
the private proof app `apps/angular-poc`: the package adapts the custom
elements to Angular and carries no markup, CSS or visual of its own, and its
directives are generated from the manifest and the source of the components.
P147 adds the React package `@iatec/nephos-react` (`packages/react`), published in lockstep since P153, and the proof app `apps/react-poc`: wrappers made
with `@lit/react`, generated by a generator of its own from the manifest and the source, the provider, the toast and dialog services and
the hooks of the platform.
P151 adds the Vue package `@iatec/nephos-vue` (`packages/vue`), published in lockstep since P153, and the proof app `apps/vue-poc`: wrappers made by a runtime of the
package, generated by a generator of its own from the manifest and the source, `v-model` from a table of its own, the plugin `createNephos`, the
overlay host, the toast and dialog services and the composables of the platform. Vue 3.5 and above only.
P152 records the agent skills: the source is `skills/<name>/` at the root, written in English, with the per-component, per-block and token content generated
from the sheets, the manifest and the token sources into `skills/*/references/` (never edited by hand); they stay at the root of the repository and are not
inside `@iatec/nephos` (amendment of DSA-190), with no package of their own. The generator and the skills themselves are DSA-181 to DSA-191. The skill
`nephos-code-style` (amendment of DSA-202) is written by hand and ships the configuration of Oxfmt and Oxlint for a project that uses Nephos. Oxlint also runs on this
repository (P154), with its own `.oxlintrc.json` and the count of its warnings in `scripts/lint-baseline.json`; Oxfmt does not: it is not a dependency here and formats none of its code.
P157 adds the A2UI feature to `@iatec/nephos`: the official `@a2ui/web_core`, pinned (0.19.1) and bundled as `lexical` and `d3` are, carries the v1.0 protocol; the repository implements the Nephos catalog (one adapter element per catalog entry), the host
`nph-a2ui-surface`, the transports, the trust profiles and the URL policy, in `packages/web-components/src/a2ui/`, exported as `./a2ui` and `./a2ui/transports/*`. v1.0 only. The
Angular, React and Vue packages import that entry and host the surface in the idiom of their framework, with no markup of their own.

The technical tokens live in `packages/web-components/src/tokens/source/*.tokens.json`, in the layers
`core`, `theme` and `semantic`, with the generated CSS in
`packages/web-components/src/tokens/generated/tokens.css`: **never edit the generated CSS**. The
first components merged, with stories and tests, were `nph-icon` (PR #6),
`nph-label` (PR #10), `nph-tooltip` (PR #51), `nph-spinner`, `nph-separator`
and `nph-kbd` (PR #54), `nph-badge` and `nph-button` (PR #56),
`nph-skeleton` (PR #85), `nph-togglebutton` (PR #87), `nph-avatar`
(PR #90) and `nph-toggle-group` (PR #92). That is history, not the current
list: the source of what is implemented is `packages/web-components/src/components/`
for the components and `packages/web-components/src/blocs/` for the blocks, on
`v/5.0.0`, and a piece with no directory there is not implemented. The component
sheets are canonical at `fichas/<name>.md`, with the template at
`fichas/_modelo.md`, since PR #13. **Public publishing remains out of
scope**: the Azure Pipelines publish the packages only to a private feed (P75)
and the Storybook only as a private artifact (P19). The note records, in each
decision, what was left out of scope.
P17 also fixes the canonical source by responsibility: Figma is the visual
source, `design.md` is the human and agentic contract, the JSON is the
technical source of audited values and the CSS is generated from the JSON,
never edited by hand. Facing a gap, stop and record the blocker.
