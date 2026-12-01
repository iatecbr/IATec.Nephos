```json
{
  "task": "DSA-140",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "npm run typecheck",
  "exit_code": 0,
  "sha": "e3f0cbb7",
  "external_origin": null
}
```
# DSA-140 — TypeScript 6.0 at the root, 2026-12-01
Recorded by Kiro, the agent Helielton operates, on branch `chore/typescript-6-root` over `origin/v/5.0.0`, pull request 237.
Environment: Node 24.16.0 and npm 12.0.2 (the validated environment is Node 24.18.0 and npm 11.16.0).
## What changed
`typescript` at the root moved from `^5.9.3` to `~6.0` and resolves to 6.0.3. `npm ls typescript` shows one root version;
the CEM analyzer keeps 5.4.5 and `@arethetypeswrong/cli` keeps 5.6.1-rc. The version table of `AGENTS.md` follows. The three
tsconfig files compile with no `ignoreDeprecations`, and `import './nph-label.css'` raised no error under the new
`noUncheckedSideEffectImports` default.
## The one defect found
`scripts/test-naming.mjs` built its set of CSS properties from `interface CSSStyleDeclaration` in `lib.dom.d.ts`. In
TypeScript 6.0 the properties are in `CSSStyleProperties` (which extends `CSSStyleDeclarationBase`), so the set came out empty
and the self-test failed 15 cases ("stylesheet in a string"). The read now joins the three interfaces and throws when it finds
no property. After it, the self-test passes 2395 cases.
## Proofs that exit 0 from the root
`npm install`, `npm run typecheck`, `npm test` (272 files, 11765 tests), `npm run build:lib`, `npm run test:package`,
`npm run pack:check`, `npm run build-storybook`, `npm run test:tokens`, `npm run test:naming`, `npm run test:i18n` and
`node scripts/verificar-operacao.mjs`.
## The tarball
`npm pack -w @iatec/nephos --dry-run` lists the same 214 files as before the change. 21 `.d.ts` files grow by 7 bytes each, all
for one line: `customElementRegistry?: CustomElementRegistry` became `CustomElementRegistry | null`, from the TypeScript 6.0
`lib.dom` (the `attachShadow` option). `custom-elements.json` is equal once the modules are sorted.
## Not proved
`npm run test:spelling` does not finish on this machine: cspell stalls on `design.md`, which this task does not touch, and the
same happens on a clean checkout of `origin/v/5.0.0`. Without `design.md`, cspell reports 37 findings in 11 files that this
task does not touch (DSA-115, DSA-125, DSA-129, DSA-133 and DSA-58, the sheet and the code of `nph-rich-text-editor`, the test
of `nph-split-button`, `scripts/in-private-netns.mjs` and `scripts/language-exceptions.json`). The gate stays pending until
the proof runs on the pipeline or on another machine, and the pipelines must pass on the final head.
