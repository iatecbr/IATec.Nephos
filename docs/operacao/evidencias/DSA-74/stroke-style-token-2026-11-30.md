```json
{
  "task": "DSA-74",
  "gate": "stroke-style-token",
  "date": "2026-11-30",
  "owner": "elvys",
  "command": "npm run build:tokens && npm run test:tokens",
  "exit_code": 0,
  "sha": "9ce6bf28",
  "external_origin": null
}
```
# DSA-74 — `stroke-style-token`
The build accepts the `strokeStyle` type (step 1, 2026-11-27) and the two tokens are in the source (step 2, 2026-11-29). Step 3, done on 2026-11-30: the drop zone of `nph-file-upload` reads `var(--nph-file-upload-border-style)` instead of the literal `dashed`.
## Command
```text
npm run build:tokens && npm run test:tokens
```
## Output
`tokens.css` writes `--nph-core-border-style-dashed: dashed;` and `--nph-file-upload-border-style: var(--nph-core-border-style-dashed);`. `npm run test:tokens`: 41 checks, all passed.
## Other proofs
`npx vitest run src/components/nph-file-upload` (5 files, 263 tests passed; the zone still computes `border-top-style: dashed` in every state), `npm run typecheck`, `npm run test:naming`, `npm run test:i18n`, `node scripts/verificar-operacao.mjs` and `git diff --check` exit 0.
