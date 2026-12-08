```json
{
  "task": "DSA-197",
  "gate": "review-and-merge",
  "date": "2026-12-08",
  "owner": "helielton",
  "command": "npm run version:check; node scripts/version-lockstep.mjs --self-test; npm run pack:check -w @iatec/nephos-react; npm run pack:check -w @iatec/nephos-vue; npm run generate:skills:check; node scripts/verificar-operacao.mjs; npm run test:naming; npm run test:i18n; npm run test:spelling",
  "exit_code": 0,
  "sha": "36f994cbf200473319264387a454d9e2b07b8c39",
  "external_origin": null
}
```
# Evidence — DSA-197, gate `review-and-merge`
Pull request #315 merged into `v/5.0.0` on 2026-12-08T16:00:22Z, merge commit `36f994cbf200473319264387a454d9e2b07b8c39`. P153 is in the base. On that commit, with a clean working tree, the nine commands above exit 0 and leave the tree clean: the four packages are at one version with an exact peer, and publint and attw pass for `@iatec/nephos-react` and `@iatec/nephos-vue`.

Not proved by this evidence, and moved to `DSA-198`: a run of the pipeline with `publish` false that leaves four tarballs in the artifact, the first publication of the two packages, and the `dist-tags` check in the feed. The pipeline file was changed and merged without having run on the agent pool yet; the pull request checks are the only run it had.
