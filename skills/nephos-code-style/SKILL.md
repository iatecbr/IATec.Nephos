---
name: nephos-code-style
description: Use when writing, reviewing or refactoring the application code (TypeScript or JavaScript in Angular, React or Vue) of a project that consumes Nephos and the question is how the code should look: file and identifier names, folders by feature, import order, function and file size, early returns, async/await, named constants instead of magic numbers, strict types, error handling, comments, performance habits, or how to install and run the formatter (Oxfmt) and the linter (Oxlint) with the ready configuration of this skill. Not for choosing a component, a token or a design rule.
---
# Nephos code style
Answer in the language of the person you are talking to. This text is in English; code, names and comments in code stay in English.
This skill is for the code of an application that uses Nephos. It says how that code is named, laid out, formatted and linted. It does not choose a component (use `nephos-choose-component`), a token or a design rule (use `nephos-design-contract`), and it does not teach the binding of a framework package (use `nephos-angular`, `nephos-react` or `nephos-vue`).
## Order of consultation
1. **The project's own style wins.** Before you write or add anything, look for `.prettierrc*`, `prettier.config.*`, `eslint.config.*`, `.eslintrc*`, `biome.json*`, `dprint.json`, `.oxfmtrc.json`, `.oxlintrc.json`, a `prettier` or `eslintConfig` key in `package.json`, and `.editorconfig`, and read the contributing guide. If the project has a formatter or a linter configuration, or the person states a style, follow that style in every file you touch, add none of the files of this skill, and say so. An `.editorconfig` alone is not a style: keep it as it is, do not overwrite it, and follow its values. Only a project with no formatter and no linter uses this skill's configuration.
2. The rules of this skill, in [rules/general.md](rules/general.md) and the file of the framework: [Angular](rules/angular.md), [React](rules/react.md) or [Vue](rules/vue.md). Each framework also has a complete small feature that passes the configuration: [Angular](examples/angular.md), [React](examples/react.md) and [Vue](examples/vue.md). Read the one of your framework before you write a new feature, and copy its shape.
3. If a case is not covered, follow the style guide of the framework (links in its rule file), then the code already in the file. Never invent a rule and present it as part of this skill.
## What decides what
- **The formatter decides layout** (indentation, quotes, semicolons, line width, trailing commas, import order). Never format by hand and never argue with it: run it.
- **The linter decides the rules it can check** (types, size, naming of files, async, imports). A failing rule is fixed in the code, not silenced. A `// oxlint-disable` needs a one-line comment with the reason, and an unused one fails.
- **This skill's rules decide the rest**: names of identifiers, folders, and the habits that no tool checks. Each rule in the rule files says whether a tool enforces it or the review does.
## Setup in a project with no style
The tools are Oxfmt (formatter, Prettier-compatible output) and Oxlint (linter, with the type-aware rules of `oxlint-tsgolint`). Oxfmt is a `0.x` release and its output can change between versions, so install exact versions and commit the lockfile. The configuration was tested with `oxfmt` 0.82.0, `oxlint` 1.97.0 and `oxlint-tsgolint` 7.0.2009.
1. Install, pinned:
```bash
npm install --save-dev --save-exact oxfmt oxlint oxlint-tsgolint
```
Do not install or upgrade `typescript` here: use the version the project already has (an Angular release accepts only a range of TypeScript). The type-aware rules of Oxlint do not depend on it.
2. Copy these files from `skills/nephos-code-style/config/` to the root of the project, with no change (step 4 is the one exception). The skill is not in the npm package: take it from a clone of the repository at the tag of the Nephos version in use (`docs/consuming.md`).

| From | To |
|---|---|
| `config/<framework>/.oxfmtrc.json` | `.oxfmtrc.json` |
| `config/<framework>/.oxlintrc.json` | `.oxlintrc.json` |
| `config/.editorconfig` | `.editorconfig`, unless the project has one (keep it) |
| `config/.gitattributes` | `.gitattributes`, unless the project has one; it keeps LF line endings, which the formatter checks |
| `config/tsconfig.base.json` | `tsconfig.base.json`, extended by the `tsconfig.json` of the project |

`<framework>` is `angular`, `react` or `vue`. The `tsconfig.json` of the project extends the base (`"extends": "./tsconfig.base.json"`) and adds what its framework needs:

| Framework | Add to the project tsconfig |
|---|---|
| Angular | `"experimentalDecorators": true` and `"importHelpers": true` in `compilerOptions`; `"angularCompilerOptions": { "strictTemplates": true, "strictInjectionParameters": true }`. Angular may use `"module": "preserve"` instead of `ESNext` |
| React | `"jsx": "react-jsx"` |
| Vue | `"jsx": "preserve"`; the check is `vue-tsc --noEmit`, which reads this file |

