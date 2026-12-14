```json
{
  "task": "DSA-202",
  "gate": "examples-pass-the-configuration",
  "date": "2026-12-10",
  "owner": "helielton",
  "command": "oxfmt --check; oxlint; tsc -p . (React) or vue-tsc --noEmit -p . (Vue) or ngc --noEmit -p tsconfig.json (Angular), in a scratch project per framework built from the code blocks of skills/nephos-code-style/examples/<framework>.md and the files of skills/nephos-code-style/config/",
  "exit_code": 0,
  "sha": "0619d129956ca356d37779fbfdffff988c0ad857",
  "external_origin": null
}
```
# Evidence — DSA-202, gate `examples-pass-the-configuration`
Run on 2026-12-10, on the working tree over `0619d129` (the skill was not committed yet), with Node v24.16.0, `oxfmt` 0.82.0, `oxlint` 1.97.0 and `oxlint-tsgolint` 7.0.2009. For each framework, the code blocks of the page of `examples/` were written to a scratch project with the shipped `.oxfmtrc.json`, `.oxlintrc.json` and `tsconfig.base.json`, resolved against the workspace packages of this repository (`@iatec/nephos`, `@iatec/nephos-react`, `@iatec/nephos-vue` and the output of `@iatec/nephos-angular`). Oxlint ran with its type-aware rules. The scratch project is deleted; nothing of it is in the repository.
| Framework | `oxfmt --check` | `oxlint` | Type check |
|---|---|---|---|
| React | exit 0 | exit 0 | `tsc -p .`, exit 0 |
| Vue | exit 0 | exit 0 | `vue-tsc --noEmit -p .`, exit 0 |
| Angular | exit 0 | exit 0 | `ngc --noEmit -p tsconfig.json` with `strictTemplates`, exit 0 |
In an earlier run of the same code, the type checks were also run with a wrong `severity` on the button in each framework, and each failed with `TS2322`, so they do read the Nephos types. The review of the skill in a clean context (a second agent that ran the shipped configuration against idiomatic and bad code) found thirteen problems, all fixed before this run; the pull request description lists them.
Not proved by this evidence: that an agent that reads the skill writes code that passes. There is no evaluation group for it (P152, amendment of DSA-202, out of scope).
