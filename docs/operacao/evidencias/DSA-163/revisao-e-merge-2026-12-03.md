```json
{
  "task": "DSA-163",
  "gate": "review-and-merge",
  "date": "2026-12-03",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 28889f0abb0250ed19941ac68d0a26a6044f263c origin/v/5.0.0",
  "exit_code": 0,
  "sha": "54c97ce857f4b3c038d30eb5097d16d2b0c58817",
  "external_origin": null
}
```
# DSA-163 — `review-and-merge`

PR #279 was merged into `v/5.0.0` on 03-12-2026. Merge commit `54c97ce8` contains commit
`28889f0a`, which brought the `nph-app-launcher` element, its stories, test, wrappers, the spec
`fichas/blocos/app-launcher.md` and the move of the blocks to `src/blocs` (P150).

## Command

```text
git merge-base --is-ancestor 28889f0abb0250ed19941ac68d0a26a6044f263c origin/v/5.0.0
```

## Output

No output. Exit code `0`: the DSA-163 commit is an ancestor of the tip of `v/5.0.0`.

## Left open

M-PD1 to M-PD18 keep the provisional behavior of the task; M-PD18 (light DOM) stays open for Helielton.