The base has no `include`: add `"include": ["src"]` to the tsconfig that lists the source files. A Vite scaffold has a root `tsconfig.json` with `"files": []` and `references`; there, put the `extends` in `tsconfig.app.json` and use `tsc -b` for `typecheck`, because `tsc --noEmit` on the root file checks nothing.
The base turns on `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` and `noPropertyAccessFromIndexSignature`. They reject three common patterns, and the fixes are: an indexed read can be `undefined`, so check it; an optional property does not accept an explicit `undefined`, so write `prop?: T | undefined` or leave the key out; a property of an index signature is read with brackets (`import.meta.env['VITE_API_URL']`). The lib is ES2023, so `toSorted()` and `findLast()` are available, and `unicorn/no-array-sort` asks for `toSorted()` instead of `sort()`.

3. Add the scripts:
```json
{
  "scripts": {
    "fmt": "oxfmt",
    "fmt:check": "oxfmt --check",
    "lint": "oxlint",
    "lint:fix": "oxlint --fix",
    "typecheck": "tsc --noEmit"
  }
}
```
In Vue, `typecheck` is `vue-tsc --noEmit`. In Angular, it is `ngc --noEmit -p tsconfig.app.json`, which also checks the templates with `strictTemplates`, or `ng build`.
4. Set the import aliases. Oxfmt puts an import in the project group only when it starts with `~/`, `@/` or `#`. If the project's `tsconfig` `paths` use another prefix (`@app/*`, `@features/*`), list **every** alias prefix in `sortImports.internalPattern` of `.oxfmtrc.json`, including `@/` or `~/` when the project uses them, because the list replaces the default, for example `"internalPattern": ["@app/", "@features/"]`. This is the only edit allowed in the copied config.
5. Commit the configuration and the scripts first. Then run `npm run fmt` on a clean working tree and commit the result alone, with a message such as `chore: format with oxfmt`. The first run rewrites every supported file (TS, JS, JSON, CSS, HTML, Markdown, YAML), and that diff must not be mixed with a change of behavior. Then run `npm run lint` and fix what it reports. Do not lower a rule to make the first run pass.
6. In a project with existing code, the first `lint` can report many errors in code you did not write. Do not fix them all and do not lower a rule. Ask the person, and with their agreement list the legacy folders in `ignorePatterns` of `.oxlintrc.json`, so that new and changed files are linted now. Remove a folder from the list when it is cleaned. Never add a path to the list on your own to hide an error in a file you write.
To upgrade the tools, change `oxfmt`, `oxlint` and `oxlint-tsgolint` together, run `fmt` and `lint`, and fix the new reports in a commit of their own. The configuration enables whole rule categories, so a new version can add a rule.
## Before you deliver
Run, in this order, and report any that fails. Do not hand over code while one fails. A warning is not a failure, but report the ones in your lines.
```bash
npm run fmt
npm run lint
npm run typecheck
npm test
```
`npm run fmt:check` is the form for the CI. If a script is missing in a project that has its own style, run the equivalents it has.
## What the tools do not cover
- Oxlint lints only the `<script>` of a `.vue` file and does not read Angular or Vue templates. Oxfmt formats them. The decision is to use Oxc alone, with no ESLint, so no template linter is added: check the template by review, against the rule file of the framework.
- A barrel written as `export { a } from './a'` is not caught by Oxlint.
- Names of identifiers, the boolean and handler prefixes, folders and comments are by review.
- A warning of Oxlint (the `no-unsafe-*` rules) does not fail the command. Do not add a new warning in the code you write.
## The rules in one table
The full text, with the reason and an example, is in [rules/general.md](rules/general.md).

| Subject | Rule | Enforced by |
|---|---|---|
| Layout | 2 spaces, single quotes, semicolons, width 100, trailing commas, LF | Oxfmt |
| Files | The naming of each framework, strictly | Oxlint (`filename-case`) for the letter case; the suffixes and the choice between PascalCase and camelCase in React are by review |
| Folders | By feature, never by type | Review |
| Barrels | No `index.ts` that re-exports | Oxlint for `export *`; review for `export { a } from`. |
| Imports | Nephos tokens, Node, packages, `@iatec/*`, project aliases, relative, styles; `import type` for types | Oxfmt, Oxlint |
| Exports | Named only | Oxlint |
| Size | Function up to 50 lines (100 in a React `.tsx`), file up to 300, depth up to 3 (aim for 2) | Oxlint |
| Flow | Early return, no `else` after `return`, no nested ternary | Oxlint |
| Constants | No magic numbers; a named `const` | Review |
| Async | `async`/`await`, no `.then`, no floating promise | Oxlint |
| Types | `strict`, no `any`, no `!`, `unknown` then narrow; a cast of an unsafe type is a warning | Oxlint, `tsc` |
| Names | Booleans `is`/`has`/`can`/`should`; handlers as the framework says | Review |
| Comments | English, why and not what, no commented-out code | Review |
