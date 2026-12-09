```json
{
  "task": "DSA-193",
  "gate": "review-and-merge",
  "date": "2026-12-09",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 39052ac9 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "3085630c",
  "external_origin": null
}
```
# DSA-193 — PR 322 merged, 2026-12-09
Pull request #322 (`feat/dsa-193-sidebar-search-compact`, head `39052ac9`) was merged into `v/5.0.0` on 2026-12-09 in `3085630c`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What it delivered
The search of `nph-sidebar` renders `nph-input` with `size="compact"`, takes `sidebar/panel-background` as its background (`sidebar/panel-background-brand` on the brand panel) and the default `input/border`; `nph-sidebar.css`, the tests, the spec, the metadata, the Storybook texts and the nph-sidebar record of `docs/decisoes-tecnicas.md` no longer read `sidebar/search-background` or `sidebar/search-border`.
## What stays open
The tokens `sidebar.search-background` and `sidebar.search-border` are still in `semantic.tokens.json`, `tokens.css` and `skills/nephos-design-contract/references/tokens/sidebar.md`. They leave in a token-only direct push after this record (task DSA-193, "What changes in the code").
## The proofs
Run from the root on the branch head before the merge: the tests of the piece, `typecheck`, `test:i18n`, `test:naming`, `test:operacao`, `test:tokens`, `generate:skills:check` and `generate:wrappers:check`, plus `test:angular`, `test:react` and `test:vue` for the block. No Copilot review is recorded in this file.
