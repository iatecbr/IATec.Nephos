```json
{
  "task": "DSA-179",
  "gate": "review-and-merge",
  "date": "2026-12-08",
  "owner": "helielton",
  "command": "npm run generate:wrappers:check; npm run build:vue; npm run test:vue; npm run build -w @iatec/nephos-vue-poc; npm run test:react; npm run test:angular; npm test; npm run typecheck; npm run test:naming; npm run test:spelling; npm run test:i18n; node scripts/verificar-operacao.mjs; git diff --check",
  "exit_code": 0,
  "sha": "55515c16e7c9c2cf9e36aa95ca463f8d340954ed",
  "external_origin": null
}
```

# Evidence — DSA-179, gate `review-and-merge`

Pull request #303 merged into `v/5.0.0` on 2026-12-08T10:52:27Z, merge commit `55515c16e7c9c2cf9e36aa95ca463f8d340954ed`. Every command below ran from the root on that commit, with a clean working tree.

## Result of each command

```
generate-wrappers-check exit=0
build-vue exit=0
test-vue exit=0
build-vue-poc exit=0
test-react exit=0
test-angular exit=0
typecheck exit=0
naming exit=0
spelling exit=0
i18n exit=0
operacao exit=0
diffcheck exit=0
npm-test exit=0
```

## Counts, from the output

- `npm test`: 307 passed (307); 12787 passed (12787).
- `npm run test:vue`: parity test 19 passed, 0 failed; wrappers, composables and services 318 passed, 71 skipped. The 71 are the elements with no `v-model` model, skipped on purpose by `it.skipIf(entry.models.length === 0)` in `packages/vue/src/all-elements.test.ts`.
- `npm run test:react`: 282 passed.
- `npm run test:angular`: 76 and 17 passed, 0 failed.

## Output of the generator check

```
npm notice run @iatec/nephos-angular@5.0.0-rc.4 generate:check
npm notice run node scripts/generate.mjs --check
generate:angular: 91 file(s) up to date.
npm notice run @iatec/nephos-react@5.0.0-rc.4 generate:check
npm notice run node scripts/generate.mjs --check
generate:react: 90 file(s) up to date.
npm notice run @iatec/nephos-vue@5.0.0-rc.4 generate:check
npm notice run node scripts/generate.mjs --check
generate:vue: 90 file(s) up to date.
```

## Output of the operation check

```
176 task(s) checked.
OK: schema, states, dependencies, gates, evidence, context and spec check out.
```
