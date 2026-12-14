```json
{
  "task": "DSA-198",
  "gate": "first-publication",
  "date": "2026-12-11",
  "owner": "helielton",
  "command": "npm view @iatec/nephos dist-tags; npm view @iatec/nephos-angular dist-tags; npm view @iatec/nephos-react dist-tags; npm view @iatec/nephos-vue dist-tags (registry https://sda-iatec.pkgs.visualstudio.com/_packaging/IATec.Community/npm/registry/)",
  "exit_code": 0,
  "sha": "06e575c2cdd37d9ed8bb979d7b2aa57f7319515a",
  "external_origin": null
}
```

# Evidence — DSA-198, gate `first-publication`

The first release candidate of `@iatec/nephos-react` and `@iatec/nephos-vue` is `5.0.0-rc.6`, and the four packages are at `5.0.0-rc.7` in the IATec.Community feed. The task named `rc.5`; the feed moved on before the task was closed, so the gate is proved with `rc.6` (first publication) and `rc.7` (current).

## Runs of the pipeline `iatecbr.IATec.Nephos`

| Tag | Run | Commit | Result | Artifact |
|---|---|---|---|---|
| `v5.0.0-rc.6` | 656314 | `b8414cfc` (merge of PR #320, `npm run version:rc`) | succeeded, finished 2026-12-09T17:21:41Z | `npm-package` |
| `v5.0.0-rc.7` | 659123 | `06e575c2` (merge of PR #332, `npm run version:rc`) | Build, Test and Publish succeeded, finished 2026-12-11T12:38:43Z | `npm-package` |

Build fails when the artifact `npm-package` does not hold exactly four tarballs (`docs/release.md`), so a succeeded run proves the four. The Storybook pipeline also succeeded on both tags.

## The feed, read on 2026-12-11

| Package | `rc` | `latest` | Versions | Published at `rc.6` | Published at `rc.7` |
|---|---|---|---|---|---|
| `@iatec/nephos` | 5.0.0-rc.7 | 5.0.0-rc.1 | rc.1, rc.2, rc.3, rc.4, rc.6, rc.7 | 2026-12-09T17:21:17Z | 2026-12-11T12:38:16Z |
| `@iatec/nephos-angular` | 5.0.0-rc.7 | 5.0.0-rc.6 | rc.6, rc.7 | 2026-12-09T17:21:22Z | 2026-12-11T12:38:21Z |
| `@iatec/nephos-react` | 5.0.0-rc.7 | 5.0.0-rc.6 | rc.6, rc.7 | 2026-12-09T17:21:27Z | 2026-12-11T12:38:25Z |
| `@iatec/nephos-vue` | 5.0.0-rc.7 | 5.0.0-rc.6 | rc.6, rc.7 | 2026-12-09T17:21:32Z | 2026-12-11T12:38:30Z |

As expected (P75, annotation of 07/11/2026), each framework package took `latest` on its first version, `rc.6`; later versions go only to `rc`. The result is recorded in `docs/release.md`.

## Not proved by this evidence

The manual run with `publish` false that the gate named was not made: the two tag runs above built, tested and packed the four tarballs before publishing them, which covers what that run would prove. No install in a scratch project was recorded.
