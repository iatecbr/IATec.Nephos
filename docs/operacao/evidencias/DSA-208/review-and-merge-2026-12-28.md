```json
{
  "task": "DSA-208",
  "gate": "review-and-merge",
  "date": "2026-12-28",
  "owner": "helifiora",
  "command": "npx vitest run --project behaviors packages/web-components/src/a2ui/core",
  "exit_code": 0,
  "sha": "953b5773fc044d9db44de8b1725c2b4b45316209",
  "external_origin": null
}
```
# DSA-208 — `review-and-merge`

The core of the A2UI v1.0 protocol is `packages/web-components/src/a2ui/core/`, over the root of `@a2ui/web_core` 0.19.1 (P157, item 1), exported as `@iatec/nephos/a2ui`. It has 31 tests in the `node` project (`core.test.ts`), which pass. PR #351 (`feat/dsa-208-a2ui-core`) was merged on 2026-12-28 (14:51:00Z), at commit `953b577`, by `helifiora`; the head `c6864c9` is an ancestor of the integration branch, and its CI passed (Build, Test, Storybook).

**No review is recorded on the pull request.** The Copilot review was requested by `gh pr edit` and by the REST API, and neither left a requested reviewer; the GitHub API lists no review. This record states the gap and does not fill it.

## Each message and rule of the specification, and its test

The `describe` and the `it` of `core.test.ts` that cover each one.

| Message or rule (A2UI v1.0) | Test |
|---|---|
| `createSurface` with `components` and `dataModel` in the same message | createSurface › creates a surface with its components and its data model in the same message |
| `createSurface` without components, filled by a later `updateComponents` | createSurface › creates an empty surface that a later updateComponents fills |
| A second `createSurface` with an existing id is an error and keeps the first | createSurface › rejects a second surface with the same id and keeps the first one |
| A `catalogId` the renderer does not have is `CATALOG_NOT_FOUND` | createSurface › rejects a catalog the renderer does not have |
| `updateComponents` replaces a component by its id | updateComponents › replaces a component by its id and keeps the others |
| Ordering: a message to a surface that was not created is an error and changes nothing | updateComponents › rejects an update to a surface that was never created |
| `updateDataModel` with a `path` and a `value` | updateDataModel › writes a value at a path, and the bindings read the new value |
| `updateDataModel` without `path` replaces the data model | updateDataModel › replaces the whole data model when the path is omitted |
| `updateDataModel` without `value` removes the value | updateDataModel › removes the value at a path when the message has no value |
| `deleteSurface` removes the surface, and later messages to it are errors | deleteSurface › removes the surface, tells the listeners and refuses later messages to it |
| Several surfaces at once, one data model each | several surfaces at once › keeps one data model per surface |
| A malformed message (no version, no operation, a broken schema, not an object) is `VALIDATION_FAILED` and changes nothing | malformed messages › rejects a message with no version, … |
| A failed message does not stop the messages after it | malformed messages › applies the messages after one that failed |
| Only v1.0 (P157, item 3) | malformed messages › rejects a message of another protocol version before the library applies it |
| Renderer to agent: `error` | malformed messages › sends every error to the agent through onMessage, in order |
| `@path` binding (and the regression of the `zod` range, P157, item 1) | bindings › resolves an @path binding to its value |
| `@call` to a catalog function | bindings › evaluates an @call to a function of the catalog |
| Template children, paths relative to the item, `@index` | bindings › expands template children, one instance per item, … |
| Template instances follow the list | bindings › adds and removes template instances when the list in the data model changes |
| Renderer to agent: `action`, with its context resolved | renderer to agent: action › sends the action with its context resolved against the data model |
| The action of a template instance resolves against its item | renderer to agent: action › resolves the context of an instance of a template against its item |
| Capabilities: v1.0 and the catalog ids | capabilities › declares v1.0 and the id of each catalog |
| A catalog loaded from its JSON document (the form DSA-210 generates) | a catalog loaded from its JSON document › applies messages as the catalog defined in code does |
| The core imports only the root of the library: no Lit, no DOM | the boundary of the core › imports only the root of @a2ui/web_core and itself |

## Found on the way

- A `deleteSurface` for a surface that does not exist is not an error in the library: nothing happens. The specification does not say otherwise; the core keeps that behavior.
- The function messages (`callAgentFunction`, `callRendererFunction` and their responses) pass through `onMessage` as the library sends them; their wiring and tests are DSA-215.
- `packages/web-components/scripts/test-package.mjs` read `from '…'` anywhere in a bundled file, and took the message `is not reachable from '${rootId}'` of the library for an import. It now reads only `import` and `export` statements and `import()`, with a self-check of that case; on the 157 files of `dist/` it reads the same 787 imports as before, less that one.
