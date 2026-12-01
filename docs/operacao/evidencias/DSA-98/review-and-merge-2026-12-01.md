```json
{
  "task": "DSA-98",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helifiora",
  "command": "git merge-base --is-ancestor e8af48544ec50fcad479fd70c65c86a6cd90db46 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "1fd95ff0894e163a3f475d7fdb8c46429360a3bc",
  "external_origin": null
}
```
# DSA-98 — `review-and-merge`
PR #205 (`feat/dsa-98-bloco-panel-menu-collapsible`) built the block of the panel menu on the `nph-collapsible`
part. It was merged on 2026-11-26 (17:04:46Z), at commit `325b4348`, by `helifiora`. The PR head, `e8af485`, is an
ancestor of the tip of the integration branch. The GitHub API lists no review and no comment on PR #205, so there
is no Copilot review to cite; this record states that gap and does not fill it.
The two tokens `panel-menu/expand-duration` and `panel-menu/expand-easing` left the token source on 2026-11-29
(item 6 of the task, pushed straight to `v/5.0.0`).
## How blocker B2 closed
B2 was the `--nph-sidebar-item-radius` name that the contract test of `nph-sidebar` still listed after DSA-126.
PR #235 (`fix/sidebar-token-contract`, head `5e4556a`) took the old corner of the flyout option out of the test
contract. It was merged on 2026-12-01 (14:24:40Z), at commit `ff1c16f6`, by `helifiora`, and `5e4556a` is an
ancestor of the tip of `v/5.0.0`.
## Command
```text
git merge-base --is-ancestor e8af48544ec50fcad479fd70c65c86a6cd90db46 origin/v/5.0.0
```
## Output
No output. Exit code `0`. Checked against `origin/v/5.0.0` at `1fd95ff0894e163a3f475d7fdb8c46429360a3bc`.
## Proof run on 2026-12-01
Run on `1fd95ff`, the tip of `v/5.0.0`:
| Command | Result |
|---|---|
| `npx vitest run packages/web-components/src/components/nph-sidebar/nph-sidebar.test.ts` | exit 0; 128 of 128 tests pass, the `token contract` block included |
| `grep -rn "panel-menu/expand"` in `packages/web-components/src/`, `fichas/`, `.storybook/`, `docs/decisoes-tecnicas.md` and `design.md` | no match |
The only `panel-menu-expand` text left is the test assertion that the CSS does not contain it
(`nph-sidebar.test.ts`, line 1813).
The Figma side (removal of the variables `5951:2614` and `5951:2615`) is the design owner's and is not proved
here.
