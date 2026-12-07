```json
{
  "task": "DSA-175",
  "gate": "review-and-merge",
  "date": "2026-12-07",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 8861df6b origin/v/5.0.0",
  "exit_code": 0,
  "sha": "e1d97aa7",
  "external_origin": null
}
```
# DSA-175 — PR 294 merged, 2026-12-07

Pull request #294 (`feat/dsa-175-form-section`, head `8861df6b`) was merged into `v/5.0.0` by helifiora on 2026-12-07 at 12:25 UTC,
in `e1d97aa7`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0), and the tree of the merge is the tree of the head.

## What it delivered
The block `nph-form-section` in `packages/web-components/src/blocs/nph-form-section/` (element, CSS, demo, stories and test), its Angular
and React wrappers (generated), the three dictionaries of `.storybook/i18n`, and the spec `fichas/blocos/form-section.md` with the four
block additions, with the count of `fichas/blocos/README.md`. `requires` names no Nephos component, so no component spec and no Metadata
changed.

## What stays open
DP-FS1, DP-FS3, DP-FS4, DP-FS5 and DP-FS6 are not answered, so the merge is not taken as an answer to any of them. The code follows each
recommendation: the title is `role="heading"` with `aria-level` 2 to 6, default 2 (DP-FS1); the section takes the width of the column
(DP-FS4); the interface is `heading`, `heading-level` and one default slot, with no event (DP-FS5); the block draws no notice (DP-FS6).
The debt of DP-FS2 stays: the two gaps read `--nph-core-space-600` until the token `form-section/gap` enters from Figma. The block also
stretches each item of the slot to its width with `::slotted(*) { inline-size: auto; }`, because `nph-field` keeps `layout/field-width`
unless its container stretches it (`fichas/nph-field.md`, D6).

## The proofs on the merge commit
Run from the root on `e1d97aa7`, the merge of PR 294:
- `npx vitest run` (all projects): 291 files, 12221 tests, one failure outside this task: `nph-sidebar.test.ts`, the arrow of the first
  level group turning in the duration of the block (DSA-76 D-2), a timing test that passed three times out of three alone (128 tests).
- `npm run test:angular`: 510 tests in the Angular package and 224 in the proof app, no failure.
- `npm run test:react`: 258 tests, no failure.
- `npm run test:package`: 4608 checks, 79 components. `npm run pack:check`: exit 0.
- `npm run generate:wrappers:check`: Angular 83 files and React 82 files up to date.
- `npm run typecheck`, `npm run test:i18n`, `npm run test:naming` and `node scripts/verificar-operacao.mjs`: exit 0.
- `npm run test:spelling`: exit 1, four words outside this task (`Canva`, `Jotform` and `Documenso` in DSA-172 to DSA-174), which pull
  request #293 adds to the dictionary; it was still open at this record.

## Review
The pull request had no review and no comment: the Copilot review was requested on the head and did not arrive (no review thread to
answer).
