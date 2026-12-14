# Behaviors

The interaction behavior that several Nephos components share lives once, in the private workspace
`packages/behaviors` (`@iatec/nephos-behaviors`), and the library build of `@iatec/nephos` bundles it. The rule is
[P145](decisoes-tecnicas.md#p145); this page is the catalog and the way of working. It is internal: a consumer of
`@iatec/nephos` never imports the package and never sees one of its types.

## The layers

| Layer | Where | What it may use | How it is tested |
|---|---|---|---|
| Core | `packages/behaviors/src/core/` | ES2022 only: no DOM type, no global, no clock, no randomness | Vitest `behaviors` project, `node` environment |
| DOM | `packages/behaviors/src/dom/` | The DOM and `@floating-ui/dom`, the only place that imports it (DSA-136) | Vitest `unit` project, Chromium |
| Adapter | `packages/web-components/src/components/controllers/` | `lit` (`ReactiveControllerHost`) and the layers above | Vitest `unit` project, Chromium |
| Testing | `packages/behaviors/src/testing/` | The DOM and Vitest | Used by the component tests |

A component imports a layer by the package name, `@iatec/nephos-behaviors/core`, `/dom` or `/testing`.

The package has no `lit`: a framework adapter is code of the framework package, so the adapters of Lit live in
`packages/web-components/src/components/controllers/` and a component imports them by a relative path. The folder is inside
`src/components` because the declaration build of `@iatec/nephos` has `rootDir: "src/components"`, and a relative import
of a file outside it fails with TS6059; `src/shared/` is outside it. An adapter declares its own return type, so no type of
the behaviors package reaches a published declaration (P145, item 3).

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
| `KeyInput`, `hasCommandModifier` | core | A key and its modifiers as data; Alt, Control or Meta held | — | every user of the core | P145 |
| `nextIndex` | core | The index an arrow, Home or End moves to, with wrap; the axes, the mirroring and Home and End are options | Toolbar, Radio Group, Tabs | `nph-toggle-group`, `nph-toolbar`, `nph-radio`, `nph-tabs` | P76, P82, P104, P115 |
| `pickTabStop` | core | The item that holds the one Tab stop, by an ordered list of preferences | Toolbar, Radio Group, Tabs | `nph-toggle-group`, `nph-toolbar`, `nph-radio`, `nph-tabs` | P76, P82, P104, P115 |
| `findTypeahead` | core | The item typed characters point to; where a search starts with no current item is an option | Listbox, Menu, Tree | `nph-select`, `nph-dropdown-menu`, `nph-context-menu`, `nph-menubar`, `nph-tree`, `nph-tree-select` | P91, P92, P113, P118, P126, P138 |
| `createTypeahead` | core | The buffer of typed characters and its timeout (500 ms unless the caller gives another), on timers the caller gives | Listbox, Menu | `nph-select`, `nph-dropdown-menu`, `nph-context-menu`, `nph-menubar`, `nph-tree-select` | P91, P92, P113, P126, P138 |
| `stepIndex`, `LISTBOX_PAGE_STEP` | core | The option a step of the active descendant moves to, clamped; PageUp and PageDown move ten | Listbox, Combobox | `nph-select`, `nph-combobox`, `nph-multi-combobox`, `nph-tree-select`, `nph-command` | P91, P95, P96, P123, P138 |
| `findMoveTarget`, `reorder`, `findDropIndex` | core | The index a row-menu move (up, down, top, bottom) sends an item to, `null` where it changes nothing; the list with the item moved, never changed in place; the index a dragged row lands on, from the middle of every row and the pointer | Listbox reorder, Menu Button | `nph-participant-list` | DSA-199 |
| `findArrowOffset` | core | Where the arrow starts along the edge that faces the anchor: `inset` from the corner of `start` and `end`, the middle for `center`, slid back by the shift of the window, mirrored in right-to-left writing | — | `nph-popover`, `nph-popconfirm` | P111, P145 |
| `createPending` | core | The work a component waits for in `updateComplete`, such as the placement of its surface: `settled()` ends when every work tracked so far has ended | — | the fourteen floating components | P145 |
| `isComposing` | dom | The key belongs to an input method: `isComposing`, or `keyCode` 229, which Safari sends as the composition ends | — | `nph-select`, `nph-combobox`, `nph-multi-combobox`, `nph-tree-select`, `nph-command`, `nph-dropdown-menu`, `nph-context-menu`, `nph-menubar`, `nph-input`, `nph-input-otp`, `nph-slider` | P145 |
| `isRTL` | dom | The writing direction of an element, read now | — | `nph-toggle-group`, `nph-toolbar`, `nph-tabs`, `nph-tree`, `nph-tree-select` | P145 |
| `createTabStops` | dom | One Tab stop over elements the component does not render, and the attributes given back | Toolbar | `nph-toggle-group`, `nph-toolbar` | P76, P104 |
| `createReference` | dom | The element a component points to by id, found in the root of the host, looked up again one frame later, and with `watch` found again when a node takes the id; writes `aria-haspopup` only when the element has none | Menu Button, Disclosure | `nph-popover`, `nph-popconfirm`, `nph-dropdown-menu`, `nph-context-menu` | P77, P92, P111, P145 |
| `revealActive` | dom | Scrolls the active option into its list, not the page | Listbox | `nph-select`, `nph-combobox`, `nph-multi-combobox`, `nph-tree-select` | P91, P95, P96, P138 |
| `position` | dom | Places a floating surface against an anchor over Floating UI: the side asked for, turned to the opposite side only when that has more room, kept in the window; the gap stays in the margin of the surface. Options keep what the copies do apart: `align`, `fallbacks`, `along`, `keepClear`, `fit`, `padding`, `rtl`, `visibleFor`, `hidden`, `prepare`, `maxWidth`, `flipAlong`, and a virtual anchor | Popover, Tooltip, Menu, Listbox | `nph-popover`, `nph-tooltip`, `nph-hover-card`, `nph-popconfirm`, `nph-dropdown-menu`, `nph-context-menu`, `nph-menubar`, `nph-navigation-menu`, `nph-select`, `nph-combobox`, `nph-multi-combobox`, `nph-tree-select`, `nph-date-picker`, `nph-sidebar` | P77, P87, P91, P111, P145 |
| `marginGap` | dom | The gap of a surface to its anchor, read from the margin of the side that faces it after writing `data-side`; the gap `position` uses when none is given | Popover, Menu, Listbox | `nph-popover`, `nph-popconfirm`, `nph-tooltip`, `nph-hover-card`, `nph-dropdown-menu`, `nph-menubar`, `nph-select`, `nph-combobox`, `nph-multi-combobox`, `nph-tree-select` | P145 |
| `measureLength` | dom | A length token in pixels, read by a hidden probe that leaves at once | — | `nph-popover`, `nph-popconfirm`, `nph-date-picker` | P145 |
| `bindLayer` | dom | What an open layer listens to: Escape (stacked for the last layer open, or captured), a press outside, the scroll of every ancestor in the flat tree, the resize, and the size of the anchor and the surface; one repositioning per frame | Popover, Tooltip, Menu, Listbox | the same fourteen | P77, P87, P91, P111, P145 |
| `createPresence` | dom | The exit transition of a surface: inert meanwhile unless asked not to be, read from the computed duration, and a new enter stops it | Popover, Tooltip, Menu, Listbox | the same fourteen, `nph-navigation-menu` with one presence per panel | P77, P87, P111, P145 |
| `useReference` | adapter | `createReference` that looks up the element when the host connects and releases it when the host leaves | Menu Button, Disclosure | `nph-popover`, `nph-popconfirm`, `nph-dropdown-menu`, `nph-context-menu` | P145 |
| `useTabStops` | adapter | `createTabStops` that gives every element back when the host leaves | Toolbar | `nph-toggle-group`, `nph-toolbar` | P76, P104 |
| `expectRovingFocus` | testing | The roving focus contract with real keys: wrap, the other axis, Home and End, Control, right to left | Toolbar, Radio Group, Tabs | the tests of `nph-toggle-group`, `nph-toolbar`, `nph-radio`, `nph-tabs` | P145 |
| `holdsFocus`, `focusedItem` | testing | Which element holds the focus, through shadow roots | — | `expectRovingFocus` | P145 |

The typeahead has no adapter: today no copy clears its timer when the host leaves, so an adapter that did would change the
behavior. `nph-tree` searches one letter with `findTypeahead` alone, with no buffer. `nph-command` keeps its own
`scrollToActive`, which also shows the label of the group.

The floating layer is placed in the same order by every component: `position` is asynchronous, so the component keeps the
placement under way in a `createPending` and `updateComplete` waits for it (`getUpdateComplete`, a protected member; rule 1 forbids the base class that would remove the override), and a test
that measures after `await updateComplete` sees the surface where it belongs. `nph-toast-region` carries none of this: it
shows a fixed region with no anchor, no dismiss and no exit, so it does not use the layer. `nph-tooltip` keeps its own lookup of `for`: its second look holds until `for` changes, and its root watch also follows the `disabled`, `inert`, `contenteditable` and `tabindex` of the element and its ancestors. The differences the copies keep as
options are recorded for the design owner in `DSA-137`.
