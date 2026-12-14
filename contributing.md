# How to contribute

## Branch

During v5, create each task branch from `origin/v/5.0.0`, using one of the
prefixes below followed by a short description in kebab-case:

- `feat/` for a feature or component;
- `fix/` for a fix;
- `docs/` for documentation;
- `chore/` for maintenance with no product change.

Example: `docs/pe01-pe03-contrib-p625`.

## Commit and pull request

Use `type(scope): short summary` when there is a scope; omit the parentheses
when they do not help to understand the change. The types follow the branch
prefixes: `feat`, `fix`, `docs` and `chore`.

Every v5 pull request has `v/5.0.0` as its target branch. What goes by direct
push to that branch and what requires a pull request follows the risk
yardstick in `AGENTS.md`, under "Branch and pull request flow — v5": task
record, token, text fix and record of an already approved decision go
directly, with the proof passing; code, scripts, Storybook, dependency, rule,
sheet and new technical decision go through a pull request.

The pull request title repeats the title of the main commit. The description
states:

1. the goal and the limit of the batch;
2. the files changed;
3. the commands executed and the result;
4. the evidence needed for review;
5. the remaining blocker, if any.

## Ritual

When the change requires a pull request, put the independent and
already-validated items in the same PR, with one commit per item. Commit when
you reach a state that works, not at the end of the day. A visual change
includes a verifiable comparison; a code change includes the applicable tests and a passing `npm run lint`.

Whoever executes prepares the branch, the commits and the pull request.
Copilot reviews and Elvys or Helielton merges, under the pull request rules
in `AGENTS.md`; neither the review nor the merge transfers the drafting of the
content or product decisions.

## Generated files
A change to a component, a block, a sheet in `fichas/`, `design.md` or a token
source regenerates what is derived from it, and the generated files are committed
with the change that caused them:
- `npm run generate:wrappers` writes the Angular, React and Vue wrappers
  (`packages/angular`, `packages/react`, `packages/vue`);
- `npm run generate:skills` writes the references of the agent skills
  (`skills/*/references/`).

`npm run generate:wrappers:check` and `npm run generate:skills:check` prove
nothing is left to generate; the pull request is not ready while either fails.
The agent hook `generate-wrappers` in `.kiro/hooks` runs both when such a file
changes. Never edit a generated file by hand. The skills are in `skills/` at the
root of the repository and are not in the published package; a consumer takes
them from a clone, as `docs/consuming.md` explains.
