# Behaviors

The interaction behavior that several Nephos components share lives once, in the private workspace
`packages/behaviors` (`@iatec/nephos-behaviors`), and the library build of `@iatec/nephos` bundles it. The rule is
[P145](decisoes-tecnicas.md#p145); this page is the catalog and the way of working. It is internal: a consumer of
`@iatec/nephos` never imports the package and never sees one of its types.

## The layers

| Layer | Where | What it may use | How it is tested |
|---|---|---|---|
| Core | `packages/behaviors/src/core/` | ES2022 only: no DOM type, no global, no clock, no randomness | Vitest `behaviors` project, `node` environment |
| DOM | `packages/behaviors/src/dom/` | The DOM; later `@floating-ui/dom` (DSA-136) | Vitest `unit` project, Chromium |
| Testing | `packages/behaviors/src/testing/` | The DOM and Vitest | Used by the component tests |
| Adapter | `packages/web-components/src/shared/controllers/` | Lit's `ReactiveControllerHost` | Through the component tests |

The core receives a key as data, a `KeyInput` (`key` and the four modifiers), never a `KeyboardEvent`, and the
items as a count or a list of labels, never elements. A timer or a clock enters as a parameter. That is what lets it run
in Node and makes each test deterministic.

## The rules

1. **Functions, not classes.** A behavior is a function; a stateful one is `create*` and returns plain functions over a
   closure. No mixin and no base class: a superclass from the package would reach the published declarations and the
   manifest.
2. **Iteration, not recursion.** A walk of the flat tree or of a tree of data uses an explicit stack or a loop.
3. **Nothing runs on import.** The package is `sideEffects: false`. A document listener is installed by the first user and
   counted.
4. **One behavior, one job.** A behavior does not import another; the component composes them.
5. **Private types.** A component holds a behavior in a `private` member only, so its type never reaches a `.d.ts`, and
   it adds no reactive property or state for it. `test-package.mjs` fails if `dist/` names the package.
6. **An adapter only where there is a lifecycle.** `use*` registers a plain object with `host.addController(...)` to clear
   a timer or give back managed attributes when the host leaves. A behavior with nothing to clean is called directly.
7. **Identical migration.** A component moves to a behavior with its tests unchanged. What differs between copies is an
   option, set to the value the component uses today; unifying it is a decision of the design owner, never part of the
   move.
8. **Names.** The vocabulary of ui-sdk, a design reference only: `create*` stateful behavior, `use*` Lit adapter,
   `bind*` DOM binding, `next*`, `find*`, `pick*` and `step*` for pure choices.
9. **No CSS.** A behavior writes ARIA, `tabindex` and focus, never a style.

## Before writing interaction code

1. Look for the behavior in the catalog below.
2. Search the pattern with `npx -y modern-web-guidance@latest search "<pattern>"` and retrieve the guide; check the
   result against the `wcag-audit-patterns` checklist and the WAI-ARIA Authoring Practices pattern the catalog names.
3. A new behavior starts in `src/core/` with a table of cases in its `node` test, before any binding.
4. A contract replaces copied component checks only after it is shown to fail with the behavior broken on purpose.

What the guides said for the first family (`toolbar`, `tabs`, `menu` and `accessible-web-components`, retrieved on
30/11/2026):

- Native `focusgroup` gives the roving tab stop, but it has limited availability (Chromium 150 and later, none in Firefox
  or Safari); the roving `tabindex` stays, as the fallback the guide describes, and never next to a native `focusgroup`.
- The writing direction is read when the key is pressed, so a `dir` that changes at runtime is honored, and only the
  horizontal axis flips in right-to-left writing.
- An ARIA reference that crosses a shadow root uses the reflected element properties (`ariaActiveDescendantElement`,
  `ariaLabelledByElements`); an `id` reference resolves only inside its own tree.

## Catalog

| Behavior | Layer | What it does | Pattern | Components | Decisions |
|---|---|---|---|---|---|
| `KeyInput`, `keyInput` | core | A key and its modifiers as data | — | every user of the core | P145 |
| `isRTL` | dom | The writing direction of an element, read now | — | `nph-toolbar`, `nph-toggle-group`, `nph-tabs`, `nph-tree-select` | P145 |
| `nextIndex` | core | The index an arrow, Home or End moves to, with wrap | Toolbar, Radio Group, Tabs | `nph-toggle-group`, `nph-toolbar`, `nph-radio`, `nph-tabs` | P76, P82, P104, P115 |
| `createTabStops`, `useTabStops` | core, adapter | One Tab stop in a set of elements, and the attributes given back | Toolbar | `nph-toggle-group`, `nph-toolbar` | P76, P104 |
| `findTypeahead`, `createTypeahead`, `useTypeahead` | core, adapter | The item typed characters point to, and the buffer that keeps them | Listbox, Menu, Tree | `nph-select`, `nph-dropdown-menu`, `nph-context-menu`, `nph-menubar`, `nph-tree`, `nph-tree-select` | P91, P92, P113, P118, P126, P138 |
| `stepIndex`, `LISTBOX_PAGE_STEP` | core | The option a step of the active descendant moves to, clamped | Listbox, Combobox | `nph-select`, `nph-combobox`, `nph-multi-combobox`, `nph-tree-select`, `nph-command` | P91, P95, P96, P123, P138 |
| `revealActive` | dom | Scrolls the active option into its list, not the page | Listbox | `nph-select`, `nph-combobox`, `nph-multi-combobox`, `nph-tree-select` | P91, P95, P96, P138 |

The entries are written by task `DSA-135`; the floating layer (`position` over `@floating-ui/dom`, `bindLayer` and
presence) is `DSA-136`.
