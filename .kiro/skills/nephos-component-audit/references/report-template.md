# Report of the audit of a piece

Write the report in the language of the person who asked. Keep the tags, the codes and the paths as they are. Fill every part; a part with nothing to say says `none`.

```markdown
# Audit of <tag> (<component or block>)

**Sources read:** the sheet, the source, the CSS, the test and the story, with their paths; the rules and the catalog consulted.
**Script:** `node scripts/audit-component.mjs <tag>`: <n> violation(s), <n> check(s), exceptions applied: <list or none>.

## Findings

| # | Severity | Where | What | Rule or sheet |
|---|---|---|---|---|
| 1 | blocker | `path:line` | what is wrong, in one sentence | rule 3 of design.md, A24 |

## Checks of the script, answered

| Code | Answer |
|---|---|
| `css-outline-none` | where the focus is drawn, or that it is not |

## Not verified

What the audit did not look at, and why (no browser, no access to Figma, a rule outside the repository).

## Questions for the owners

A gap in the sheet or in the rules, with who decides: Indiane (visual, documentation), Elvys or Helielton (code).
```

Rules of the report:

- A finding has a path and a line, and the rule or the line of the sheet that it breaks. Without both it is a note.
- Order the findings by severity, then by path.
- Do not propose a patch inside the report. Say what is wrong and where the right thing is written.
- Do not report as a finding what the script reports as an applied exception.
