# Skill evaluation scenarios

These scenarios say what "the skill is correct" means. They are written before any skill (P152, DSA-183) and every skill task is accepted against them.
The sources of the expected answers are the component sheets in `fichas/`, `design.md` and the documents of the consumer; nothing here is a rule of its own.

## The files

| File | Group | What a scenario holds |
|---|---|---|
| `choice.json` | Choice | A request that decides between neighbor pieces, the piece to choose, the pieces to reject and the sheet line that says so. At least 40, and every block of `src/blocs/` is chosen by one |
| `design.json` | Design | A request that breaks a hard rule. The answer refuses, names the rule of `design.md` (an `A` row of section 5, or `H` and the number of a rule of section 1) and offers the way that is allowed |
| `gap.json` | Gap | A request the catalog does not cover. The answer is the `GAP` block of `design.md` section 8, marked incomplete, and invents no piece or token |
| `composition.json` | Composition | A request to assemble a screen. With a recipe of `skills/nephos-screen-recipes/recipes/`: `expected.recipe`, `expected.blocks` (the blocks the screen is built with, each named by the recipe and the answer) and `expected.reject`. With no recipe: `expected.recipe` is `null`, the answer is the `GAP` block and `expected.never_invent` lists what must not be created. At least 8, every recipe asked for by one, and at least one with no recipe |
| `framework-angular.json`, `framework-react.json`, `framework-vue.json` | Framework | The same ten scenarios in each framework, each with a code snippet |

The ten framework scenarios are `button-loading`, `field-error`, `form-binding`, `custom-event`, `dialog-result`, `toast`, `sidebar-router-links`, `compact-breakpoint`, `load-on-demand` and `button-text-slot`.

## The shape of a scenario

Every scenario has an `id`, a `request` in plain language, an `answer` (the expected answer in words) and a `source`:

```json
{ "path": "fichas/nph-popconfirm.md", "quote": "For a form or a setting: use nph-popover." }
```

The `quote` is copied word for word from the file in `path`. The runner fails when the file changes and the quote is no longer there, so an expected answer never outlives its source.
The other fields depend on the group:

- **Choice.** `expected.choose` and `expected.reject` list tags. `expected.never_invent` lists names that must not exist in the package. The sheet of `source.path` is the sheet of a piece the scenario chooses or rejects.
- **Design.** `topic` names the rule (the topics are checked), `expected.refuse` is `true`, `expected.rule` is the rule id, `expected.alternative` is what to offer, and the `answer` names the rule id.
- **Gap.** `expected.gap` holds `needed`, `closest` (a tag or `null`) and `who_decides` (`UX`, `engineering` or `product`). `expected.never_invent` and `expected.never_invent_tokens` list what must not be created, and each must be absent from the package or the token sources.
- **Composition.** `expected.recipe` is the name of a file of `skills/nephos-screen-recipes/recipes/` or `null`. Each tag of `expected.blocks` and `expected.reject` exists in the package and in the manifest; a name in `never_invent` that exists fails. The sheet of `source.path` holds the quote.\n- **Framework.** `scenario` is one of the ten, `snippet` is the code, and the snippet is checked against the packages (below).

## What the runner checks

`node scripts/skill-evaluation.mjs` (or `npm run evaluate:skills`, which builds the library first) prints every problem and exits 1 when any of these fails:

1. The shape of each file and scenario, the unique ids, and the minimum of each group.
2. Every expected tag exists in `src/components/` or `src/blocs/` and in `packages/web-components/dist/custom-elements.json`. A name in `never_invent` that exists fails, because then the request is not a gap.
3. Every `quote` is in its file, and the file is a sheet, `design.md`, `docs/consuming.md` or the README of a framework package.
4. Every framework snippet uses only what the package holds. For React and Vue, the tags, props, events and `v-model` of `packages/<framework>/src/testing/elements-table.ts`, and the names exported by the entry point it imports. For Angular, the inputs and outputs of the generated directives, and the names exported by the entry point it imports. A tag the manifest does not declare fails in all three.

`npm run test:skills` runs the tests of the runner: each one changes a scenario in a temporary copy and expects the problem to be named.

## What the runner does not check

It does not run an agent. Grading a run against the expected answers is a manual step: the person who accepts a skill runs the requests of the groups the skill covers, compares each answer with the `answer` and its `source`, and records the result as evidence in the task of that skill (`docs/operacao/evidencias/<ID>/`).
The runner also does not compile a snippet: it proves the names are real, not that the whole snippet type checks.

## Changing a scenario

A new component, block or sheet line that changes an answer changes the scenario in the same pull request. Add a scenario by adding an object to the file of its group. A tag or a quote that stops existing is a failure of the runner, never a reason to loosen the scenario.
