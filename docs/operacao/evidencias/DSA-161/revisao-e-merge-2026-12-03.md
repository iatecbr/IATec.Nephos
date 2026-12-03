```json
{
  "task": "DSA-161",
  "gate": "review-and-merge",
  "date": "2026-12-03",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor fd56bbfc46cfd4b4a6d09e973abd08eb8d300a4f origin/v/5.0.0",
  "exit_code": 0,
  "sha": "c0a4c1d8c8c00d26d2102520483e2ba73f67f43d",
  "external_origin": null
}
```
# DSA-161 — `review-and-merge`

PR #276 was merged into `v/5.0.0` on 03-12-2026. Merge commit `c0a4c1d8` contains commit
`fd56bbfc`, which brought the `nph-empty-and-loading-states` element, its stories, test, wrappers and the spec
`fichas/blocos/empty-and-loading-states.md`.

## Command

```text
git merge-base --is-ancestor fd56bbfc46cfd4b4a6d09e973abd08eb8d300a4f origin/v/5.0.0
```

## Output

No output. Exit code `0`: the DSA-161 commit is an ancestor of the tip of `v/5.0.0`.

## Left open

The pending decisions of the task keep the provisional behavior recorded in it.
