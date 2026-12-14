---
name: nephos-component-audit
description: Audits a Nephos component or block (an nph- tag) against the rules of the repository and writes a report with severity and file and line, without changing anything. A script finds what a pattern can see (files, sheet, wrappers, literal values, core tokens); the skill adds the judgment of accessibility, keyboard behavior, API and neighbors. Use when asked to audit, review or check a component, before a component task goes to in-review, or when asked whether a component follows design.md, its sheet, WCAG or docs/behaviors.md.
---
# Nephos: audit of a component or a block

This skill is for whoever builds or reviews a piece in `packages/web-components/src/components/` or `src/blocs/`. It is read-only: it reports and edits nothing, not the component, the sheet, a wrapper or a skill. A fix is a pull request that someone asks for.

Say what is true and cite where. A statement without a file and a line, or a rule of `design.md` or a line of the sheet, is not a finding. Where the sheet is silent, say so; do not fill the gap (`AGENTS.md`: never invent tokens, variants, states or product decisions).

## Workflow

Copy this list and check each item off:

- [ ] 1. Read the piece: `fichas/<tag>.md` (a block: `fichas/blocos/<name>.md`), the source, the CSS, the test and the story.
- [ ] 2. Run the script: `node scripts/audit-component.mjs <tag>`.
- [ ] 3. Judge each check of the script (table below).
- [ ] 4. Go through [references/checklist.md](references/checklist.md): accessibility, keyboard and focus, API and neighbors, states and tests.
- [ ] 5. Write the report with [references/report-template.md](references/report-template.md).

## 1. The script

`node scripts/audit-component.mjs <tag>` prints violations, which fail the audit, and checks, which a pattern cannot judge. It exits 1 on a violation. `--all` runs every piece, and `--json` gives the findings as data. A violation that a decision allows is in `scripts/audit-component-exceptions.json`, with its reason; the output says when one was applied.

A violation is always a finding: a file of P03 that is missing, a sheet that is missing, unreadable or incomplete, a wrapper that is missing, a literal color, spacing, radius or type value, a core or theme token in the CSS. Do not weigh it, report it, with the rule that it breaks.

## 2. The checks

| Code | The question to answer |
|---|---|
| `css-outline-none` | Where is the visible focus drawn in its place (rule 6, A7)? |
| `css-motion-without-reduced-motion` | Does the motion stop or shorten with `prefers-reduced-motion`? |
| `css-unknown-property` | Is the property a typo, or one that a parent gives? Is it in the sheet? |
| `keyboard-by-hand` | Which behavior of `docs/behaviors.md` covers it, and why is it written in the component? |
| `story-missing` | Is the piece shown in the story of its parent? If not, a story is missing. |
| `sheet-drift-properties`, `sheet-drift-events` | Which one is right, the source or the sheet? A child piece of the same sheet explains some. |
| `sheet-drift-tokens` | Is the token in the sheet a dead one, or is the CSS using a token the sheet forgot? |

A check is never a violation until the question has an answer. Write the answer in the report.

## 3. Severity

| Severity | Use it for |
|---|---|
| blocker | a hard rule broken (rules 1 to 8 of `design.md`), an accessibility failure a person meets, a deliverable the rule asks for and is missing |
| major | a sheet that disagrees with the code in a way a consumer would meet, a behavior written again that the catalog already has |
| minor | a check answered as a real gap with little effect |
| note | an observation, or a question for the owners |

## What the audit does not do

- It does not run `generate:*` commands: they write files.
- It does not decide a product question. A gap goes to the owner as a question: Indiane for the visual and the documentation, Elvys or Helielton for the code.
- It does not repeat what the generator checks of the skills and the wrappers. `npm run generate:wrappers:check` and `npm run generate:skills:check` say if a generated file is stale.
