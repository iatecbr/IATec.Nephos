# Technical decisions — Nephos

This is the **single source** of the technical decisions P01, P02, P03, P17, P19, P20, P21, P62, P63, P64, P65, P66, P67, P68, P69, P70, P71, P72, P73, P74, P75, P76, P77, P78, P79, P80, P81, P82, P83, P84, P85, P86, P87, P88, P90, P91, P92, P93, P94, P95, P96, P97, P98, P99, P100, P101, P102, P104, P105, P106, P107 and P108. If this file and any other document in the
repository disagree, this one prevails.

## Technical review queue — Elvys

Record of everything that was waiting for his review, in a single place. The **If he
disagrees** column stated the cost of changing course, to prioritize the reading; the
**Elvys's review** column records the outcome.

**Review completed on 28/08/2026**, item by item, in a working session with
Claude Code. Elvys approved all the decisions below as they were recorded,
except P62.4, which he resolved differently from what was recorded (see the
P62.4 subsection for the detail).

| # | Decision | Adopted on | If he disagrees | Elvys's review |
|---|---|---|---|---|
| **P62.3** | `for` and `text` as the API of `nph-label` | 27/08/2026 | **Cheap now, expensive later.** `nph-input` and `nph-field` will be built on top of them | Approved, 28/08/2026 |
| **P62.2** | Format of the typography tokens: five properties per role | 27/08/2026 | Medium. The values do not change, only the emission and the CSS that consumes them | Approved, 28/08/2026 |
| **P62.1** | `nph-label` without Shadow DOM — exception to P01 | 27/08/2026 | High. It is the only way the native association works; without it the label loses its function | Approved, 28/08/2026 |
| **P62.4** | Dimensions in `px`, not `rem` | 27/08/2026 | High and old. Applies to the whole system, not just typography | Resolved by his own decision: migrate the generator to `rem` — 28/08/2026. **Implemented on 28/08/2026** |
| **P62.5** | The radius stays in `px` | 28/08/2026 | Low. Converting later is one line in the generator, but requires changing `raio_regras` in `design.md` | Adopted by Indiane on 28/08/2026. **Reviewed and approved by Mauro on 09/09/2026, in PR #25, merged in `ed7c009`.** Resolves the scope contradiction of P62.4 |
| **P62.6** | `info` and `infoLabel` in `nph-label`: the information trigger | 06/10/2026 | Medium. `nph-field` will assemble the label with the trigger; changing the API later requires redoing both | Anatomy and behavior: L8 to L11, adopted by Indiane on 08/09/2026 and 01/10/2026. API and semantics approved by `maurocsjr` in PR #58, merged in `455ead8`. **Amended by P77 (21/10/2026)**: how the balloon opens, closes and sits |
| **P01** | Open Shadow DOM | 24/08/2026 | High. Every component depends on it | Approved, 28/08/2026 |
| **P02** | Custom properties as public API | 24/08/2026 | High | Approved, 28/08/2026 |
| **P03** | Directory pattern and TypeScript | 24/08/2026 | Medium | Approved, 28/08/2026 |
| **P17** | Role of each source of truth | 24/08/2026 | High | Approved, 28/08/2026 |
| **P19** | Storybook, tests and publishing | 24/08/2026 | Medium | Approved, 28/08/2026 |
| **P20** | Style Dictionary v5 and theme contract | 24/08/2026 | High | Approved, 28/08/2026 |
| **P21** | Technical plan of `nph-icon` | 26/08/2026 | Already implemented and merged under risk acceptance | Approved, 28/08/2026. Light amendment: under review in the pull request that brings it. |
| **P63** | Metadata generated from the spec | 28/09/2026 | Medium. Changing location or format later requires generating again and adjusting whoever reads it; the spec does not change | Adopted by Indiane on 28/09/2026. **Reviewed and approved by Mauro on 30/09/2026, in the team chat.** |
| **P64** | Code language | 28/09/2026 | Medium. Applies to all new code; migrating what exists only swaps names | Adopted by Indiane on 28/09/2026. **Reviewed and approved by Mauro on 30/09/2026, in the team chat.** Amendment of 02/10/2026 approved by Mauro in PR #49, merged on 05/10/2026. Amendment of 06/10/2026 adopted by Indiane: the language part approved by Mauro in PR #59, merged in `addb034`, and the Storybook naming item in PR #56, merged in `455ead8`. Amendment of 15/10/2026 (American English) adopted by Indiane, reviewed in the pull request that brings it. |
| **P65** | API and semantics of `nph-tooltip` | 05/10/2026 | Low now. `nph-label` is the first consumer; changing later requires redoing its trigger | Behavior and scope (L11.5) and anatomy (L11.6, L11.7 and the accepted frame) adopted by Indiane on 01/10/2026. API and semantics approved by `maurocsjr` in PR #51, merged on 05/10/2026. **Amended by P77 (21/10/2026)**: opening, closing, placement and semantics |
| **P66** | API and semantics of `nph-spinner`, `nph-separator` and `nph-kbd` | 05/10/2026 | Low now. `nph-button` (Batch B) and `nph-rich-option` will be the first consumers | Anatomy and behavior: frames accepted by Indiane on 01/10/2026. API and semantics approved by `maurocsjr` in PR #54, merged in `d01da7b` |
| **P67** | Dependent invariants redeclared in each scheme root | 05/10/2026 | Medium. Changes where the generator emits 14 tokens and fixes how a part of the screen switches brand | Consumption decided by Indiane on 05/10/2026. Generator approved by `maurocsjr` in PR #55, merged in `7dd370d` |
| **P68** | API and semantics of `nph-badge` and `nph-button` | 05/10/2026 | Low now. No piece consumes either of them yet | Anatomy and behavior: frames accepted by Indiane on 01/10/2026, completed on 02/10/2026. API and semantics approved by `maurocsjr` in PR #56, merged in `455ead8`. **Amended by P86 (23/10/2026)**: the shape and the tooltip of the icon-only button. **Amended by P88 (23/10/2026)**: the solid icon in `hover-active`, of the button with text and, since the amendment of P88 of 27/10/2026, of the icon-only button |
| **P69** | API and semantics of `nph-skeleton` | 15/10/2026 | Low now. No piece consumes it yet; `nph-avatar` will share its avatar sizes and radii | Anatomy and behavior: frame accepted by Indiane on 08/10/2026. API and semantics reviewed in the pull request that brings them |
| **P70** | Package entry points and the Usage section | 15/10/2026 | Medium. Every `Docs` page shows the import line, so changing the path later changes every page and every consumer | Adopted by Indiane on 15/10/2026 (DSA-30, D2). Reviewed in the pull request that brings it |
| **P71** | `Docs` page lists read from the Metadata | 15/10/2026 | Low. The lists move from the dictionary to the Metadata; the sheet does not change its format | Adopted by Indiane on 15/10/2026 (DSA-30, D1). Reviewed in the pull request that brings it |
| **P72** | Accessibility gate in the tests | 15/10/2026 | Medium. Two new dependencies and a gate on every story; the earlier, the fewer violations to fix | Adopted by Indiane on 15/10/2026 (DSA-30, D3). Reviewed in the pull request that brings it |
| **P73** | API and semantics of `nph-togglebutton` | 19/10/2026 | Low now. Only `nph-toggle-group` (DSA-23, PR #92) consumes it, and it consumes its event, so changing the event name or the state name later requires redoing both | Anatomy and behavior: board accepted by Indiane on 07/10/2026, motion answered on 19/10/2026 (D6). API and semantics reviewed in the pull request that brings them. **Amended on 29/10/2026 (DSA-61)**: `size`, the new rest, hover and checked states, the solid icon and one icon at most |
| **P74** | API and semantics of `nph-avatar` | 20/10/2026 | Low now. No piece consumes it yet; `nph-select` (DSA-29) and `nph-avatar-stack` (DSA-25) will, so changing `src`, `label` or `size`, or the border over the photo, later requires redoing both | Anatomy and behavior: frame accepted by Indiane on 06/10/2026, D1 to D4 answered on 19/10/2026. API and semantics reviewed in the pull request that brings them |
| **P75** | Package `@iatec/nephos`: first release candidate | 19/10/2026 | High and public. The name, the `exports` paths and the `rc` tag are what every consumer writes in a lockfile and in an import line | Approved by Elvys on 19/10/2026. Amends P70, adopted by Indiane on 15/10/2026: her confirmation is requested in the pull request that brings it |
| **P76** | API and semantics of `nph-toggle-group` | 20/10/2026 | Low now. No piece consumes it yet; a toolbar will, so changing `label`, `selection`, `value` or the event `nph-value-change`, or the `value` attribute each button carries, later requires redoing both | Anatomy and behavior: frame accepted by Indiane on 08/10/2026, D1 to D3 answered on 19/10/2026. API and semantics reviewed in the pull request that brings them. **Amended on 29/10/2026 (DSA-61)**: `size`, written on every button |
| **P77** | `nph-tooltip`: any element, opened on hover and on keyboard focus (amends P65 and P62.6) | 21/10/2026 | Medium. `nph-button` (DSA-43) and the value balloon of the slider (DSA-39) will attach the balloon with `for`, so changing `for`, `side` or the rule of opening later requires redoing both | Anatomy and behavior: board accepted by Indiane on 20/10/2026, D1 answered on 20/10/2026; the plan is approved by Elvys on 21/10/2026. API and semantics approved by Elvys's merge of PR #94 (`3835337`). **Amended on 22/10/2026 (DSA-48)**: hover delay, keyboard, only focusable elements and `relation`; rules accepted by Indiane on 22/10/2026, the plan approved by Elvys the same day, API and semantics reviewed in the pull request that brings them |
| **P78** | API and semantics of `nph-avatar-stack` | 22/10/2026 | Low now. No piece consumes it yet; a list of people, a card or a table row will, so changing `count`, `label` or the slot of `nph-avatar` children later requires redoing them | Anatomy and behavior: frame accepted by Indiane on 08/10/2026, D1 to D3 answered on 19/10/2026; the plan is approved by Elvys on 22/10/2026. API and semantics reviewed in the pull request that brings them |
| **P79** | API and semantics of `nph-switch` | 22/10/2026 | Low now. No piece consumes it yet; `nph-dropdown-menu` (DSA-45) will, without a label, so changing `checked`, `text`, `label` or the native events later requires redoing both | Anatomy and behavior: frame accepted by Indiane on 08/10/2026, D1 to D4 answered on 19/10/2026; the plan is approved by Elvys on 22/10/2026. API and semantics reviewed in the pull request that brings them |
| **P80** | API and semantics of `nph-input`, the reference of the form controls | 22/10/2026 | Medium. `nph-field` (DSA-28), `nph-checkbox`, `nph-radio` and `nph-input-otp` copy its form association, its native events and its name by reference, so changing them later requires redoing those pieces | Anatomy and behavior: frame accepted by Indiane on 01/10/2026, D1 to D7 answered on 16/10/2026; the plan is approved by Elvys on 22/10/2026. API and semantics reviewed in the pull request that brings them. **Amended on 28/10/2026 (DSA-59)**: the size `compact` |
| **P81** | API, semantics and form participation of `nph-checkbox` | 22/10/2026 | Low now. `nph-field` (DSA-28) holds it as an option of a group, and a form will submit it, so changing `checked`, `name`, `value`, the native events or `nphFieldRole` later requires redoing both | Anatomy and behavior: frame accepted by Indiane on 01/10/2026, D1 to D6 answered on 19/10/2026; the plan is approved by Elvys on 22/10/2026. API and semantics reviewed in the pull request that brings them |
| **P82** | API and semantics of `nph-radio` | 22/10/2026 | Low now. No piece consumes it yet; `nph-field` (DSA-28) wraps it in a `radiogroup` and `nph-rich-option` will use the circle alone, so changing `name`, `checked`, the native events or the host as the control later requires redoing both | Anatomy and behavior: frame accepted by Indiane on 01/10/2026, D1 to D5 answered on 19/10/2026; the plan is approved by Elvys on 22/10/2026. API and semantics reviewed in the pull request that brings them |
| **P83** | `nph-field`: API, semantics and the field–control contract | 22/10/2026 | Medium. Every form control (DSA-16, DSA-17, DSA-18, DSA-27, DSA-41, and later DSA-29, DSA-31, DSA-38, DSA-39 and DSA-46) takes the contract, so changing `label`, `description`, `invalid`, `required`, `disabled` or `nphFieldRole` later requires redoing all of them | Anatomy and behavior: frame accepted by Indiane on 01/10/2026, D1 to D8 answered on 16/10/2026; the plan and the contract approved by Elvys on 22/10/2026. API and semantics reviewed in the pull request that brings them |
| **P84** | API and semantics of `nph-empty`, and the first raster asset of the package | 22/10/2026 | Low now. No piece consumes it yet; `nph-combobox` (DSA-46) will, so changing `heading` or `description` later requires redoing its empty list. The asset delivery (`vite.config.lib.ts`) applies to any later illustration | Anatomy and behavior: board accepted by Indiane on 16/10/2026; the plan is approved by Elvys on 22/10/2026. API and semantics reviewed in the pull request that brings them |
| **P86** | Icon-only `nph-button`: shape and built-in tooltip (amends P68) | 23/10/2026 | Low now. `nph-dialog` (DSA-44) will use the icon-only button to close, so changing `shape`, or the tooltip the button renders, later requires redoing it | Anatomy and behavior: board `nph-icon-button` accepted by Indiane on 19/10/2026, textual audit approved on 20/10/2026; the plan is approved by Elvys on 22/10/2026. API and semantics reviewed in the pull request that brings them |
| **P87** | API and semantics of `nph-dialog` | 22/10/2026 | Low now. No piece consumes it yet; `nph-alert-dialog` will build on it, so changing `heading`, `open`, the slots or the event `nph-close` later requires redoing both. The tokens redefined in the window and the breakpoint literal are the first of their kind | Anatomy and behavior: board accepted by Indiane on 21/10/2026; the plan approved by Elvys on 22/10/2026. API and semantics reviewed in the pull request that brings them |
| **P88** | `nph-button`: solid icon in `hover-active` (amends P68) | 23/10/2026 | Low. Visual only: no API, event or token changes, and the accessible name stays | Rule decided by Indiane on 21/10/2026 and shown in Figma (`461:13009`); the plan is approved by Elvys on 22/10/2026. Reviewed in the pull request that brings it. **Amended on 27/10/2026 (DSA-52)**: the icon-only button also swaps its icon; rule decided by Indiane on 26/10/2026 (D1 of DSA-47), reviewed in the pull request that brings it |
| **P90** | API and semantics of `nph-image` | 23/10/2026 | Low now. No piece consumes it yet; `nph-table` will, for the thumbnail and the expanded item, so changing `size`, `ratio`, `src`, `alt` or `interactive`, or the derived state, later requires redoing it | Anatomy and behavior: board accepted by Indiane on 23/10/2026; the plan is approved by Elvys on 23/10/2026. API and semantics reviewed in the pull request that brings them |
| **P85** | API and semantics of `nph-input-otp` | 22/10/2026 | Low now. No piece consumes it yet; a sign-in or verification screen will, inside `nph-field`, so changing `length`, `masked`, `value` or the native events later requires redoing that screen | Anatomy and behavior: board accepted by Indiane on 16/10/2026; the plan is approved by Elvys on 22/10/2026. API and semantics reviewed in the pull request that brings them |
| **P93** | API and semantics of `nph-textarea` | 23/10/2026 | Low now. No piece consumes it yet; a comment box or a message composer will, so changing `counter`, `readonly` or the `actions` slot later requires redoing them. It copies the form shape of P80 and the field contract of P83 | Anatomy and behavior: frame accepted by Indiane on 16/10/2026; the plan is approved by Elvys on 23/10/2026. API and semantics reviewed in the pull request that brings them |
| **P91** | API and semantics of `nph-select` and `nph-option` | 23/10/2026 | Medium. `nph-combobox` (DSA-46) and `nph-multi-combobox` (DSA-31) reuse `nph-option` and its owner symbol, so changing the option API, `NPH_OPTION_CHANGED` or the keyboard later requires redoing both | Anatomy and behavior: frame accepted by Indiane on 14/10/2026, D1 to D9 answered on 19/10/2026; the plan is approved by Elvys on 23/10/2026. API and semantics reviewed in the pull request that brings them. **Amended by P96 (26/10/2026)**: the `marker` of the option, `check` or `checkbox` |
| **P94** | API and semantics of `nph-slider` | 23/10/2026 | Low now. No piece consumes it yet; a filter panel will, so changing `mode`, `value`, `start`, `end`, the two form entries of `range` or the ARIA thumbs later requires redoing it | Anatomy and behavior: board accepted by Indiane on 15/10/2026; the plan is approved by Elvys on 23/10/2026. API and semantics reviewed in the pull request that brings them |
| **P92** | API and semantics of `nph-dropdown-menu` | 24/10/2026 | Low now. No screen consumes it yet; an account menu or a toolbar will, so changing `for`, `items`, the entry fields or the event `nph-item-select` later requires redoing them | Anatomy and behavior: board accepted by Indiane on 21/10/2026; the plan is approved by Elvys on 23/10/2026. API and semantics reviewed in the pull request that brings them |
| **P97** | API and semantics of `nph-table` | 26/10/2026 | Low now. No piece consumes it yet; a report or a statement screen will, and `nph-data-table` may build on it, so changing `columns`, `rows`, the cell types or the events later requires redoing them | Anatomy and behavior: board accepted by Indiane on 23/10/2026; the plan is approved by Elvys on 26/10/2026. API and semantics reviewed in the pull request that brings them |
| **P95** | API and semantics of `nph-combobox` and its list | 26/10/2026 | Medium. `nph-multi-combobox` (DSA-31) takes the list module, so changing the entries of `options`, the search, the groups, the highlight or the events `nph-search` and `nph-create` later requires redoing both. The options as data depart from the light-DOM options of P91 | Anatomy and behavior: board accepted by Indiane on 14/10/2026; the plan is approved by Elvys on 23/10/2026. API and semantics reviewed in the pull request that brings them |
| **P96** | API and semantics of `nph-multi-combobox`; the `checkbox` marker of `nph-option` (amends P91) | 26/10/2026 | Low now. No piece consumes the field yet; the marker defaults to `check`, so `nph-select` and `nph-combobox` do not change | Anatomy and behavior: board accepted by Indiane on 15/10/2026, D1 to D3 answered; the plan is approved by Elvys on 23/10/2026. API and semantics reviewed in the pull request that brings them |
| **P102** | Vitest 5 for the browser tests (amends item 5 of P21) | 29/10/2026 | Low. Only the test runner and the Storybook packages that require it move; going back is a lockfile change and one test line | Decided by Elvys on 29/10/2026. Reviewed in the pull request that brings it |
| **P106** | Up to two reruns of a browser test shard after a network change on the Azure host | 29/10/2026 | Low. Only the Azure step changes; removing the reruns is a pipeline change, and a real failure still fails on the first run | Decided by Elvys on 29/10/2026 (one rerun) and 30/10/2026 (up to two). Reviewed in the pull request that brings it |
| **P107** | API and semantics of `nph-progress` | 06/11/2026 | Low. No piece consumes the bar yet; `nph-notification` (DSA-63) may embed it later, and changing the `type`, `status`, `value`, `steps` and `step` properties or the invalid-input rule then requires redoing both | Anatomy and behavior: documentation accepted by Indiane on 05/11/2026. The plan is approved by the wave. API and semantics reviewed in the pull request that brings them |
| **P108** | API and semantics of `nph-notification` | 06/11/2026 | Low now. No piece consumes it yet; the toast region of the consuming application will, and `nph-alert-dialog` does not, so changing `placement`, `severity`, `emphasis`, `layout`, `duration`, the events `nph-action` and `nph-close` or the invalid-input rule later requires redoing the region. The ghost action and the close on solid point public tokens of `nph-button`, a step beyond the component-token precedent of `nph-dialog` and `nph-toolbar` | Anatomy and behavior: documentation accepted by Indiane on 04/11/2026. The plan is approved by the wave. API and semantics reviewed in the pull request that brings them |
| **P111** | API and semantics of `nph-popover`; the open trigger and the ARIA of `nph-button` (amends P68) | 07/11/2026 | Low now. No piece consumes the popover yet; `nph-hover-card` and `nph-navigation-menu` have their own surfaces, so changing `for`, `side`, `align`, `arrow`, `size`, `closable`, the `footer` slot, the event `nph-close` or the invalid-input rule later requires redoing every consumer. The change to `nph-button` is small and scoped to `aria-haspopup="dialog"`, so it touches no other trigger | Anatomy and behavior: documentation accepted by Indiane on 06/11/2026. The plan is approved by the wave. API and semantics reviewed in the pull request that brings them |
| **P112** | API and semantics of `nph-hover-card` | 07/11/2026 | Low now. No piece consumes it yet; a profile, a page or an item link will, and changing `href`, the default slot, `heading`, `meta`, `meta-icon`, `meta-title`, `side`, `arrow`, `open`, the slot `media`, the closing on blur or the invalid-input rule later requires redoing every card. The slot `media` and the alignment of the card to the link wait for Indiane (D-1, D-2) | Anatomy and behavior: documentation accepted by Indiane on 06/11/2026. The plan is approved by the wave. API and semantics reviewed in the pull request that brings them |
| **P113** | API and semantics of `nph-context-menu`; the accepted changes of `nph-dropdown-menu` and `nph-icon` | 08/11/2026 | Low now. No piece consumes the context menu yet; `nph-data-table` is its first expected parent, so changing `for`, `items`, `open-submenu`, `size`, the event `nph-item-select` (with `origin`) or the invalid-input rule later requires redoing every consumer. The `nph-dropdown-menu` change is visual only | Anatomy and behavior: documentation accepted by Indiane on 06/11/2026. The plan is approved by the wave. API and semantics reviewed in the pull request that brings them |
| **P114** | The answers of 2026-11-09 applied in the code: the size of `nph-switch`, the focus of the dropdown item, the open trigger of `nph-button`, the disclosure and motion of `nph-navigation-menu` and the other choices (amends P87, P111 and P113) | 09/11/2026 | Low. The pieces are not consumed by another piece beyond the dropdown item that draws the small switch; changing `size` of `nph-switch`, `NPH_PROGRESS_MIN_STEPS` or the narrow rows of `nph-navigation-menu` later requires redoing every consumer | Answers by Indiane on 2026-11-09, in the tasks. The choices are reviewed in the pull request that brings them |
| **P115** | API and semantics of `nph-tabs` | 09/11/2026 | Low now. No piece consumes it yet; a section with parts, a request or a record will, and changing `tabs`, `value`, `variant`, `activation`, the named slot of the panel, the event `nph-tab-change`, the names of the scroll arrows or the invalid-input rule later requires redoing every consumer. All five points are answered (D-1 to D-5, 16/11/2026); the balloon of the cut tab (D-1) and the default names of the arrows (D-2) were applied in the code with DSA-82 (P127) | Anatomy and behavior: documentation accepted by Indiane on 09/11/2026. API and semantics reviewed in the pull request that brings them |
| **P116** | API and semantics of `nph-sidebar`; the focus hook of `nph-button`; the disclosure of the subitem and of the rail button (amends P98) | 11/11/2026 | Low now. No piece consumes the sidebar yet; the application shell will, and changing `items`, `mode`, `open`, the events, the flyout panel or the focus hook later requires redoing every consumer. The four points are answered (D-1 to D-4, 16/11/2026); the dark logo (D-2) stays provisional until the brand team confirms the version | Anatomy and behavior: documentation accepted by Indiane on 09/11/2026. API and semantics reviewed in the pull request that brings them |
| **P117** | API and semantics of `nph-stepper` | 11/11/2026 | Low now. No piece consumes it yet; a sign-up, a hiring or a setup form will, and changing `steps`, `current`, `non-linear`, the hidden status texts, `step-text`, the event `nph-step-select`, the narrow width or the invalid-input rule later requires redoing every consumer. D-1 to D-5 are answered (16/11/2026); the cut pending step (D-4) is a focusable element with a role and `aria-disabled` since DSA-82 (P127) | Anatomy and behavior: documentation accepted by Indiane on 10/11/2026. API and semantics reviewed in the pull request that brings them |
| **P118** | API and semantics of `nph-tree` | 11/11/2026 | Low now. No piece consumes it yet; the Tree Select and the Tree Table will, and changing `items`, the state properties `selection`, `selected`, `checked` and `expanded`, the cascade, the events `nph-tree-toggle`, `nph-tree-select`, `nph-tree-check` and `nph-tree-load`, the load on demand, the texts of the consumer or the invalid-input rule later requires redoing every consumer. D-1 and D-2 are answered (16/11/2026): keep both trees, and the focus border stays on top of the disabled item | Anatomy and behavior: documentation accepted by Indiane on 11/11/2026. API and semantics reviewed in the pull request that brings them |
| **P119** | API and semantics of `nph-file-upload` | 11/11/2026 | Low now. No piece consumes it yet; a form that attaches files will, and changing `files`, the validation and its reasons, the events `nph-file-upload-add`, `nph-file-upload-remove` and `nph-file-upload-retry`, the texts of the consumer, the compact format or the invalid-input rule later requires redoing every consumer. D-2 to D-5 are answered (16/11/2026) and applied in the code with DSA-82 (P127): the description of the button and the single error message; the dashed border token (D-1) was answered (26/11/2026) and applied in DSA-74: the zone reads `file-upload/border-style`, which points to `core/border-style/dashed` | Anatomy and behavior: documentation accepted by Indiane on 10/11/2026. API and semantics reviewed in the pull request that brings them |
| **P120** | API and semantics of `nph-scheduler` | 13/11/2026 | Low now. No piece consumes it yet; a product screen will, so changing `events`, `calendars` and `labels`, the instant format, the events `nph-event-click` and `nph-date-change`, the slots `detail` and `detail-footer`, the order of Tab or the invalid-input rule later requires redoing every consumer. D-1 to D-7 are answered (16/11/2026); the own date grid stays provisional until the date-picker grid has a task (D-1) | Anatomy and behavior: documentation accepted by Indiane on 12/11/2026. API and semantics reviewed in the pull request that brings them |
| **P121** | API and semantics of `nph-collapsible`; the disclosure trigger of `nph-button` (amends P68) | 13/11/2026 | Low now. No piece consumes the collapsible yet, and the amendment to `nph-button` only adds; the accordion item and the vertical stepper will, and changing the properties `type`, `appearance`, `indicator`, `size`, `open`, `label`, `open-label`, `description` and `icon`, the event `nph-toggle`, the content slot, the state written on the native button of the `nph-button`, the texts of the consumer or the invalid-input rule later requires redoing every consumer. D-1 to D-3 are answered (16/11/2026); the exception to the motion rule of `design.md` (D-3) waits for Indiane's release to be written there. The `aria-expanded` and the `controls` that `nph-button` now hands to its native button are covered by the tests of both pieces | Anatomy and behavior: documentation accepted by Indiane on 12/11/2026. API and semantics reviewed in the pull request that brings them |
| **P122** | `nph-combobox`: the free text variant (extends P95) | 14/11/2026 | Low now. No piece consumes the variant yet, and the arrow variant does not change, so changing the attribute `free-text`, the attribute `no-suggestions-label`, the rule that the typed text is the value (`value` and `query`, with a pick writing the text of the suggestion), the events `input`, `change` and `nph-search`, the keyboard with no suggestion active while typing, the status region outside the list, the IME rule or the invalid-input rules later requires redoing every consumer. D-1 and D-2 are answered (16/11/2026); the support for D-1 is GOV.UK accessible-autocomplete, not the APG example | Anatomy and behavior: documentation accepted by Indiane on 12/11/2026. API and semantics reviewed in the pull request that brings them |
| **P123** | API and semantics of `nph-command`; three options and the close origins of `nph-dialog` (amends P87) | 14/11/2026 | Low now. No screen consumes the palette yet; the search of the side menu will, so changing `items`, the texts, the events `nph-run` and `nph-search`, the origins of `nph-close`, the keys, the shortcut rule or the invalid-input rule later requires redoing every consumer. The options of the dialog only add and are off by default. D-1 to D-4 are answered (16/11/2026); the position near the top (D-1) entered with DSA-85, through a fourth option of the dialog | Anatomy and behavior: documentation accepted by Indiane on 12/11/2026. API and semantics reviewed in the pull request that brings them |
| **P124** | The panel menu navigation of `nph-sidebar`: the `navigation` property, the open state, the third level in place (extends P116) | 15/11/2026 | Low now. No piece consumes the sidebar yet; the application shell will, and changing the name or the values of `navigation`, the shape of `items` (the child with `options` and its `expanded`), the way the open groups are kept or the event `nph-group-toggle` later requires redoing every consumer. D-1 to D-3 are answered (16/11/2026); a new current page opens its parent groups since DSA-82 (P127) | Anatomy and behavior: documentation accepted by Indiane on 11/11/2026. API and semantics reviewed in the pull request that brings them |
| **P126** | API and semantics of `nph-menubar`; the focus border and the submenu gap of the dropdown item (amends P92 and P113) | 16/11/2026 | Low now. No piece consumes the bar yet; the header of an application will, and changing `menus`, `open-menu`, `open-submenu`, `label`, `more-label`, `narrow`, `menu-label`, the event `nph-item-select` (with `menu`), the overflow rule or the invalid-input rule later requires redoing every consumer. The focus border of the dropdown and context-menu item changes color only, and the submenu of the context menu moves 4 px. The open top item in focus (D-1), Enter and Space on a choice and the click on a multiple choice (D-2), the click that opens with no item shown (D-3) and the panel that is not an instance in code (D-4) wait for Indiane | Anatomy and behavior: documentation accepted by Indiane on 16/11/2026. API and semantics reviewed in the pull request that brings them |
| **P127** | The answers of 2026-11-16 applied in the code: the technical choices (amends P68, P77 and P83) | 17/11/2026 | Low now. The changes only add or loosen: a balloon on an element with an explicit `tabindex`, a `description` on `nph-button`, a flag a control may declare to `nph-field`, a default name for the scroll arrows of `nph-tabs`, a role on a cut pending step, and the groups of the panel menu that open for a new current page. Changing the role of the step, the default names or the rule of the panel menu later requires redoing every consumer that reads them | The answers come from Indiane, recorded in the tasks (four of them decided by Claude by her delegation, DSA-71 D-1, DSA-73 D-4, DSA-74 D-2 and DSA-76 D-3). The technical choices are reviewed in the pull request that brings them |
| **P128** | API and semantics of `nph-resizable` | 17/11/2026 | Low now. No piece consumes the group yet; a desktop work area will, and changing `direction`, `disabled`, `hide-collapse-button`, `collapse-label`, `expand-label`, `sizes`, the attributes `default-size`, `min-size`, `max-size` and `collapsed-size` of a panel, the event `nph-resize`, the scale of the ARIA values, the keys or the invalid-input rule later requires redoing every consumer. The collapse button on a touch screen (D-1) and the handle with the collapse button off (D-2) wait for Indiane | Anatomy and behavior: documentation accepted by Indiane on 16/11/2026. API and semantics reviewed in the pull request that brings them |
| **P129** | API and semantics of `nph-carousel` | 18/11/2026 | Low now. No piece consumes the carousel yet; a gallery, a featured list or a welcome tour will, and changing `layout`, `index`, `hide-arrows`, `hide-indicators`, `counter`, the six names, the event `nph-slide-change`, the meaning of `index` in the several layout, the roles, the keys or the invalid-input rule later requires redoing every consumer. The arrow that is not focusable at the ends (D-1) waits for Indiane; the color of the arrow icon through an internal variable of `nph-button` is for Elvys to confirm in the pull request | Anatomy and behavior: documentation accepted by Indiane on 16/11/2026. API and semantics reviewed in the pull request that brings them |
| **P130** | API and semantics of `nph-card` | 18/11/2026 | Low now. No piece consumes the card yet; a collection of items, the summary of a record and a detail page will, and changing `type`, `surface`, `media`, `density`, `disabled`, `loading`, `heading`, `heading-level`, `description`, `icon`, `href`, `loading-label`, `hide-divider`, `items`, the slots by zone name, the stretched link, the touch rule, the narrow container rule or the invalid-input rule later requires redoing every consumer. The long key or value of the section list (D-1), the loading card with media (D-2) and the width of the narrow container (D-3) wait for Indiane | Anatomy and behavior: documentation accepted by Indiane on 17/11/2026. API and semantics reviewed in the pull request that brings them |
| **P131** | Browser tests of the Azure pipeline in a private network namespace (extends P106) | 18/11/2026 | Low. Only the pipeline and one script change; going back is removing the `node scripts/in-private-netns.mjs` prefix from two steps. Where the namespace is not available the tests run as before, with a warning | Not a component decision. Reviewed in the pull request that brings it; the merge is the approval. Amendment of 08/12/2026 (60 s per story, 60 minutes for the Test job) proposed in PR #317 |
| **P132** | API and semantics of `nph-timeline` | 18/11/2026 | Low now. No piece consumes the timeline yet; the history of a record and the progress of a request and its approval will, and changing `items`, `type`, `label`, `labelledBy`, `has-more`, `loading`, `live`, the texts of the host, the events `nph-timeline-action` and `nph-timeline-more`, the slot named as the `id` of an item, the paint of the connector line, the focus of the last batch of Show more, the announcements or the invalid-input rule later requires redoing every consumer. The number of skeleton rows (D-1), the look of the item that takes the focus (D-2) and the current status on the history (D-3) wait for Indiane | Anatomy and behavior: documentation accepted by Indiane on 17/11/2026. API and semantics reviewed in the pull request that brings them |
| **P133** | API and semantics of `nph-date-picker` and `nph-calendar` | 18/11/2026 | Low now. No piece consumes the date picker yet; the filters of a report, a due date in a form and the scheduler adjustment (the `nph-calendar` grid replaces its own) will, and changing `mode`, `size`, `value`, `start`, `end`, `min`, `max`, `unavailable`, `month`, `months`, `week-start`, `now`, `labels`, `name`, `start-name`, `end-name`, `open`, the event `change`, the events `nph-pick` and `nph-month-change`, the date text `YYYY-MM-DD`, the internal control row, the seven shortcuts, the typed date rules, the keys or the invalid-input rule later requires redoing every consumer. D-1 to D-11 were answered on 18/11/2026 (P135 changes D-2, D-5, D-6, D-9 and D-10); the measures with no token (D-12) were decided on 29/11/2026 and read tokens since DSA-130; a typed Start or End with the panel closed (D-13) and the page margin of the narrow switch (D-14) wait for Indiane | Anatomy and behavior: documentation accepted by Indiane on 17/11/2026. API and semantics reviewed in the pull request that brings them |
| **P134** | API and semantics of `nph-rich-option` and of the rich option of `nph-option` | 18/11/2026 | Low now. No form consumes the card yet; a plan or delivery choice, a list of settings and the people list of a combobox will, and changing `control`, `checked`, `name`, `value`, `text`, `description`, `icon`, `shortcut`, `keyShortcuts`, `invalid`, `disabled`, the events `input` and `change`, the role held by the card, the radio group by `name`, `rich` and `description` on `nph-option`, the `keyboard` property the lists write, the `rich` and `description` of the combobox entries or the invalid-input rule later requires redoing every consumer. D-4 follows the provisional rule of the task and waits for Indiane | Anatomy and behavior: documentation accepted by Indiane on 18/11/2026. API and semantics reviewed in the pull request that brings them |
| **P135** | `nph-date-picker` and `nph-calendar`: the answers of 18/11/2026 (D-2, D-5, D-6, D-9, D-10 and the header of the large grid) | 19/11/2026 | Low now, as P133: no piece consumes the date picker yet. Changing the property `allowsNonContiguousRanges`, the periods of the shortcuts and when one is disabled, the arrows on the outer edges of the range, the views in two columns, the height of the views or the header of the large grid later requires redoing every consumer. D-15 to D-18 wait for Indiane, with D-13 and D-14 (D-12 was decided on 29/11/2026, DSA-130) | Answers of the design owner on 18/11/2026 (evidence of DSA-96). API and semantics reviewed in the pull request that brings them |
| **P136** | API and semantics of `nph-accordion` and `nph-accordion-item` | 23/11/2026 | Low now. No piece consumes the accordion yet; the details of a record, frequently asked questions, the steps of a setup and the filters of a side panel will, and changing `appearance`, `expansion`, `size`, `heading-level`, the properties of the item (`label`, `description`, `start`, `icon`, `media-src`, `start-label`, `tag`, `status`, `status-label`, `indicator`, `open`, `disabled`, `persistent`), the event `nph-toggle`, the rules of the single expansion, the region rule or the invalid-input rule later requires redoing every consumer. | Anatomy and behavior: documentation accepted by Indiane on 19/11/2026. API and semantics reviewed in the pull request that brings them |
| **P137** | API and semantics of `nph-popconfirm` | 23/11/2026 | Low now. No piece consumes the popconfirm yet; deleting a row that goes to the trash, leaving the editing of one item and sending a request for approval will, and changing `type`, `size`, `side`, `align`, `arrow`, `hide-icon`, `confirm-label`, `cancel-label`, `loading`, `return-focus-to`, the events `nph-confirm` and `nph-cancel` with their `source`, the rule that Confirm closes unless `preventDefault` is called, the Tab kept between the two buttons or the initial focus by type later requires redoing every consumer. | Anatomy and behavior: documentation accepted by the design owner on 19/11/2026; D-1, D-2 and D-3 answered on 22/11/2026. API and semantics reviewed in the pull request that brings them |
| **P138** | API and semantics of `nph-tree-select`, and the rows of `nph-tree` as a module | 24/11/2026 | Low now. No piece consumes the tree select yet; a destination folder, the files of a submission and a contract in a large tree will, and changing `mode`, `value` and `values`, the id as the value, `nph-tree-load` and `nph-tree-toggle` with the detail of `nph-tree`, the rows drawn in the shadow root of the field, or the parent carrying its children in `values` later requires redoing every consumer. | Documentation accepted by the design owner on 18/11/2026; D-1 answered the same day. API and semantics reviewed in the pull request that brings them |
| **P139** | API and semantics of `nph-chart`, and D3 as a math utility | 24/11/2026 | Low now. No piece consumes the chart yet; a dashboard card, a report and a trend line in a card will, and changing `type`, `state`, the shape of `categories` and `series` (a donut slice is a series), `highlight`, `goal`, the string properties, the events `nph-retry` and `nph-series-visibility-change`, the keyboard on the data or the D3 modules later requires redoing every consumer. | Documentation accepted by the design owner on 22/11/2026; D-1 to D-5 answered the same day; chart library chosen by the architect on 23/11/2026. API and semantics reviewed in the pull request that brings them |
| **P140** | API, announcement, keyboard and queue of `nph-toast-region` | 25/11/2026 | Low now. Every toast of an application will go through the region, and changing the declarative API (children and `nph-close`), the limit of three and the queue, the `paused` property and the `escape` source of the `nph-notification`, F6 and Esc, or the live regions later requires redoing every consumer and the announcement of every toast. | Documentation accepted by the design owner on 22/11/2026; D-1 of DSA-100 answered the same day. API and semantics reviewed in the pull request that brings them |
| **P141** | API and semantics of `nph-tree-table`, built on `nph-data-table` | 26/11/2026 | Low now. No piece consumes the tree table yet; a units by region list, an account plan and a project with stages will, and changing the rows (`children`, `branch`, `error`), `nph-row-load`, the cascade of `selected`, the error row and its roles, the Tab stop of the row or the protected members `nph-table` and `nph-data-table` now offer later requires redoing every consumer. | Documentation accepted by the design owner on 22/11/2026; D-1 and D-2 of DSA-102 answered the same day. API and semantics reviewed in the pull request that brings them |
| **P142** | `nph-button`: the corners at a junction, the focus halo hook and the tooltip of an icon-only menu trigger (extends P116 and P77) | 26/11/2026 | Low now. No piece consumes the hooks yet; `nph-split-button` (DSA-109) will, and renaming a hook or changing the rule of the tooltip later requires redoing the consumer. | Pend. 2, 7, 12 and 13 of the `nph-split-button` accepted by the design owner on 22/11/2026 and kept on 23/11/2026. API and semantics reviewed in the pull request that brings them |
| **P143** | API and semantics of `nph-rich-text-editor`, Lexical as the editing library and the square `nph-togglebutton` | 30/11/2026 | Low now. No piece consumes it yet; a comment, a task description or a note will, and changing `value` and its clean marks, the `texts` property, the events, the link rule, the editing library or the `shape` of the `nph-togglebutton` later requires redoing every consumer. The editing library was chosen by the code owner on 30/11/2026 | Anatomy and behavior: documentation accepted by Indiane on 22/11/2026 and D-1 answered on 23/11/2026. API and semantics reviewed in the pull request that brings them |
| **P144** | The repository as an npm workspaces monorepo, with `@iatec/nephos` in `packages/web-components` (amends P03 and P75) | 30/11/2026 | Medium. Every path of the package changes once, in `DSA-134`; changing the folder, the names or the lockstep later moves the package and its documents again, and the framework packages will depend on them | Agreed by Helielton and Elvys on 27/11/2026. Reviewed in the pull request that brings it, where Indiane's confirmation is requested, because she adopted P03 |
| **P145** | The behaviors package `@iatec/nephos-behaviors`, private and bundled into `@iatec/nephos` (extends P03 and P144) | 30/11/2026 | Medium. Every migrated component imports it, and changing the three layers, the names or the rule that a migration is identical later requires redoing every consumer | Agreed by Helielton on 30/11/2026. Reviewed in the pull request that brings it |
| **P146** | The Angular package `@iatec/nephos-angular`, the proof app and the rules that allow them (amends P144 items 1 and 9; extends P75 and P145) | 01/12/2026 | Medium. Nothing consumes the package yet; changing the names, the entry points, the form of the configuration or the routing principle after the first application uses them requires redoing every consumer | Brought by `DSA-141`. Reviewed in the pull request that brings it |
| **P147** | The React package `@iatec/nephos-react`: wrappers made with `@lit/react` and the hooks of the platform (extends P144 and P146) | 03/12/2026 | Medium. Nothing consumes the package yet; changing the names, the entry points or the rule for events after the first application uses them requires redoing every consumer | Brought by `DSA-168`. Reviewed in the pull request that brings it |
| **P148** | `nph-dialog`: the event `nph-open-change`, fired when the entry and the exit have finished (extends P87) | 03/12/2026 | Low. It only adds API: no look, token, variant or state changes. Renaming the event or changing its detail after a consumer listens to it requires changing the consumer | Brought by `DSA-142`. Reviewed in the pull request that brings it |
| **P149** | `nph-button`: the text in the default slot, and the `text` property deprecated (amends P68) | 03/12/2026 | Medium. Every consumer of the button writes its text; the property stays for one release candidate so a consumer moves at its own pace, and removing it later breaks the consumer that did not move | Brought by `DSA-166`. Reviewed in the pull request that brings it |
| **P151** | The Vue package `@iatec/nephos-vue`: wrappers made by a runtime of the package, `v-model` from a table of its own, the plugin and the composables of the platform (extends P144, P146, P147 and P150) | 07/12/2026 | Medium. Nothing consumes the package yet; changing the names, the entry points, the table of `v-model` or the rule for events after the first application uses them requires redoing every consumer | Brought by `DSA-179`. Reviewed in the pull request that brings it |
| **P153** | The React and Vue packages are published, in lockstep with `@iatec/nephos` and `@iatec/nephos-angular` (amends P147 item 14 and P151 item 14; extends P75, P144 and P146) | 08/12/2026 | Medium. The names and the exact peer are what a consumer writes in a lockfile; a version in the feed can never be replaced, so the first `rc` of each package fixes its content for good | Brought by `DSA-197`. Reviewed in the pull request that brings it; the merge is the approval |
| **P154** | Oxlint runs on this repository, with its own configuration and a count of its warnings (amends the out-of-scope item of the amendment of DSA-202 to P152; extends P75) | 14/12/2026 | Low. A linter that fails the pipeline on an error, and on a rule that reports more than `scripts/lint-baseline.json`; it changes no component and no package | Brought in this pull request. Reviewed in the pull request that brings it; the merge is the approval |
| **P155** | Two skills for whoever changes this repository, in `.kiro/skills/`, each with a script and scenarios written first (extends P152 and P154) | 14/12/2026 | Low. Text and scripts that read the repository and write nothing; they change no component and no package | Brought in this pull request. Reviewed in the pull request that brings it; the merge is the approval |
| **P156** | The stable version `5.0.0`, published under `latest` (amends the out-of-scope item of P75; extends P144, P146 and P153) | 22/12/2026 | Medium. A version in the feed can never be replaced, and `latest` is what a consumer gets with no tag: after `5.0.0`, a change of the API goes through a new major or a deprecation | Approved by Helielton on 22/12/2026. Reviewed in the pull request that brings it; the merge is the approval |

**Outside this note, still awaiting his confirmation:** license, CI variable,
credential and platform of **Font Awesome Pro**. See `PO-001` in the vault.

> **Status of all decisions in this note:**
> *Decision adopted by Indiane on 24/08/2026 (P21 on 26/08/2026, P62 on
> 27/08/2026) — reviewed and approved by Elvys on 28/08/2026, item by item,
> except P62.4.*
>
> Elvys formally reviewed and approved P01, P02, P03, P17, P19, P20, P21, P62.1,
> P62.2 and P62.3 as they were recorded. For P62.4, he did not approve
> recording the divergence without a correction: he decided to migrate the generator to `rem`
> (see P62.4). These decisions apply to the current work and remain
> revisable: changing them now requires the same rite as always —
> technical conflict explained, proposal recorded, human review.

Before this note, the five were recorded as open pending items,
delegated to Elvys. They left that state on 24/08/2026, to unblock the
continuity of the work. The record that they were pending items is preserved on
purpose: they are **current and revisable** decisions, not closed decisions.

---

## P01 — Component encapsulation

**Decision.** Future components with the `nph-` prefix will use **open Shadow
DOM**.

**Reason.** It encapsulates the internal styles and protects the visual implementation,
while keeping inspection, debugging and testing feasible.

**Scope.** It only starts to apply when the first component is created.

**Impact.** Every `nph-*` component is born with Shadow DOM in open mode.
Outside styles do not leak into the component, and the internal CSS does not leak
into the page. This makes P02 mandatory: without a public customization
API, encapsulation would make the component impossible to theme.

**Out of scope.** Closed Shadow DOM, which must not be used. Creating any
component in this task.

**Status.** Decision adopted by Indiane on 24/08/2026 — reviewed and approved
by Elvys on 28/08/2026.

---

## P02 — Customization and CSS exposure

**Decision.** The public visual customization API will use **CSS custom
properties**, for tokens and for customization. Internal parts that
need to be styled from outside may be exposed with **`::part`**.
Internal CSS classes **are not public API**.

**Reason.** It allows theming and the planned adjustments without turning internal
classes into a contract with the consumer — which would freeze the implementation and
prevent refactoring.

**Scope.** It only starts to apply when the first component is created.

**Impact.** It defines the boundary between what is contract and what is internal:
custom properties and `::part` are stable and versioned; class names
inside the Shadow DOM may change at any time. A consumer that
depends on an internal class breaks without warning, and that does not count as a regression.

**Out of scope.** Creating styles, parts or components in this task. Defining
which specific parts each component will expose — that is decided in the spec of
each piece.

**Status.** Decision adopted by Indiane on 24/08/2026 — reviewed and approved
by Elvys on 28/08/2026.

---

## P03 — Project organization

**Decision.** The future directory pattern is this one, without creating unnecessary
empty directories:

```text
src/
  components/
    <nome-do-componente>/
      <nome-do-componente>.ts
      <nome-do-componente>.css
      <nome-do-componente>.stories.ts
      <nome-do-componente>.test.ts
  tokens/
    source/
    generated/
  styles/
  shared/
docs/
```

The structure Storybook already created is preserved. Stories and tests sit
next to the component they belong to.

**Reason.** Keep the implementation, style, story and test of a piece in the same
place, so that the component is readable and movable as a unit.

**Scope.** Future pattern. None of these directories is created now, except
`docs/`, which exists because this note lives in it.

**Impact.** `src/tokens/source/` and `src/tokens/generated/` materialize P17:
the versioned JSON goes in `source/`, the generated CSS goes in `generated/`.

**Out of scope.** Creating `src/`, `src/components/`, `src/tokens/`,
`src/styles/` or `src/shared/` in this task. Creating components.

**Divergence resolved in the first component.** The Storybook configuration
includes the stories in `src/components/**/*.stories.ts`, and the structure started
using TypeScript according to this pattern. The history of this divergence explains the
scope of P03; it does not authorize future changes.

**Annotation of 30/11/2026.** P144 keeps this pattern and moves it, as it is, into the
package folder `packages/web-components/`: `src/components/<name>/`, `src/tokens/source/`,
`src/tokens/generated/`, `src/styles/` and `src/shared/` live under that folder, and `docs/`
stays at the root. Until the move of `DSA-134` lands, the paths above still hold at the root.

**Status.** Decision adopted by Indiane on 24/08/2026 — reviewed and approved
by Elvys on 28/08/2026.

---

## P17 — Token format and consumption

**Decision.** Tokens versioned in the repository will use **JSON** as the
source format. **CSS custom properties** will be the **generated** format for
consumption in the browser.

**Canonical source by responsibility.**

- **Figma** is the visual source: it defines and validates values, modes, aliases and
  design intent.
- `design.md` is the human and agentic contract: it explains usage, accessibility,
  naming and constraints. It is not the generation file.
- **JSON** will be the versioned technical source of the audited values that enter
  the repository.
- The **CSS custom properties** will be generated from the JSON and must not be edited
  by hand.

Until the Figma ↔ documentation audit is finished, no value enters the
JSON. **Do not create tokens with fictitious or unaudited values.**

**Reason.** JSON is tool-readable and serves as the source to generate other
formats; CSS custom properties are what the browser consumes and what P02
defines as public API.

**Scope.** No token value enters the repository before the audit.

**Impact.** It creates a generation step between source and consumption: the JSON is
edited, the CSS is generated and must not be edited by hand. The generation tool
has not been chosen yet.

**Out of scope.** Creating token files, migrating values from Figma to
code, choosing a generation tool and writing the token build script.

**Compatibility with [`design.md`](../design.md).** The existing YAML in
`design.md` remains as documentation of the contract until its migration and
validation in the repository. After the audit, the JSON will be the technical source of the
values; `design.md` will keep explaining the criteria and must point to the
JSON, without duplicating values that could diverge.

**Status.** Decision adopted by Indiane on 24/08/2026 — reviewed and approved
by Elvys on 28/08/2026.

---

## P19 — Storybook, tests and publishing

**Decision.**

- Keep `@storybook/web-components-vite`.
- `npm run storybook` for local development.
- `npm run build-storybook` as build validation.
- Stories will sit next to the components when these are created.
- The Storybook build must run in CI on pull requests, once the
  workflow is created.
- Initially, the result will be made available only as a **private CI
  artifact**.

**Reason.** Consolidate as a working choice what is already configured and
working, and fix build validation before there are components, without
exposing anything publicly while the system is under construction.

**Scope.** The two commands apply from now on. CI applies from the moment
the workflow exists.

**Impact.** It ends the provisional status of `@storybook/web-components-vite`,
which until 24/08/2026 was listed as a bootstrap choice to be confirmed. npm remains
the package manager by the same continuity decision. CI and its private
artifact are rules for the future workflow; this note does not state that they already
exist.

**Out of scope.** Public publishing, GitHub Pages, external environment, deploy
and definitive test configuration. Creating the CI workflow. Interaction and
accessibility tests will be defined with the first real component.

**Annotation of 15/10/2026.** P70 defines the package entry points and the import
line of each component. Public publishing stays out of scope.

**Annotation of 15/10/2026.** P72 defines the accessibility tests: the deferral to
"the first real component" is closed.

**Amended by P75 (19/10/2026).** P75 publishes release candidates of the package to a
private feed. Public publishing, GitHub Pages and the CI workflow stay out of scope.

**Annotation of 26/10/2026.** At Elvys's request, the Azure Pipeline that publishes the
package (`azure-pipelines.yml`, `docs/release.md`) also runs `npm run build-storybook` in its
Build stage, on pull requests to `v/5.0.0`, on release tags and on manual runs, and publishes
`storybook-static/` as the private pipeline artifact `storybook`. This is the private CI
artifact the decision foresees; the decision itself does not change. The team hosts the
folder; public publishing, GitHub Pages, an external environment and deploy stay out of
scope. The static build carries Font Awesome Pro artwork, so making it reachable outside
IATec is a license decision for Indiane (`PO-001`). Reviewed in the pull request that brings
it; the merge is the approval.

**Annotation of 16/11/2026.** At Elvys's request, the Storybook leaves the pipeline of P75
and gets its own Azure Pipeline, `azure-pipelines.storybook.yml`. It runs `npm run
build-storybook` on `v5.*` tags and on manual runs and publishes `storybook-static/` as the
Build artifact `files`, the pattern of the org releases, for a release to consume; on a pull
request to `v/5.0.0` it only builds, as a check, and publishes nothing. The pipeline of P75
(`azure-pipelines.yml`) keeps only the build, the tests and the feed, and its pipeline artifact
`storybook` no longer exists. The two are not tied: a broken Storybook no longer fails the
release candidate build, and a tag can publish a version while the Storybook pipeline fails.
The artifact stays a private CI artifact; the decision itself does not change. The pipeline
hosts nothing and does not create or change a release. Hosting it outside IATec stays a
license decision (Font Awesome Pro, `PO-001`, Indiane); public publishing, GitHub Pages, an
external environment and deploy stay out of scope. This annotation replaces the one of
26/10/2026 where they differ. Reviewed in the pull request that brings it; the merge is the
approval.

**Annotation of 24/11/2026.** At Elvys's request, the pipeline of 16/11/2026 also builds and
publishes the Build artifact `files` on every push to `v/5.0.0` (each merge), besides the
`v5.*` tags and manual runs. Since it was created, every automatic run had been a pull
request run, which publishes nothing, so a release that consumes `files` found no artifact
until a tag or a manual run. The branch trigger uses `batch: true`, so merges that arrive
during a run are gathered into one run of the latest commit. A pull request to `v/5.0.0`
still only builds. The trigger lives in the YAML; the pipeline definition in Azure DevOps
does not override it. The artifact stays a private CI artifact and the pipeline still hosts
nothing and does not create or change a release; which run a classic release takes is a
setting of the release definition, outside the repository. Hosting it outside IATec stays a
license decision (Font Awesome Pro, `PO-001`, Indiane); public publishing, GitHub Pages, an
external environment and deploy stay out of scope. This annotation replaces the one of
16/11/2026 where they differ (builds on `v5.*` tags and manual runs only). Reviewed in the
pull request that brings it; the merge is the approval.

**Status.** Decision adopted by Indiane on 24/08/2026 — reviewed and approved
by Elvys on 28/08/2026.

---

## P20 — Generation tool and public theme contract

This decision **complements P17**, which fixed JSON as the source format and CSS
custom properties as the generated format, but left the tool open.

**Decision.**

- The generation tool is **Style Dictionary v5**.
- The public theming contract is **two independent attributes**:
  `data-nph-brand` and `data-nph-color-scheme`.
- The public values of `data-nph-color-scheme` are **`light`** and **`dark`**.
- The values of `data-nph-brand` are the names of the verticals: `sistemas`,
  `gerencial`, `educacao`, `comercial`, `financeiro`, `igrejas`, `rh`.
- The namespace of the DTCG extensions is **`com.iatec.nephos`**.

**Reason.** The tool was chosen by requirement, not by popularity:
it must support **layers**, **aliases** and **modes**. Style Dictionary treats
aliases as first-class syntax and, with `outputReferences`, emits
`var(--outro-token)` instead of flattening the alias into a literal — the requirement that
eliminates the alternatives. Layers come from the organization of the source files; modes
come from one output per mode, each with its own selector. It is pure Node, with no
coupling to a Figma plugin, consistent with the npm already fixed by P19.

Technical identifiers stay in English. Brand values stay in
Portuguese because they are proper names of the verticals, not technical terms.

**Scope.** Applies from now on to `src/tokens/`. It does not change P17, which remains
the source of the rule on format and responsibility per layer.

**Impact.**

1. `style-dictionary` comes in as the first `devDependency` outside Storybook.
2. `src/tokens/generated/` now contains a versioned, generated artifact, which
   must **never** be edited by hand. The build is deterministic so that, in the
   future CI, an empty `git diff` check is possible.
3. Brand and scheme become an **HTML contract**: the consumer puts both
   attributes on the root element. Omitting both delivers Sistemas in light.
4. DTCG has no native modes; the mode format in
   `$extensions["com.iatec.nephos"].modes` is a Nephos convention. Switching
   tools preserves the JSON, but requires rewriting the step that applies the modes.
5. **Recorded limitation:** Style Dictionary 5.5.2 serializes `duration` in
   the DTCG structured form as `[object Object]`. The source remains
   structured; the conversion happens only at output, through a custom transformer. There is
   a validation that aborts the build if `[object Object]` reappears.
6. **Amended on 16/11/2026 (DSA-85, for DSA-80 D-1):** the build takes a `dimension` in `%`, emitted as it is (`16%`)
   with no `rem` conversion, and stops on any unit other than `px` and `%` (`DIMENSION_UNITS` in
   `scripts/tokens-lib.mjs`). The two paths of the build can be moved with `NEPHOS_TOKENS_SRC` and `NEPHOS_TOKENS_OUT`
   only so that `npm run test:tokens` can build a copy of the sources; no script and no pipeline sets them. No token was
   created or changed.

**Out of scope.** Creating a CI workflow. Publishing. Generating formats other than CSS.
Migrating effect styles, text styles or the postponed primitives.

**Status.** Decision adopted by Indiane on 24/08/2026 — reviewed and approved
by Elvys on 28/08/2026.

---

## P21 — Technical plan of the first component: `nph-icon`

**Decision.** For the first component, adopt the decisions below until there is a
concrete technical conflict or a later review by Elvys:

1. Implement `nph-icon` in Lit, with open Shadow DOM, inline SVG and a closed
   map of the 93 approved icons. The package is Font Awesome Pro on line 6,
   using the `regular` and `solid` SVG packages; each approved name has both
   artworks. The exact version is only pinned after an authenticated query to the registry, at
   the authorized moment of installation.
2. The approved public contract is `name` required, `variant=regular` by
   default, with `solid` available for each name of the approved collection, `size`
   required in `sm|md|lg` and `label` optional. `label` absent, empty or
   containing only spaces after `trim` makes the icon decorative. There are no slots,
   events, focus, click, touch, color property or initial `::part`.
3. The drawing of `eye`, `eye-slash` and `star` may overflow horizontally,
   centered and without clipping or rescaling, inside a square box scaled by
   height. `space/inline-tight` belongs to the container that composes icon and text.
4. Invalid input renders no icon and emits `console.error` only in
   development. There is no visual fallback or free size.
5. Adopt strict TypeScript, stories next to the component and Vitest in
   browser mode as the validation base of the first component. The implementation
   includes story discovery in `src/components/**`, in-browser tests for
   `currentColor` and custom properties, and `build-storybook`.
6. The policy adopted for credentials is: no value in a versioned file;
   local configuration protected from Git; reference to the variable
   `FONTAWESOME_NPM_AUTH_TOKEN` only where needed; and the CI secret
   configured outside the repository. The future CI validates installation, tests and
   `build-storybook` on pull requests, with a private artifact.
7. Indiane accepts the risk of starting the implementation before Elvys's review.
   The local protection rule was applied through an `.npmrc` ignored by Git; this
   does not replace Elvys's later review of license, CI and platform.
8. The Storybook organization of `nph-icon` separates `Docs / Documentação`, for
   reading the contract, from `Docs / Icons Overview`, for the searchable catalog
   of the closed core of 93 icons, and from `Validação`, for variants, sizes,
   color inheritance, accessibility and invalid input. The documentation page is
   derived and points to the canonical sources; it installs no addon, MDX or new
   dependency, does not change the public API and creates no icon, token or variant. Search
   is a behavior of the Storybook page, not of the Web Component.

**Reason.** The technical plan was prepared and reviewed against the working clone,
the approved contract of the component and decisions P01, P02, P03, P17 and P19. The
decisions remove ambiguities of API, behavior, tests and security. The
protection against accidental inclusion of the local configuration was applied; the
technical review by Elvys remains later and mandatory.

**Scope.** This note decides the implementation plan of `nph-icon`. It does not create
dependencies, component files, CI, secrets, local configuration or
publishing.

**Impact.**

- Claude — code may implement P21 before Elvys's review, without exposing
  or versioning a credential and without creating CI.
- Copilot updates the spec and the Register with the implementation evidence,
  Storybook and tests after the verifiable delivery.
- CI remains nonexistent until its technical creation in a change of its own.

**Out of scope.** Creating or exposing a credential, configuring a secret, creating a
workflow, publishing Storybook or implementing another component.

**Status.** Decision adopted by Indiane on 26/08/2026 — implementation
authorized under formal risk acceptance; organization of `Docs / Documentação`,
`Docs / Icons Overview` and `Validação` approved by Indiane on 26/08/2026;
reviewed and approved by Elvys on 28/08/2026.

**Amendment I7, 08/09/2026 — absorbed by the matrix of 14/09/2026.** The original
wording of P21 restricted `solid` to `star`. I7 authorized `circle-info` in
`solid` because the `regular` outline disappears next to text, especially in
light mode; `regular` remains the default. On 14/09/2026 the approved Figma documentation
extended `solid` to all 93 names; items 1 and 2 already describe that
collection. This note records the reason for I7 and neither reopens nor reduces the current map.

**Amendment — Light as the default style.** The `regular` SVG package was replaced
by `light` (`@fortawesome/pro-light-svg-icons`, same pinned version), and
`variant=regular` by `variant=light` as the default; `solid` is unchanged. This
replaces `regular` in items 1 and 2 and the sentence "`regular` remains the
default" of amendment I7, which stay above as the record. `regular` is no longer a
valid value and has no alias. Reason: at 16 px Regular draws a 1.5 px stroke and
Light 1.0 px, the same weight as the text, so the Solid of the active item stands
out. Thin and Sharp remain forbidden; Duotone is unchanged.

**Annotation of 29/10/2026.** P102 moves the browser tests of item 5 to Vitest 5. The rest of
item 5 does not change.

---

## P62 — `nph-label`: exception to P01, typography and API

**Status.** Four decisions adopted by Indiane on 27/08/2026. Elvys reviewed them
on 28/08/2026: he approved P62.1, P62.2 and P62.3 as recorded; P62.4
he resolved differently — see the subsection. **P62.5**, adopted by Indiane
on 28/08/2026 to resolve the scope contradiction of P62.4, **was reviewed and
approved by Mauro on 09/09/2026**, in PR #25. The first three arose from a
concrete problem during implementation; the fourth is an old divergence
that the implementation exposed.

### P62.1 — `nph-label` does not use Shadow DOM

**Decision.** `nph-label` is the **only Nephos component without Shadow DOM**.
It renders in the light DOM. P01 remains valid for all the others.

**Reason.** The native association between label and control does not cross the
Shadow DOM boundary. From inside it, `for` does not reach an `id` of the
document, clicking the label does not move the cursor to the field and the screen reader does not
announce the field name. Since this is the reason a label exists, the
encapsulation gives way.

**Discarded alternative.** Delegating the association to `nph-field`, which would keep
P01 intact. It was refused because it would block the P0 cut: `nph-field` is 4th in the queue
and does not exist yet, and `nph-label` would be ready and useless until then.

**Limit.** It is an exception for one piece, not the opening of a precedent. Any other
component that wants to leave Shadow DOM needs its own decision.

### P62.2 — Typography: five custom properties per role

**Decision.** Each of the 14 text roles emits five custom properties, with
the `css` field of `design.md` read as a **prefix**, not as the final name:

```css
--nph-text-label-md-font-family   /* alias to --nph-core-font-sans */
--nph-text-label-md-font-size
--nph-text-label-md-line-height
--nph-text-label-md-font-weight
--nph-text-label-md-letter-spacing
```

**Reason.** `letter-spacing` does not fit in the CSS `font` shorthand, and a component
often needs an isolated property. In the generator, the change is one
line: `fontFamily` goes into `TIPOS_TRATADOS`, and Style Dictionary's own `fontFamily/css`
transform handles the emission. Weight stayed as `number`, not
`fontWeight`, because DTCG accepts a word or a number in that type and the Nephos
source always stores a number.

**Why now.** The 14 styles had been postponed since the base migration.
`nph-label` is the first component made of pure text: without `text/label-md` in
code, it could only exist with a literal value, which A2 forbids. The same blocker
applied to `nph-input`, `nph-field` and `nph-checkbox`.

**Origin of the values.** Read from the 14 text styles of the Figma file
`DS-IA-NEPHOS 5.0` on 27/08/2026 and checked against `tokens_typography` in
`design.md`, item by item, with no divergence. Layers: `core` 139 → 141,
`semantic` 147 → 217, total 292 → **364**.

### P62.3 — API of `nph-label`: `required`, `for` and `text`

**Decision.** Three public properties. `required` was planned in the component
register; `for` and `text` were not and come from P62.1.

| Property | Role |
|---|---|
| `required` | Boolean, default `false`. Adds the asterisk at the end of the text |
| `for` | Mirrors the native `<label>` attribute. It is the mechanism of the association |
| `text` | The label text. It is a property, and not content between the tags, because without Shadow DOM there is no `slot` and Lit would replace the consumer's children |

**This is the most urgent decision in the queue.** `nph-input` and `nph-field` will be
built on top of it. Changing later costs much more than changing now.

**Accessibility tied to this decision.** The asterisk carries `aria-hidden` and is
decorative. The required state reaches the screen reader through the control itself,
with `required`, and not through hidden text in the label: the state belongs to the
field, and hidden text would require a Portuguese string inside the component,
forbidden by the trilingual plan. **Consequence: `nph-input` will have to carry
`required`.**

*Amended by P62.6.*

### P62.4 — Dimensions are emitted in `px`, not `rem`

> **Read the historical record below as history.** The original decision —
> record the divergence without correcting it — **was replaced** by Elvys's
> decision on 28/08/2026 and is already implemented. For the current state, go straight to
> **Elvys's decision — 28/08/2026** and **Implementation — 28/08/2026**, at the end of
> this subsection. What comes before describes the situation of 27/08/2026 and **is not the
> state of the repository today**.

**Original decision, 27/08/2026 — SUPERSEDED.** Record the divergence instead of
correcting it at that moment.

**The fact, on 27/08/2026.** `design.md` declared `unidade_css: rem, raiz
16px` and **no layer of the generator complied with it**: space, radius, control
height, icon size and the newly migrated typography were all emitted in `px`. The
typography migration merely followed what already existed. **This stopped being true
on 28/08/2026:** today 92 of the 100 `dimension` tokens are emitted in `rem`, and only
`core/radius` remains in `px`, by P62.5.

**Reason for not correcting it in that PR.** Switching to `rem` affects every `dimension`
of the system, not just typography, and it is a pipeline decision. Correcting it inside a
component PR would hide a global change inside a local delivery. That is
why the correction came later, in its own PR.

**What was open, and no longer is.** Either the generator would start emitting `rem`,
or `design.md` would start declaring `px`. The contract promised one thing and the
code delivered another. Resolved below.

**Elvys's decision — 28/08/2026.** Resolves the divergence: the **generator migrates
to `rem`**. `design.md` (`unidade_css: rem, raiz 16px`) does not change — it is the
code that starts complying with the contract already written. This replaces the "record
without correcting" above; the divergence is no longer just noted.

**Scope of this decision.** It sets the direction, not the implementation. It affects every
`dimension` layer of Style Dictionary — space, radius, control height, icon
size and typography (P62.2) —, not just typography. The migration itself (change in the
generator, and revalidation of the deterministic output of each layer) is a task of its own,
outside this note.

**Implementation — 28/08/2026.** Carried out under Indiane's authorization. The
`nephos/dimension/rem` transform in `scripts/build-tokens.mjs` divides by 16 and
emits `rem`; zero is emitted as `0`. **92 of the 100 `dimension` tokens** were converted
— space, control height, icon size, layout width and height,
focus thickness and the 42 typography ones. The 8 radius ones are left out by P62.5.

The 8 primitives of `core/radius` were left out, by the decision recorded in
**P62.5**, below.

---

### P62.5 — The radius stays in `px`

**Indiane's decision, 28/08/2026.** `core/radius` stays out of the P62.4
conversion. The other 92 `dimension` tokens go to `rem`; the 8 radius ones remain
in `px`.

**Why this decision exists.** The scope of P62.4 cites "radius" among the
affected families and, in the same paragraph, determines that `design.md` **does not
change**. For the radius, the two things do not fit together: `raio_regras` in
`design.md` declares `unidade_css: px`. Converting the radius would require changing the
contract that P62.4 itself orders to preserve.

**Why `px` and not `rem`.**

1. **The rule has a written reason, and the reason is still valid.** `design.md`
   explains: `"Raio em rem cresceria com a fonte do usuario e um botao de 6px viraria capsula. Forma nao acompanha tamanho de texto."`
   (a radius in rem would grow with the user's font and a 6px button would turn into a capsule; shape does not follow text size). `px` and `rem` behave
   the same under browser zoom; the difference only shows when the
   user enlarges the font — and then a radius in `rem` **deforms** the button instead of
   following it.
2. **The mention of "radius" in P62.4 is incidental, not reasoned.** It appears
   in an enumeration of the families of the `dimension` layer. The part of P62.4 that was
   actually decided is the other one: the code starts complying with the contract. Here, the
   contract says `px`.
3. **`core/radius/full` is `9999px`**, which in `rem` would become `624.9375rem` —
   a value nobody would write on purpose, and a sign that the family was not
   considered when the list was written.

**What this decision does NOT do.** It does not change `raio_regras` in `design.md`: it
confirms it. It creates no new exception — the radius was already the only foundation declared in
`px`. It does not touch the other three `unidade_css` rules.

**Cost of changing course.** Low and symmetric: converting the radius later means
moving `'radius'` out of the `NO_CONVERSION` constant (formerly `SEM_CONVERSAO`;
renamed by P64 on 29/09/2026) in
`scripts/build-tokens.mjs` and running `npm run build:tokens`. But it would require changing
`raio_regras` in `design.md` along with it, and then it stops being a pipeline change and
becomes a visual contract change.

**Status.** Decision adopted by Indiane on 28/08/2026 — documentary review of the
evidence completed by Copilot on 09/09/2026. The review confirmed the compatibility
with `raio_regras` in `design.md`, the separation of the 8 radius tokens from the 92 converted `dimension`
tokens and the cost described for a future change.

**Reviewed and approved by Mauro on 09/09/2026**, in PR #25, on commit `5fa4821`,
merged into `v/3.0.0` in `ed7c009`. These are two distinct pieces of evidence and both are necessary:
Copilot's documentary review checked the evidence, and Mauro's approval is the
human review rite that the other technical decisions went through. With it, P62.5 is no longer
the only P62 decision without a recorded review.

### P62.6 — Information trigger: `info` and `infoLabel`

*Amended by P77 (21/10/2026): the balloon opens on hover and on keyboard focus, above the label, with no click toggle, and the trigger is described by the tooltip instead of controlling it. The paragraphs this changes are marked below; the text is kept as it was written.*

**Conflict with P62.3.** P62.3 fixed three public properties (`required`,
`for` and `text`). L8 of the decision register (08/09/2026) says that gaining `info`
is a contract change, and L9 and L11 (01/10/2026) give the trigger focus and a balloon.
This decision extends the API to five properties, through the rite of "How to change one
of these decisions": the conflict is here, the proposal is this section, and the human
review is the one by `maurocsjr` in the PR. The text of P62.3 does not change; it only gains the
annotation "Amended by P62.6".

**Decision.**

- **API: two new properties, neither reflects** (they are content, like `text`).

  | Property | Role |
  |---|---|
  | `info` | String, empty by default. The text of the explanation, already localized by the consuming application. It is the `text` of `nph-tooltip` |
  | `infoLabel` (`info-label`) | String, empty by default. The accessible name of the trigger (L11.3) |

  The trigger appears only with both filled, after `trim`. `info` without
  `infoLabel` is invalid input: the trigger does not appear and `console.error` is emitted in
  development, once per cause. The label remains: it is the name of the
  control and cannot disappear because of the help. This adapts the invalid input
  rule of `docs/stories.md` (§2.5, which says to draw nothing) only to the invalid
  part, as §2.5 itself asks for another piece: decide and record.
  `infoLabel` without `info` is an assembly state: nothing, no error (decision of
  01/10/2026: an empty `infoLabel` omits the trigger).
- **Semantics.** The trigger is a native `<button type="button">` **after** the
  `<label>`, outside it: inside, it would enter the accessible name of the control. It carries
  `aria-label` = `infoLabel`, `aria-expanded` and `aria-controls` with the `id` of the
  `nph-tooltip`, unique per instance. *(Superseded by P77: no `aria-expanded` and no `aria-controls`; the `id` is the one of the trigger, and the tooltip describes it with `aria-describedby`.)* The icon is `circle-info` `solid` `sm`,
  decorative. The `nph-tooltip` exists from mount, closed, because the
  `role="status"` region must exist before opening (P65). The open state is
  internal and is not API. *(Superseded by P77: the host of the tooltip is a `role="tooltip"` and the open state belongs to the tooltip.)*
- **Open and close.** *(Superseded by P77: the balloon opens on hover and on keyboard focus and closes with Esc, when the pointer leaves or on blur; a click does nothing, and touch never opens it. The `nph-tooltip` does all of it; the label keeps no listener.)* Click, Enter or Space toggle, through the native behavior
  of the button; on opening, the trigger receives `focus()` (in Safari, clicking a
  button does not give it focus, and without focus Esc would not reach it). No hover. They close:
  - **Esc** (L11.5), in a `keydown` listener on the trigger itself, never on the
    document. With the balloon open, it closes and stops propagation — the dialog that
    contains the form does not close along with it; with the balloon closed, it does not intercept;
  - **click outside** (L11.5), outside the trigger and the balloon. Clicking the label
    text closes and moves focus to the control (P62.1). A `pointerdown` listener on the
    document, in capture, only while open, removed on closing and on disconnecting;
  - **Tab out**: `focusout` of the trigger closes when focus goes to an
    element outside the `nph-label`. It is the keyboard reading of the "click outside"
    of L11.5: without it, the balloon would stay open over the next field, with no Esc to
    close it. Reading confirmed by Indiane on 06/10/2026; the implementation is
    reviewed in the PR. A click on the balloon, which is not focusable, does not close it.
- **Anatomy, only through tokens** (component set `374:6` and frame `1194:1482`). Only with the
  trigger, the host receives `data-nph-info`, and the root becomes `inline-flex`,
  centered, with a `gap` of `space/inline-tight` and `position: relative`; without it, the
  root stays `inline-block`. The trigger is 24 × 24, the artwork of
  `icon/size-sm` with `space/inline-tight` around it (WCAG 2.5.8), with no background or
  border, in `color/muted-foreground`. Focus, only on `:focus-visible`, is the border
  of `border/width` in `focus/border` with radius `focus/border-radius-control` and
  the halo of `focus/ring-width` in `focus/halo` with radius
  `focus/radius-control-with-border`, both outside — the same drawing as the
  focus of `nph-button` in Figma (L9). The balloon sits below the label, aligned
  to the start, at `space/inline`, in `position: absolute`: it does not push the
  form, as the `use` of `color/tooltip` asks ("does not block the page"). *(Superseded by P77: above the label by default, centered on the information icon, placed by the `nph-tooltip` in the top layer, flipping when it does not fit.)*
  The width is that of the text, up to the maximum of `nph-tooltip`.
- **Literals and why:** `transparent` (trigger without background), `calc(-1 * …)`
  to put border and halo outside, `position` and `inset` of the balloon, and the
  button resets (`margin: 0`, `border: 0`, `font: inherit`), because the element lives in the
  light DOM and an application stylesheet can reach `button`. No visual value.

**Known limits.**

- **L-a — `use` of `color/muted-foreground`.** The `use` in `design.md`
  ("Caption, helper text, placeholder, metadata") does not mention the icon of the
  trigger, which the accepted Figma uses (contrast of 6.69:1 in light and 9.81:1 in
  dark, L8). The code follows Figma. Indiane decided on 06/10/2026 to extend the
  `use` to the trigger icon, in PR #57; with it, this limit is resolved.
- **L-b — rule 6 of `design.md`.** Rule 6 and `focus-ring/default` still
  speak only of the `focus/ring` ring. The alignment to focus by border and halo is in
  PR #57, which already mentions the `info` trigger; this one goes in after it.
  *Resolved by PR #57:* rule 6 now names the focus border and halo, and cites the
  `info` trigger of the `nph-label`.
- **L-c — no `z-index`.** *(Resolved by P77: the balloon is in the top layer and flips when it does not fit.)* There is no layer token. A positioned sibling that
  comes later in the DOM can end up on top of the balloon. The balloon also does not flip
  upward near the edge of the screen.

**Source.** Anatomy and behavior: L8 to L11 of the decision register (vault),
accepted by Indiane on 08/09/2026 and 01/10/2026, and the `nph-label` frame
(`1194:1482`) with component set `374:6`, in the Figma file `DS-IA-NEPHOS 5.0`. The API
(`info`, `infoLabel`), the semantics and the adaptation of §2.5 are a technical proposal
of this implementation. Closing by Tab is a reading of L11.5, confirmed by
Indiane on 06/10/2026.

**Status.** Anatomy and behavior adopted by Indiane on 01/10/2026; API and
semantics approved by `maurocsjr` in PR #58 (DSA-04), merged in `455ead8`.

---

## P63 — Metadata generated from the spec

**Decision.**

- The spec in `fichas/<name>.md` remains the source of the piece's contract. The
  **Metadata** is a derived copy, in JSON, of the spec's YAML.
- Reading happens **at build time**. The file is generated by
  `node scripts/verificar-operacao.mjs --gerar-metadata`, is versioned and is
  **never** edited by hand.
- The location is `src/shared/metadata/<piece>.json`. Only a spec with `status: active`
  (renamed in DSA-15) generates a file.
- The JSON mirrors the whole YAML, in the spec's order, with 2-space indentation, LF
  line endings and a final newline.
- The verifier rule `V32` fails Metadata that does not match the spec, JSON
  without a current spec, and a spec outside the reader's grammar.

**Reason.** Code, Storybook, tests and a future query server need to
read the contract without parsing Markdown. Generating the copy from the spec delivers
that format without opening a second source: `V27` still fails `meta.ts`
and `metadata.ts` inside `src/components/`.

**Scope.** The spec's YAML is read by `scripts/spec-lib.mjs` (formerly `ficha-lib.mjs`; renamed by P64 on 02/10/2026), which covers only the
subset the template uses and rejects, with the line number, what it does not
recognize. No new dependency comes in. Task, context and evidence
remain in JSON, as decided on 02/09/2026.

**Impact.** Whoever changes a current spec runs `--gerar-metadata` in the same
commit. Without it, `npm run test:operacao` fails by `V32`.

**Out of scope.** The Metadata tab in Storybook, the query server
(MCP) and checking the spec's `api` block against the code.

**Annotation of 15/10/2026.** P71 makes the `Docs` pages read `use_when` and
`do_not_use_when` from the Metadata. The Metadata tab stays out of scope.

**Status.** Decision adopted by Indiane on 28/09/2026, by delegation —
reviewed and approved by Mauro on 30/09/2026, in the team chat.

---

## P64 — Code language

**Decision.**

- **Code names** — variable, constant, function, class, parameter and
  internal property — are written in **English**.
- **Comments, error messages and output for whoever maintains the repository**
  remain in **PT-BR**, the language of the team and of the internal documentation.
  *(Superseded by the amendment of 06/10/2026, below: they move to English.)*
- Applies to all versioned code: `scripts/`, `src/`, `stories/` and
  `.storybook/`.

**Outside the rule**, because it is a data or interface contract and changing it would break
whoever already uses it:

- the keys of the task, context and evidence JSON, the keys of the token JSON
  and the keys of the specs' YAML;
- the command-line flags, the script names in `package.json` and the
  file names cited in a command recorded in `docs/operacao/` (today
  `scripts/verificar-operacao.mjs`, and `scripts/build-tokens.mjs` and
  `scripts/test-invariance.mjs`, which the gates of `DSA-81` and `DSA-84` run;
  the list was completed on 30/11/2026, with P144);
- the public names, which are already English: `nph-*` tags, properties, custom
  properties and the `data-nph-*` attributes;
- the text shown to whoever reads: test description, messages and the text of
  the dictionaries in `.storybook/i18n/`; *(test description and messages:
  superseded by the amendment of 06/10/2026, below)*
- the historical record, which keeps citing the name of the time.

**Reason.** Until now there was no rule, and practice was mixed:
`verificar-operacao.mjs` was entirely in PT-BR, `build-tokens.mjs` mixed both
languages, and the components had an English API and internal functions in PT-BR. The
review of PR #41 pointed this out. The rule follows what P20 already fixes for tokens and
theme and what `fichas/_modelo.md` fixes for the specs: identifiers in English,
everything else in Portuguese.

**Impact.** New code is born under the rule. Existing code migrates folder by folder, in
task `DSA-07`, without changing behavior: the output of the scripts is identical before and
after, and the generated files do not change. `scripts/` migrated on 29/09/2026.

**Amendment of 02/10/2026 — file names.** A technical file name in
Portuguese kept the language mix that P64 removed from identifiers. The
renamed files are not cited by a command recorded in `docs/operacao/` nor
by a schema; the current documentation that cites them changes along with them. Technical
code file names (`src/`, `stories/`, `.storybook/`, `scripts/`) also follow
the rule. What stays: what a command recorded in `docs/operacao/` cites, the directories
of the verifier contract (`fichas/`, `docs/operacao/tarefas/`, `evidencias/`,
`contextos/`, and the same subfolders inside the fixtures) and the documentation, which
includes the names of the evidence files. The fixture cases of the verifier
and of the invariance test also move to English. Proof: `npm run test:naming`, with the contract
exceptions in `scripts/naming-exceptions.json`. Adopted by Indiane on
02/10/2026; approved by Mauro in PR #49.

**Amendment of 06/10/2026 — language of the documentation, comments and
messages.** The repository now has a single language for whoever reads it, person or
agent: English.

- **In English:** all the code, including **comments**, **messages**
  (console, `throw`, `Error`, process output, `fail`/`warn`, assertion
  messages) and **test descriptions** (`describe`, `it`, `test`), which are code text
  and not text shown to whoever uses Storybook; the **specs**; **all the
  DS documentation the agent reads** — `design.md`, `AGENTS.md`, `CLAUDE.md`,
  `GOVERNANCA.md`, `contributing.md`, the `README.md` and all of `docs/`, including
  `docs/operacao/` (tasks and evidence); and **Storybook**, with English as the
  source and default language.
- **The English spec is the source.** The component frame in Figma, in
  Portuguese, is the version for people; if the two diverge, the spec prevails.
- **Stays out, in Portuguese:** Figma; the team's working vault;
  commits, pull request descriptions and comments for reviewers; the translated values
  of the `pt-BR` and `es` dictionaries in `.storybook/i18n/` and the `pt-BR` and
  `es` translations of the public documentation; the historical record, which keeps citing the name
  and the text of the time.
- **Contract keys do not change now.** Key and enum value of the task, context and evidence
  JSON, key of the specs' YAML (and of the Metadata) and
  key, mode and brand of the token JSON — `objetivo`, `estado`,
  `aguardando-decisao`, `use_quando`, `modos`, `claro`, `escuro` — remain in
  Portuguese until their own task, `DSA-15`, which migrates last. Text that cites
  one of them puts it between backticks. On 06/10/2026 `DSA-15` moved the contract
  keys to English, with the map in `docs/operacao/tarefas/DSA-15.md`; the keys of
  `design.md` and the brand names stay as they are.
- **Storybook naming.** Story title, story name, story export and page anchor
  are identifiers in English: the Storybook ID and permalink come from them.
  The visible text of a story comes only from the dictionaries in
  `.storybook/i18n/`, and no visible text is hand-written in a story. The
  sidebar label comes from the `sidebar` subtree, whose keys are the story and
  group IDs, in English. The Storybook IDs and URLs change once, in this
  amendment. Proof: `npm run test:naming`, which reads the title, the name and
  the `sidebar` key as identifiers and fails Portuguese text hand-written in a
  story. Adopted by Indiane on 06/10/2026, from Mauro's review in PR #56.
- **The translation is faithful:** it changes no rule, number or decision.

**Proof.** `npm run test:naming` now fails Portuguese in comments,
messages and test descriptions in `src/`, `stories/`, `.storybook/` and `scripts/`,
including comments inside `html`, `svg` and `css` templates. The documentation is
checked by the same command, by vocabulary (`scripts/language-lib.mjs`), in
two groups — documentation and specs —, which stay in warning mode until the translation of
each one lands. A text exception goes into `scripts/naming-exceptions.json` (code)
or into `scripts/language-exceptions.json` (documentation), only with the classes
`prose-text` and `contract-term`, which never cover a technical name. Adopted by
Indiane on 06/10/2026.

**Amendment of 15/10/2026 — American English.** No rule named the variant, and
the repository mixed both: `.storybook/i18n/en.json` and parts of `README.md` and
`docs/tokens.md` are British (`colour`, `behaviour`, `centre`), while `design.md`,
the specs, this note and every identifier are American (`color/*`, P20).

- The English of this repository is **American English**, in prose as in
  identifiers. It covers everything this decision puts in English: the code text,
  the specs, the documentation and the `en.json` dictionary.
- **Proof:** the cspell spell checker, set to American English (`en-US`), run by
  an npm script. Its dependency, configuration and script, and the fixes of the
  British spellings, go through a pull request of their own; a change to
  `README.md` or `docs/tokens.md` brings its `pt-BR` and `es` pairs.
- Story IDs do not change: they come from identifiers, which were already
  American.
- **Stays out:** the `pt-BR` and `es` translations, and the historical record,
  which keeps the text of its time.

Adopted by Indiane on 15/10/2026 (DSA-30, D8).

**Implemented in DSA-37.** `npm run test:spelling` runs cspell with
`cspell.config.yaml`: `en-US` over the files this decision puts in English, with
each exclusion and its reason in the file — the translations, the historical record,
the generated files, the token source and the Portuguese-by-design data of the
language proof. A span between backticks, in Markdown or in a code comment, and a
fenced block other than `json` or `yaml` are code and stay out; a template literal,
the data block of a task and a `design.md` list item with a space stay in, and
`scripts/test-spelling.mjs` proves the configuration with probes before the run.
The British forms are `flagWords`, since the `en-US` dictionary alone accepts some
of them (`centre`, `catalogue`, `artefact`). `full stop` is two valid words, which no
spell checker catches: it became "period" once. `labelled` and `cancelled` pass, as
the `en-US` dictionary accepts them.

**Status.** Decision adopted by Indiane on 28/09/2026 — reviewed and approved
by Mauro on 30/09/2026, in the team chat. Amendment of 02/10/2026 approved by
Mauro in PR #49, merged on 05/10/2026. Amendment of 06/10/2026 adopted by
Indiane: the language of the documentation, comments and messages approved by
Mauro in PR #59, merged in `addb034`; the Storybook naming item approved by
Mauro in PR #56, merged in `455ead8`. Amendment of 15/10/2026 adopted by
Indiane; reviewed in the pull request that brings it.

---

## P65 — `nph-tooltip`: API and semantics

*Amended by P77 (21/10/2026): the tooltip opens and closes by itself, on hover and on keyboard focus, on any element; it is a `role="tooltip"`; it places itself. The paragraphs this changes are marked below; the text is kept as it was written. `text`, the anatomy and the rule of the text stay.*

**Decision.**

- `nph-tooltip` is a Web Component with **open Shadow DOM** (P01). The CSS
  lives in `nph-tooltip.css`, imported `?inline`, as in `nph-icon`.
- **Public API: two properties.**

  | Property | Role |
  |---|---|
  | `text` | String, default empty. The bubble text, already localized by the consuming application. Empty or only spaces: nothing is shown |
  | `open` | Boolean, default `false`, reflected to the attribute. Shows the bubble |

- **No slot, no event, no positioning and no trigger of its own.** *(Superseded by P77: it finds its element by `for`, opens, closes and places itself; `open` stays as the state.)* Whoever
  opens, closes and positions it is the consumer. The first is the `info` trigger of
  `nph-label`, which opens on click, Enter or Space and closes with Esc or a click
  outside; the bubble does not open on hover.
- **Toggletip semantics.** *(Superseded by P77: the host is a `role="tooltip"`.)* The host is a `role="status"` live region from
  mount, open or closed: the screen reader only announces a change inside
  a region that already existed. The bubble is not focusable; focus stays on the trigger.
- **Anatomy only through semantic tokens:** background `color/tooltip`; text
  `text/body-sm` in `color/tooltip-foreground`; radius `radius/inner`; padding
  `space/inline-tight` top and bottom and `space/inline` on the sides;
  `elevation/dropdown`; no border and no arrow. Width up to
  `layout/max-tooltip-width` and height up to `layout/max-tooltip-height`.
- **The text is not truncated.** It follows the width up to the maximum and wraps only
  between words: no ellipsis, no automatic hyphenation, no broken
  word. It fits in up to two lines; longer text is a content error.

**Source.** Behavior and scope: Indiane's decision on 01/10/2026, L11.5 of the
decision register (vault). Anatomy: L11.6 and L11.7 and the `nph-tooltip` frame
(`1237:5`) accepted in the Figma file `DS-IA-NEPHOS 5.0`, with component `1237:3`. The
padding follows the redesign accepted on the same day; L11.5 still cites
`space/container-padding`, which the redesign replaced. The API (`text`, `open`)
and the semantics (`role="status"`) are a technical proposal of this implementation.

**Known limit.** `elevation/dropdown` is emitted in `:root` with
`var(--nph-shadow-color)`. In a subtree with another `data-nph-color-scheme`, the
shadow keeps the root's color. It is a pending item of the token generator, and not
of this piece. *Resolved by P67.*

**Status.** Anatomy and behavior adopted by Indiane on 01/10/2026; API and
semantics approved by Mauro in PR #51 (DSA-08), merged on 05/10/2026.

---

## P66 — `nph-spinner`, `nph-separator` and `nph-kbd`: API and semantics

**Decision.** The three pieces are Web Components with **open Shadow DOM** (P01),
CSS in its own file imported `?inline`, as in `nph-icon`. None has a slot,
event, focus, click, color property or `::part`. Anatomy only through semantic
tokens. Invalid input renders nothing and emits `console.error` only in
development, with no visual fallback — the same rule as P21, adopted here by
its own decision, as `docs/stories.md` (§2.5) asks.

- **`nph-spinner`**
  - `size`: `sm` (default) or `md`, reflected to the attribute. The default follows the
    accepted frame and supersedes the `sem padrão` of the spec of 31/08/2026.
  - `label`: optional string. When not empty after `trim` and with a valid `size`, the
    host gets `role="img"` and `aria-label`. Without it, `aria-hidden="true"`. It is the
    pattern of `nph-icon` (P21, item 2).
  - The drawing is the `circle-notch` of `nph-icon`, in the same `size`. It spins with
    `motion/loop-duration` and `motion/loop-easing`. With `prefers-reduced-motion:
    reduce` the spin stops (WCAG 2.3.3).
  - Written literals: `rotate(0)` and `rotate(1turn)` in the `@keyframes`. They are the
    geometric definition of the turn, not a visual decision.
- **`nph-separator`**
  - `orientation`: `horizontal` (default) or `vertical`, reflected to the attribute.
  - One line of `border/width` in `color/border`. The host is `aria-hidden` and
    has no role: it is decorative.
  - It fills the container. The horizontal one fills the width in a block parent or
    a column flex. The vertical one fills the height in a row flex parent or grid.
    Outside that, whoever uses it gives the length.
  - `layout/separator-width` and `layout/separator-height` are not consumed. The
    two are the FIXED length of master `762:6`, and the accepted frame says
    `a instância preenche o contêiner`.
- **`nph-kbd`**
  - `text`: string, default empty. It is the Figma property `tecla`. The name is
    `text`, as in `nph-label` (P62.3) and in `nph-tooltip` (P65), and not `key`,
    which consuming frameworks reserve. `K` is only example content from
    Figma.
  - Empty or only spaces: nothing is shown (0 × 0), with no error. It is the
    mount state before the consumer fills in the text.
  - The text sits inside `<kbd>`, and the screen reader reads the key through it. A
    combination joins one piece per key.
  - The border is an inside stroke, as in Figma, made with `box-shadow: inset` in
    `border/width`. The height stays equal to that of the accepted component: the line of
    `text/label-sm` plus `space/inline-tight` top and bottom. The only written
    zero is `margin: 0`, which removes the default margin of `<kbd>`.

**Source.** Frames accepted in the Figma file `DS-IA-NEPHOS 5.0` on 01/10/2026:
`nph-spinner` (`1195:22210`, set `281:11`), `nph-separator` (`1196:674`,
set `762:6`) and `nph-kbd` (`1193:20`, component `772:3`). All three have Figma UX QA
and textual audit approved. The names `text` and `orientation`, the
empty default of `text`, the `role="img"` semantics of the spinner and the
invalid input rule are a technical proposal of this implementation.

**Out of scope.** The spinner inside `nph-button` (Batch B). Determinate progress
indicator. Separator with text. Key combination in a single piece.

**Status.** Anatomy and behavior accepted by Indiane on 01/10/2026; API and
semantics approved by Mauro in PR #54 (Batch A), merged in `d01da7b`.

---

## P67 — Dependent invariants in each scheme root

This decision **complements P20** without changing it. P20 still fixes the two
attributes as the theme contract; P67 says how they apply in a part of the screen.

**Technical conflict.** A custom property with `var()` resolves on the element that
declares it, and the child inherits the already resolved value. The generator emitted the invariants
once, only in `:root`. In a part of the screen with another brand or another scheme, the
invariant that points to `theme/*` or to a variant kept the root's
value. Measured in the browser: in `data-nph-brand="educacao"`, `--nph-focus-halo`
came out as `#b1cdfb`, the Sistemas halo. In the shadow (`elevation/*`), the color stayed the light
one in a dark part — the limit recorded in P65.

**Decision.**

- An invariant is **dependent** when some reference of it points to
  `theme/*`, to a variant or to another dependent (fixed point, in
  `scripts/tokens-lib.mjs`, `dependents()`).
- The generator emits the dependents in `:root, [data-nph-color-scheme]`: every scheme
  root redeclares them, and the `var()` resolves there the local brand and scheme. The
  other invariants stay only in `:root`.
- **Consumption, decided by Indiane on 05/10/2026:** a part of the screen with another
  brand carries `data-nph-brand` **and** `data-nph-color-scheme` on the same element. Only
  the scheme in a part of the screen also works. Only the brand, without the scheme on the same
  element, is not supported.
- New generator validation: a dependent outside the scheme block, or an
  independent one inside it, fails the build.

**Reason.** Redeclaring only the dependents, and not all invariants, preserves the
consumer's customization (P02): an independent invariant customized in
`:root` still reaches any part of the screen. Requiring both attributes
together dispenses with `@scope` and does not ask for a recent browser.

**Limit.** A dependent customized only in `:root` does not reach a part of the
screen with `data-nph-color-scheme`: there it is redeclared. To customize it,
declare it on the scheme element as well.

**Impact.** The generated CSS moves lines from one block to another, without changing any
value. The proof is in `src/shared/tokens/tokens-cascade.test.ts`: a part of the
screen with brand and scheme resolves every brand and semantic token the same as the root
with the same attributes, in the seven brands and both schemes. The gate command
of DSA-04 (`conferir-tokens-figma.cjs`) now accepts both invariant
blocks.

**Rite.** This decision touches the limit of P65 and the use of P20, so it follows the
rite of the section "How to change one of these decisions": the technical conflict is above, the
proposal is this section, and the human review is the one by `maurocsjr` in the PR. The text of the
P65 decision does not change; only its limit gets the annotation.

**Status.** Consumption decided by Indiane on 05/10/2026; generator approved by
Mauro in PR #55, merged in `7dd370d`.

---

## P68 — `nph-badge` and `nph-button`: API and semantics

**Decision.** The two pieces are Web Components with **open Shadow DOM** (P01),
CSS in its own file imported `?inline`, as in `nph-icon`. Neither has a slot,
event of its own, color property or `::part`. Anatomy only through semantic
tokens. Invalid input renders nothing and emits `console.error` only in
development, one per cause and accumulating — the rule of P21, adopted here by
its own decision, as in P66. The names follow P64.

- **Names common to both.** The Figma `tipo` is `severity`, and the `enfase` is
  `emphasis`. `severity` is the PrimeNG name, which is the source of the values
  (`primary`, `secondary`, `info`, `warn`, `help`, `danger`, `success`; B1 of
  the decision register). `type` is not used: on the button, it is the native
  attribute that decides form submission. The two pieces use the same name for
  the same choice.
- **`nph-badge`**
  - `severity`: the types above, default `primary`, reflected to the attribute.
  - `emphasis`: `solid` (default) or `light`, reflected to the attribute. The
    defaults are those of set `878:30`.
  - `text`: string, default empty. It is the accessible name. Empty or only
    spaces: nothing is shown (0 × 0), with no error. It is the mount state, as in
    `nph-kbd` (P66), and the rule of the frame: if there is nothing to write,
    there is no badge.
  - `icon`: string, default empty. A name from the `nph-icon` core, before the
    text, in `icon/size-sm`, in the text color and decorative.
  - Text only, no role. It receives no click, focus or hover: the hover left
    Figma on 02/10/2026, because the badge is not clickable.
  - The text stays on one line (`white-space: nowrap`): one or two words.
- **`nph-button`**
  - `severity` (default `primary`), `emphasis` (`solid`, default, `outline`,
    `light` or `ghost`) and `size` (`compact`, `default`, default, or `large`).
    `outline` and `ghost` exist only in `primary`, `secondary` and
    `danger`, and `light` only in `primary` and `danger` (B1; the `secondary`
    `light` was removed in DSA-64). The `default` default is Indiane's decision on 05/10/2026,
    through T4 (`compact` is tied to the dense context), and supersedes the
    `padrão compact` of the accepted frame (`1197:5449`, section 5). The three
    are reflected to the attribute, as are `disabled` and `loading`: the internal
    CSS selects by them.
  - `text`: what happens on click, and the accessible name. It stays on one line
    (`white-space: nowrap`), because the height is fixed by the control token.
    *(Amended by P149: the text of `nph-button` is its content, in the default slot, and the
    `text` property is deprecated. `nph-badge` keeps `text` and no slot.)*
  - `icon-start` and `icon-end` (properties `iconStart` and `iconEnd`): one core
    name each, in `icon/size-sm` when there is text, and they can coexist (B6).
  - **Icon only (B5).** *(Amended by P86: the icon-only button is square or circular, through
    `shape`, and renders its own `nph-tooltip`, which names the native button.)* With no text and one icon, the button is square, at the
    control height, with no side padding, and the icon follows the box: `sm` in
    `compact`, `md` in `default` and `lg` in `large` (set `498:15671`). The
    `label` is required and becomes the `aria-label` of the native button; with
    text, it is not used. The name `label` is Indiane's decision on 05/10/2026:
    it supersedes the `aria-label` approved on 02/09/2026, because an
    `aria-label` placed on the host does not name the button inside the shadow
    root, and it follows `nph-icon` and `nph-spinner`.
  - A native `<button type="button">` inside the shadow root, with
    `delegatesFocus`. Native keyboard: Tab enters and leaves; Enter and Space
    activate. The click is the native `click`, which crosses the shadow root and
    reaches the host.
  - **Focus** only on `:focus-visible`: a `border/width` border close to the
    box, with radius `focus/border-radius-control`, and a `focus/ring-width` halo
    outside, with radius `focus/radius-control-with-border`, without changing the
    size. The border has the color of the type (`color/primary`, `status/info`,
    `status/warning`, `status/help`, `color/destructive`, `status/success`) and,
    in `secondary`, `focus/border`. The halo is `focus/halo` in `primary` and in
    `secondary`, and `focus/halo-<hue>` in the others. The same in every
    emphasis.
  - **Hover** (`hover-active`) *(Amended by P88: in the button with text, the start and end
    icons also switch from `light` to `solid`; since the amendment of P88 of 27/10/2026, so
    does the icon of the icon-only button.)* on the hover tokens of each pair: `color/*-hover`
    and `status/*-hover` in solid, by the decision of 02/10/2026, which
    supersedes B4; `*-surface-hover` and `*-on-surface-hover` in `outline` and in
    `light`; the surface of the type in `ghost`.
  - `disabled`: native `disabled`. The button leaves the Tab order, does not fire
    a click and stays at `state/disabled-opacity`, in the resting colors.
  - `loading` (the Figma `carregando`): the `nph-spinner` spinner takes the place
    of the start icon, the end icon disappears and the text stays. In icon only,
    the spinner replaces the icon: `sm` in `compact` and `md` in `default` and in
    `large`. The button stays focusable, with `aria-disabled="true"` and
    `aria-busy="true"`, and the click does not reach the consumer. The spinner is
    decorative.
  - In `disabled` and in `loading`, a listener on the native button and another,
    in the capture phase, on the host stop the `click`, including one from
    `click()` called on the host.
  - Invalid input: `severity`, `emphasis` or `size` outside the list; `outline`,
    `light` or `ghost` in `info`, `warn`, `help` or `success`; an icon outside
    the core; no text and two icons; no text, one icon and no `label`. **No text
    and no icon is the mount state**: nothing, with no error, as in `nph-kbd`.
- **Written literals, and why.** `transparent` (`ghost` has no background);
  `nowrap`; `calc(-1 * ...)`, which places the focus border and halo outside;
  and `inset 0 0 0` in the `box-shadow` of the `outline` border, which is an
  inside stroke, as in `nph-kbd`. None is a visual value.

**Known limits.**

- **L-a — subtree with another scheme or another brand.** `status/on-solid`
  (alias of `color/background`) and `focus/halo` (alias of `theme/brand-200`)
  are emitted only in `:root`. In a part of the screen with another
  `data-nph-color-scheme` or another `data-nph-brand`, both keep the root's
  value: the solid text of `info`, `warn`, `help` and `success`, in both pieces,
  and the halo of `primary` and `secondary`. It is the same pending item of the
  token generator that P65 records for the shadow. When the generator redeclares
  these invariants per scheme, both pieces fix themselves: they consume the same
  token names. *Resolved by P67:* both are emitted in each scheme root, and a
  part of the screen with another brand carries `data-nph-brand` and
  `data-nph-color-scheme` on the same element. The tests of both pieces measure
  this.
- **L-b — `use` in `design.md` narrower than the accepted Figma.** The accepted
  frame and sets use tokens where the `use` does not yet cite that use:
  `color/primary-surface` and `color/destructive-surface` (the `use` cites
  "nph-button with light or outline emphasis") also serve the `ghost` hover and
  the `light` badge; `color/primary-on-surface` ("USE only on it") also in the
  `ghost` with no background; `color/muted` (`nao_use: "Hover."`) in the hover of
  the `secondary` `ghost` and as the background of the `secondary` `outline`;
  `status/<hue>` (icon, dot, bar) as the solid background of badge and button;
  `status/<hue>-surface` and `-foreground` ("Always together with the other
  three roles") in the `light` badge, without `-border`. The pieces follow
  Figma; widening the `use` is a pending decision of Indiane, and this PR does
  not change `design.md`. *Resolved by PR #57:* the `use` of each of these
  tokens now cites these uses.

**Source.** Frames accepted in the Figma file `DS-IA-NEPHOS 5.0` on 01/10/2026
and completed on 02/10/2026: `nph-badge` (`1196:1100`, set `878:30`; the hover
left) and `nph-button` (`1197:5449`, sets `461:13009` and `498:15671`; the solid
hover moved to the hover tokens). Both have Figma UX QA and textual audit
approved on 02/10/2026. Decision register (vault): B1, B5 and B6. The names
`severity`, `emphasis`, `text`, `icon`, `iconStart`, `iconEnd` and `loading`,
the semantics of `loading` and the invalid input rule are a technical proposal
of this implementation. The `label` and the `default` default `size` are
Indiane's decisions on 05/10/2026.

**Out of scope.** Form submission (`type="submit"`, form-associated element),
link that looks like a button, button group, fluid-width button, text on more
than one line, clickable badge and badge with a count.

**Status.** Anatomy and behavior accepted by Indiane on 01/10/2026 and
completed on 02/10/2026; API and semantics approved by Mauro in PR #56
(Batch B), merged in `455ead8`.

---

## P69 — `nph-skeleton`: API and semantics

**Decision.** `nph-skeleton` is a Web Component with **open Shadow DOM** (P01), CSS
in its own file imported `?inline`, as in `nph-icon`. It has no slot, event, focus,
click, color property or `::part`. Anatomy only through semantic tokens. Invalid
input renders nothing and emits `console.error` only in development, with no visual
fallback — the same rule as P21, adopted here by its own decision, as in P66.

- `shape`: `line` (default), `block`, `avatar-sm`, `avatar-md` or `avatar-lg`,
  reflected to the attribute. It is the Figma property `forma`, whose values are
  `linha`, `bloco`, `avatar sm`, `avatar md` and `avatar lg`. One property, as in
  the accepted frame: a second `size` property would be valid only for the avatar
  and meaningless for `line` and `block`.
- The piece is a rectangle in `color/muted`, with no border, no text and no
  animation. It is still, so there is no reduced-motion rule.
- `line` takes `skeleton/line-height` and `radius/inner`; `block` takes
  `radius/control`; `avatar-*` takes `avatar/size-*` and `avatar/radius-*`, the
  same pair as `nph-avatar`, with rounded corners and never a circle.
- The width of `line` and `block` comes from the container: both fill it in a block
  parent or a column flex parent. The height of `block` follows the content that
  will come in, so the consumer gives it; without one, the block takes no height.
- **Line box (D1 of DSA-26, answered 2026-11-26; code in DSA-127).** The line is a box
  of `skeleton/line-box-height` (20, the line height of the text it stands for) with no
  fill, and the bar of `skeleton/line-height` (16) is centered in it, as Figma draws
  (`1578:31`). The bar is an inner element of the shadow root, because the host cannot
  carry a pseudo element; the other shapes still paint the host. The space between
  lines comes from the consumer, who can still give a smaller box for smaller text.
- The host is `aria-hidden="true"` and has no role: the piece is decorative. The
  loading container, not the piece, carries `aria-busy` while it waits.

**Source.** Frame `nph-skeleton` (`1578:38`, set `1578:37`) of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 08/10/2026, with the Figma UX QA and the
textual audit approved in round 2. The names `shape`, `avatar-sm`, `avatar-md` and
`avatar-lg`, the semantics of the host and the invalid input rule are a technical
proposal of this implementation.

**Out of scope.** Any animation or pulse. A default height for `block`. A `size`
property. Setting `aria-busy` on the container. The `nph-avatar` piece itself,
which this one only holds the place of.

**Status.** Anatomy and behavior accepted by Indiane on 08/10/2026. API and
semantics are reviewed in the pull request that brings them; the merge is the
approval.

---

## P70 — Package entry points and the Usage section

This decision **narrows the out of scope of P19** without changing it: publishing
stays out; the import path of a component is defined here.

**Technical conflict.** The `Docs` pages show markup but not how a consumer brings a
component into a page. `package.json` has the name `nephos`, is `private` and has no
`exports` field, and P19 leaves publishing out of scope. A Usage section with an import
line (DSA-30, D2) would name a path that does not resolve.

**Decision.**

- The package is `nephos`, the name `package.json` already has. Each component is
  imported by its tag: `import 'nephos/nph-<name>';`.
- `package.json` gets an `exports` field with the pattern `./nph-*`, pointing to a
  JavaScript build of each component in `dist/`, the build output that `.gitignore`
  already excludes. The build is not versioned.
- The import line alone registers the component with its CSS: the build carries what
  the source imports with `?inline`, so the consumer needs no Vite loader. `nph-label`,
  whose CSS is global because it has no Shadow DOM (P62.1), is the case the build has
  to solve without a second import line.
- `lit` and `@fortawesome/*` stay outside the build: they are already in
  `dependencies`, so the consumer installs them, and the Font Awesome Pro license stays
  with whoever installs it. The generated token CSS is still imported on its own, as the
  `README.md` says.
- `private` stays `true`.
- Each component `Docs` page has a **Usage** section right after **API**, the position of
  section "6. Usage" in the Figma documentation model (`1134:12862`). It shows the markup
  of the accepted frame and the import line. The page reads the package name from
  `package.json`; nobody writes it by hand.
- The visible text in the markup is an attribute, because the components have no slot
  (P62.3, P65, P66, P68). *(For `nph-button`, superseded by P149: its text is its content, in the default slot.)*

**Reason.** A design system read by agents has to say, on the page, how the piece is
consumed. The import line has to be true on the day it is written, so the entry points
come before the section.

**Impact.** The JavaScript build, its script and the `exports` field go through a pull
request of their own, with a test that the import line of each page resolves. The model of
`docs/stories.md`, §4.10, gets the Usage section after API.

**Out of scope.** Publishing to a registry, the version policy, how a consumer obtains
the built package, and the CI workflow stay as P19 left them.

**Rite.** This decision touches the out of scope of P19, so it follows the rite of the
section "How to change one of these decisions": the technical conflict is above, the
proposal is this section, and the human review is the pull request. The text of P19 does
not change; only its out of scope gets the annotation.

**Status.** Adopted by Indiane on 15/10/2026 (DSA-30, D2). Reviewed in the pull request
that brings it; the merge is the approval.

**Amended by P75 (19/10/2026).** The package name is `@iatec/nephos` (the import line is
`import '@iatec/nephos/nph-<name>';`), `private` is removed, and `lit` and `@fortawesome/*`
are peer dependencies. The text above is kept as it was written.

**Annotation of 28/10/2026 (DSA-35).** Every component `Docs` page has the Usage section right
after API, built with the `usage` block of `src/shared/docs/page.ts`: a table whose first row
is the markup, kept in `usageMarkup` of the page key of the three dictionaries so that its
visible text is translated, and whose next rows are the import lines, written by `importLine`
with the name read from `package.json`. The page's own component comes first; a component that
the markup shows and that no other line registers gets a line of its own (`nph-input` under
`nph-field`, the `nph-button` that opens `nph-dropdown-menu`), and one that the page's component
already imports, bare or for its values, does not (`nph-avatar` under `nph-avatar-stack`,
`nph-option` under `nph-select`). Data that only a property takes, such as `items` or `columns`, is not
written as an attribute: the text of the row says where it comes from.
`src/shared/docs/usage.test.ts` finds every `Docs` page by file name and fails a page without
the section after API, with a markup that differs between languages or that makes a component
report an error, or with a missing or redundant import line. The promise that the import line
alone registers the component with its CSS, `nph-label` included, is proved in a browser:
`npm run test:package` ends by importing each component through `@iatec/nephos/nph-<name>`,
resolved by `exports` into `dist/` (`vitest.package.config.ts` and
`scripts/test-package.browser.test.mjs`, two files outside the paths P03 lists, as P75,
item 11). It runs after `npm run build:lib` and never from `npm test`, because `dist/` is not
versioned, so the Build stage of `azure-pipelines.yml` installs Chromium before it.

---

## P71 — `Docs` page lists read from the Metadata

This decision **extends P63** without changing it: P63 already names Storybook as a
reader of the Metadata.

**Technical conflict.** The "use" and "do not use" lists of the `Docs` pages were
transcribed from the accepted Figma frames into `.storybook/i18n/*.json`, while the sheet
is the source of the piece (P63; P64, amendment of 06/10/2026). Four pages differ from
their sheet: `nph-badge`, `nph-button`, `nph-icon` and `nph-label` (DSA-30, D1).

**Decision.**

- A component `Docs` page reads `use_when` and `do_not_use_when` from
  `src/shared/metadata/<piece>.json`, the generated copy of the sheet.
- A test fails when the lists a page shows differ from the Metadata of its sheet.
- Figma is the source of a piece's lists only at the start. Once the sheet exists and the
  tests pass, the sheet in this repository is the source: the source of an agentic design
  system does not depend on a tool.
- Before a page moves to the Metadata, its sheet is brought level with the accepted Figma
  frame, without removing any item that Indiane accepted, and the Metadata is generated
  again.

**Reason.** Two copies of the same list drift apart, and they already did. The sheet is
the copy that agents read, so it is the one the page shows.

**Open.** The Metadata is in English only (DSA-14), and `docs/stories.md`, §4.8, asks for
every visible text in the three languages. How the `pt-BR` and `es` pages show the lists
is not decided by this note; it is a question for Indiane before the code.

**Out of scope.** The Metadata tab in Storybook, as P63 left it. Any other block of the
page.

**Annotation of 28/10/2026 (DSA-34).** Indiane answered the open question on 16/10/2026
(DSA-34, D1): the English lists come from the Metadata, and the `pt-BR` and `es` pages take
the translation of each item from `.storybook/i18n/pt-BR.json` and `es.json`. The dictionary
keeps the translations in `whenToUse` and `whenNotToUse` of the page key, at the position of
each item in the Metadata, and `en.json` keeps the Metadata lists themselves, so that the three
dictionaries keep the same shape. The block is `sheetUseDontUse`, in
`src/shared/docs/sheet-lists.ts`. `src/shared/docs/sheet-lists.test.ts` finds every `Docs` page
by file name and fails a page whose lists differ from the Metadata, an item without a
translation and a dictionary list whose number of items differs from the Metadata. Before the
move, the sheets of `nph-badge`, `nph-button`, `nph-icon` and `nph-label` took the lists Indiane
approved on 16/10/2026 (DSA-34, D2); the other pages already showed the lists of their sheets.

**Status.** Adopted by Indiane on 15/10/2026 (DSA-30, D1). Reviewed in the pull request
that brings it; the merge is the approval.

---

## P72 — Accessibility gate in the tests

This decision **closes a deferral of P19**: "interaction and accessibility tests will be
defined with the first real component".

**Technical conflict.** The first real component was `nph-icon` (PR #6), and
`src/components/` now has nine. Accessibility is proved only by assertions written per
component; `package.json` has neither `axe-core` nor the Storybook accessibility addon
(DSA-30, D3).

**Decision.**

- The Storybook accessibility addon (`@storybook/addon-a11y`) runs inside the tests,
  through the Storybook Vitest integration (`@storybook/addon-vitest`), and a violation
  fails the run.
- The rule set is WCAG 2.2 AA.
- The scope is every story, `Validation` and `Docs`: the `Docs` page is also read by
  people.
- The addon panel stays available while a story is written; the panel is not the gate.
- A known exception is written in the story itself, with the reason, the discarded
  alternative and the date, as `docs/stories.md`, §2.3, records an exception. Opening an
  exception is a human decision.

**Reason.** An assertion written per component proves what its author thought of. A rule
set run on every story catches what nobody thought of, and failing the run is what makes
it a gate.

**Impact.** The two dependencies, the test configuration and the fixes of the violations
found go through a pull request of their own. The assertions written per component stay.

**Out of scope.** Interaction tests, which P19 deferred in the same sentence. The CI
workflow, as P19 left it.

**Rite.** This decision touches the out of scope of P19, so it follows the rite of the
section "How to change one of these decisions": the technical conflict is above, the
proposal is this section, and the human review is the pull request. The text of P19 does
not change; only its out of scope gets the annotation.

**Annotation of 27/10/2026.** DSA-32 puts the gate in place: `@storybook/addon-a11y` and
`@storybook/addon-vitest` at the version of `storybook`, the stories as the `storybook`
project of `vitest.config.ts`, and `parameters.a11y` in `.storybook/preview.js` with
`test: 'error'` and the axe tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa`.
Each story is read once, in the initial globals (light mode, default language), after
`.storybook/settle.js` lets the transitions inside the shadow roots end. The decision itself
does not change.

**Status.** Adopted by Indiane on 15/10/2026 (DSA-30, D3). Reviewed in the pull request
that brings it; the merge is the approval.

---

## P73 — `nph-togglebutton`: API and semantics

**Decision.** `nph-togglebutton` is a Web Component with **open Shadow DOM** (P01), CSS
in its own file imported `?inline`, as in `nph-icon`. It has no slot, no `::part`, no
color property and no size property *(superseded by the amendment of 29/10/2026, DSA-61:
`size` exists)*. Anatomy only through semantic tokens. Invalid input
renders nothing and emits `console.error` only in development, one per cause — the rule of
P21, adopted here by its own decision, as in P66 and P68. The names follow P64.

1. **Properties.** The Figma property names are in Portuguese and the code API is in
   English (P64). The mapping below is a technical proposal of this implementation.

   | Figma | API |
   |---|---|
   | `marcado` | `pressed`, Boolean, reflected to the attribute |
   | `invalido` | `invalid`, Boolean, reflected to the attribute |
   | `desabilitado` | `disabled`, Boolean, reflected to the attribute |
   | the label text | `text`, String |
   | `ícone início` and `ícone fim` | `icon-start` and `icon-end`, String |
   | the accessible name of the icon-only piece | `label`, String |

   `label` becomes the `aria-label` of the native button, as in P68: an `aria-label` on
   the host would not name the button inside the shadow root. `state` and `texto` are not
   properties: `state` is the interaction, and `texto` is the presence of `text`.

2. **Semantics: `aria-pressed`.** The piece is a native `<button type="button">` inside
   the shadow root, with `delegatesFocus` and `aria-pressed` following `pressed`.
   `role="switch"` and `aria-checked` are not used: the accepted board separates the piece
   from `nph-switch` and `nph-checkbox`, and says it is a button that holds a state.
   `aria-pressed` is the semantics of exactly that. The piece is not form-associated: a
   choice that goes with a submission is `nph-checkbox`, as the board says.

3. **The event `nph-change`.** The piece fires `nph-change` when the person toggles it by
   click, Enter or Space. The event bubbles, crosses the shadow root (`composed`), is not
   cancelable, and carries `detail: { pressed: boolean }` with the new value. A change of
   `pressed` made from code never fires it, so a consumer that sets the property does not
   receive its own echo. It is the **first custom event of the repository**. The native
   `click` does not say the new value without reading the element, and the prefix `nph-`
   avoids a collision with the native `change`. `nph-toggle-group` (DSA-23, PR #92)
   consumes it. A `click()` called on the host toggles the piece and fires the event too, as
   a click of the person does; a disabled piece neither toggles nor fires, also for
   `click()`. The event is typed in `HTMLElementEventMap`, so a consumer gets `detail`
   typed.

4. **Icons.** *(Amended on 29/10/2026, DSA-61: `icon-end` defaults to `none`, one icon at
   most, and each icon is drawn `light` and `solid`.)* `icon-start` and `icon-end` take
   `auto` (default), `none` or a name from the `nph-icon` core. `auto` is the pair of the board: `xmark` when off and `check` when on.
   Both glyphs are rendered, stacked, and cross-fade by opacity, so the change is the
   motion of D6 and not a swap of nodes. `none` turns the icon off. A core name is one
   fixed icon, with no swap. The board says that the icon changes in the instance, so the
   consumer may give another one; a single property per side covers the board's boolean
   (on by default) and the consumer's icon, without four properties. The icons are
   `icon/size-sm` and `aria-hidden`.

5. **`disabled` wins over `invalid`.** The board draws `desabilitado` only with `state`
   `default` and not invalid. In runtime, `disabled` suppresses the error border: it is
   listed in the sheet as an invalid combination, and is not a `console.error` case.

6. **Icon only.** With no text, the piece shows one icon, from `icon-start`; `icon-end` is
   ignored. It requires `label`. It is **50 by 36 px** *(amended on 29/10/2026, DSA-61: the
   icon follows the size, 50 by 28, 54 by 36 or 58 by 44 px)*, as the board measures it from the
   variables of set `1512:719`, and it is **not square**: the rule of `nph-button`, which
   makes the icon-only box square, is not copied.

7. **Invalid input.** The piece draws nothing and emits one `console.error` per cause, only
   in development, when: there is no `text` and no `label`; `icon-start` or `icon-end` is
   not `auto`, `none` or a core name; the piece is icon only and `icon-start` is `none`.
   `icon-end` is validated even when the piece is icon only, although it is ignored in the
   drawing. An empty string is invalid; removing the attribute leaves the property `null`,
   and the piece reads `null` as `auto`. The check runs again only when `text`, `label`,
   `icon-start` or `icon-end` changes, so toggling does not repeat the same error.

8. **Motion.** The off-to-on change animates the background, the border, the icon color,
   the label color and the opacity of the icons on `motion/state-duration` and
   `motion/state-easing`, always as a pair (D6). Width, height and position never animate.
   Under `prefers-reduced-motion` the change takes `togglebutton/reduced-duration`, and the color
   still changes.

**Reduced motion and `core/duration/100`.** The evidence of D6 and `movimento_reduzido` in
`design.md` name `core/duration/100`. Rule 4 of `design.md` forbids a component from
consuming `core/*`, and the anti-pattern A57 allows only `var(--nph-motion-*)` for a
duration or a curve. `motion/hover-duration` is the semantic alias of
`core/duration/100`, with the same value, 100 ms, so the piece uses it and no token is
created or changed. It touches the anti-pattern A58 (combine duration and curve outside the motion
roles): the pair rule says each role is two tokens that never mix, and the piece uses the
duration of the `hover` role with the curve of the `state` role. The two curves have the same value, `cubic-bezier(0.4, 0, 0.2, 1)`.
**Answered on 2026-11-30 (D7 of DSA-22, applied by DSA-131):** the piece reads its own
token `togglebutton/reduced-duration`, which aliases `motion/reduced-duration`
(`core/duration/100`, 100 ms), in place of `motion/hover-duration`. The value does not
change. The other 17 components moved to `motion/reduced-duration` in DSA-132 (30/11/2026,
D-1: straight, with no component token of their own), so every decision above that names
`motion/hover-duration` for reduced motion now reads `motion/reduced-duration`.

**Points for review.**

- **D6 against `movimento_regras.anime_apenas`.** `design.md` lists only opacity and
  transform as animatable; D6 animates background, border and colors. The accepted
  evidence prevails, and `design.md` does not change.
- **`use` of tokens in `design.md` narrower than the accepted board.** `color/muted` (the
  track), `color/background` (the inner area), `space/inline-tight` (on four sides) and the
  focus tokens of this piece. `design.md` does not change in this pull request; widening the
  `use` is a decision of Indiane, through Claude in Figma, as P68 recorded for L-b.
- **Contrast, measured and known limits.** The component test measures the seven brands in
  light and dark. The off label is `color/muted-foreground` on `color/muted`, and `design.md`
  marks that token as not for text needed to complete the task; it measures 5.76:1 in light and
  6.61:1 in dark, so it passes 4.5:1. The outline of the pressed inner area, `color/primary-border`
  on the track, passes 3:1 in all 14 brand and scheme pairs: the lowest value is 3.31:1 in dark
  gerencial, and 4.27:1 in light educacao. The error border, `status/error` on `color/background`,
  measures 6.88:1 in light and 5.01:1 in dark. The focus border is `color/primary`, and `design.md`
  says only `focus/border` guarantees 3:1 against the halo. It does not pass 3:1 in two ways: against
  the page background, only in dark gerencial (2.71:1) and dark rh (2.88:1); against the halo, in all
  seven brands in dark (1.76:1 to 2.94:1). In light it passes, and the lowest value is 3.33:1 against
  the halo, in educacao. The piece follows the accepted board, which draws the border in
  `color/primary`; moving it to `focus/border` is a decision of Indiane, through Claude in Figma.

**Source.** Board `nph-togglebutton` (`1512:27498`, set `1512:719`) of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 07/10/2026, with the Figma UX QA approved on
07/10/2026 and the textual audit on 08/10/2026; the motion, answered by Indiane on
19/10/2026 (D6). The names `pressed`, `invalid`, `text`, `label`, `icon-start` and
`icon-end` and the mapping from the Figma properties, `aria-pressed`, the event
`nph-change`, the values `auto` and `none`, the cross-fade of the two icons, the rule that
`disabled` wins and the invalid input rule are a technical proposal of this implementation.

**Out of scope.** Form association and form submission. The Usage section of the page
(P70, DSA-35). The page lists read from the Metadata (P71, DSA-34). The accessibility gate
(P72, DSA-32). The brand story (DSA-36). `aria-invalid`, which is not valid on a button. A
`size` property *(added by the amendment of 29/10/2026, DSA-61)*. A slot. The pieces `nph-switch` and `nph-checkbox`,
which are planned.

**Status.** Anatomy and behavior accepted by Indiane on 07/10/2026; motion answered on
19/10/2026. API and semantics are reviewed in the pull request that brings them; the merge
is the approval.

### Amendment of 29/10/2026 — DSA-61: size, the new states and one icon at most

**Technical conflict.** The decision has no size property, draws the off piece on a
`color/muted` track and the pressed one as a raised inner area with `elevation/subtle` and a
`color/primary-border` outline, changes only the label color on hover, draws every icon
`light` and lets `icon-start` and `icon-end` both default to `auto`, so a piece with text
shows two icons. On 29/10/2026 Indiane accepted the board again (`1512:27498`, set
`1512:719`), with the size and new states, and three tokens, `togglebutton/background-hover`,
`togglebutton/background-checked` and `togglebutton/background-checked-hover`
(`docs/operacao/evidencias/DSA-61/figma-docs-accepted-2026-10-29.md`).

**Decision.**

1. **`size`.** A new property, the Figma `tamanho`: `compact`, `default` (the default) or
   `large`, reflected, because the internal CSS selects the height by it:
   `control/height-compact`, `control/height-default` or `control/height-large`, with or
   without text. It is compared as written, as in `nph-button` and `nph-input`: a value
   with spaces around it is invalid input. Any other value draws nothing and emits one
   `console.error` in development (item 7). Padding, radius, gap and text role do not
   change with the size.
2. **States.** The box has no background and no visible border off at rest; the border
   stays, transparent, so the invalid border and the focus offsets do not change the size.
   Off on hover the box takes `togglebutton/background-hover`; pressed,
   `togglebutton/background-checked`; pressed on hover,
   `togglebutton/background-checked-hover`. The label is `color/muted-foreground` off at rest
   and `color/foreground` otherwise. The inner area has no background, shadow or outline of
   its own: `elevation/subtle`, `color/primary-border` and the `color/muted` track leave the
   piece. The pressed state shows in the background, the label color and the icon; no
   semibold label and no stroke (decision of Indiane on 29/10/2026, option A of the preview).
   Disabled keeps the rest colors of its pressed value, so a pressed disabled piece keeps
   `togglebutton/background-checked`.
3. **Solid icon.** Each icon is drawn twice, `light` and `solid`, stacked in one cell, as
   P88 does for `nph-button`; the CSS shows `solid` when the piece is on or under the pointer
   and enabled, and `light` off at rest and whenever the piece is disabled. For `auto` that
   is four drawings, `xmark` and `check` in each style, still cross-faded by opacity on the
   motion of D6 (item 8).
4. **One icon at most.** `icon-start` keeps the default `auto`; `icon-end` now defaults to
   `none`. With text, both on is invalid input: the piece draws nothing and emits one
   `console.error` in development. To put the icon at the end, set `icon-start` to `none`.
   Icon only keeps item 6: it draws `icon-start` and ignores `icon-end`. Removing the
   `icon-end` attribute leaves the property `null`, and the piece reads it as `none`.
5. **Icon only by size.** The icon of the icon-only piece follows the size: `icon/size-sm` in
   `compact`, `icon/size-md` in `default` and `icon/size-lg` in `large`; with text it stays
   `icon/size-sm`. The piece still hugs its content and is never square: 50 by 28, 54 by 36
   and 58 by 44 px.
6. **Motion.** The box animates its background, border and color; the inner area has
   nothing left to animate. Item 8 holds otherwise.

**Contrast, measured.** The label and the icon pass 6:1 on the background of each state in
the seven brands and both schemes, as the board says: `color/muted-foreground` on the page,
and `color/foreground` on the three `togglebutton/*` backgrounds. Known limit, accepted by
Indiane on 29/10/2026: the checked background is 1.26:1 on the page in light and 1.54:1 in
dark, and in dark without an icon the label barely changes; the state is also told by
`aria-pressed`. The test pins both values.

**Compatibility.** A consumer that set `icon-end` and left `icon-start` on its default now
gets invalid input, and one that relied on two icons by default now gets one. No consumer in
the repository does either; `nph-toggle-group` writes `size` on its buttons (P76, amendment
of 29/10/2026).

**Status.** Rules accepted by Indiane on 29/10/2026; reviewed in the pull request that
brings them; the merge is the approval.

---

## P75 — Package `@iatec/nephos`: first release candidate

This decision **amends P19 and P70**. P19 left public publishing and the CI workflow out
of scope, and P70 fixed the package name as `nephos`, kept `private` as `true` and left
publishing to a registry, the version policy and how a consumer obtains the package out of
scope. The scope of P19 on public publishing stays as it was: the feed below is private.

**Technical conflict.** The products that will consume Nephos (Angular, Vue, React and
Blazor applications) need to install it, and nothing in the repository lets them: the name is
not scoped, the package is private, `lit` and Font Awesome Pro are `dependencies` that a
consumer cannot pin, and there is no build, no types and no manifest. P70 promised the entry
points and a test that the import line resolves; this decision delivers both and the
publication around them.

**Decision.**

1. **Name, visibility and version.** The package is `@iatec/nephos`. `private` is removed.
   The version is `5.0.0-rc.1`.
2. **Where and under which tag.** Release candidates are published to the Azure DevOps
   Artifacts feed `IATec.Community`
   (`https://sda-iatec.pkgs.visualstudio.com/_packaging/IATec.Community/npm/registry/`), by an
   Azure Pipeline that is a separate pull request. `publishConfig` carries the registry and the
   npm dist-tag `rc`: the pipeline never publishes a release candidate to `latest`. Azure Artifacts versions are
   immutable, so each publish bumps the counter (`rc.2`, `rc.3`, ...); a published version is
   never replaced.
3. **Scope of `rc.1`: the 10 components that exist on `v/5.0.0`**: `nph-badge`,
   `nph-button`, `nph-icon`, `nph-kbd`, `nph-label`, `nph-separator`, `nph-skeleton`,
   `nph-spinner`, `nph-togglebutton` and `nph-tooltip`. A component that is added later enters
   by adding its folder: the build and the `exports` pattern take it without a change.
4. **Custom elements only.** There is no React, Vue, Angular or Blazor wrapper: `AGENTS.md`
   forbids framework authoring, and a custom element is consumed by all four. The package
   ships `.d.ts` declarations, with each tag in `HTMLElementTagNameMap`, and a Custom
   Elements Manifest, `custom-elements.json`, written by `@custom-elements-manifest/analyzer`
   with its Lit plugin. The consumption guide per framework is `docs/consuming.md`.
5. **Peers.** `lit` (`^3.3.3`) and `@fortawesome/pro-light-svg-icons` and
   `@fortawesome/pro-solid-svg-icons` (`^6.7.2`) are `peerDependencies`. They stay in
   `devDependencies` at the versions the repository uses, so Storybook and the tests run as
   before. The Font Awesome Pro license stays with whoever installs it (P70): **every
   consumer, and every CI that installs the package, needs a Font Awesome Pro npm token.**
6. **Public entry points (`exports`).** `./nph-*` (one per component, `types` and `import`),
   `./tokens.css`, `./scrollbar.css`, `./custom-elements.json` and `./package.json`.
   `scrollbar.css` is public because `docs/tokens.md` already tells whoever consumes the
   tokens to load it right after them. The generated token CSS is copied to `dist/` as it
   is: no token is created or changed by the build.
7. **Layout of `dist/`.** `dist/<tag>/<tag>.js` and `dist/<tag>/<tag>.d.ts`, one ES module
   per component and ESM only; code that several components share and is not a component goes
   to `dist/shared/`, so no component is defined twice. `dist/tokens.css`,
   `dist/scrollbar.css` and `dist/custom-elements.json` complete it. `lit` and
   `@fortawesome/*` are external. The `?inline` CSS is a string inside the module (P70).
8. **The global CSS of `nph-label`.** `nph-label` has no Shadow DOM (P62.1), so its CSS is a
   plain `import './nph-label.css'`. The library build turns that import into a module that
   adopts the stylesheet once on the document, with `document.adoptedStyleSheets`, and falls
   back to a `<style>` element where constructable stylesheets do not exist. One line,
   `import '@iatec/nephos/nph-label'`, is enough in Vite, in the Angular CLI and in a bundle
   served to Blazor. `adoptedStyleSheets` was chosen over a `<style>` element because it is not
   blocked by a `style-src` Content Security Policy without `unsafe-inline`. The rule is
   document-wide: a `nph-label` inside the shadow root of another component is not reached.
   `import.meta.env` is replaced by the build, so a consumer without Vite does not break.
9. **`sideEffects` is `true`.** Importing a component registers it, and importing
   `tokens.css` loads it: both are side effects. The value is written down, and not left as
   the default, because a list that covers only `dist/` makes the bundler of this repository
   (Storybook included) drop `import '../nph-icon/nph-icon'` and ship components that never
   register.
10. **The proof.** `npm run build:lib` writes `dist/`; `npm run test:package` checks that
    every component folder resolves through `exports` in JavaScript and in declarations, has
    its tag in `HTMLElementTagNameMap` and in the manifest, that every import line the
    documentation shows resolves, that importing a component registers every component it
    renders, and that `dist/` carries no story, test, local path or `import.meta.env`;
    `npm run pack:check` runs `publint` and `@arethetypeswrong/cli` on the packed tarball.
    This is the check P70 promised for the import line of each page.
11. **Files this decision adds** outside the paths P03 lists: `vite.config.lib.ts`,
    `tsconfig.build.json`, `custom-elements-manifest.config.mjs`, `scripts/build-lib.mjs`
    and `scripts/test-package.mjs`; three development dependencies, `publint`,
    `@arethetypeswrong/cli` and `@custom-elements-manifest/analyzer`.

**Reason.** A design system consumed by products has to be installable, typed and
described. Custom elements keep the one implementation that AGENTS.md allows, and a private
feed with a release-candidate tag lets the products try it without a version that promises
stability.

**Known limit.** Font Awesome publishes each icon as a CommonJS file (`faBars.js`), and
`nph-icon` imports one file per approved icon and style. A browser cannot load those through an import map.
A consumer without a bundler step, as in Blazor, bundles `@iatec/nephos` into one file first.
Inlining the icon data in the package would remove the step, and would also put Font Awesome
Pro artwork in a package, which P70 did not allow; that is a decision for a later release.

**Out of scope.** The Azure Pipeline that builds and publishes (a separate pull request). A
release that takes the `latest` tag, and any public registry. Framework wrappers. The
Usage section of each `Docs` page (P70, DSA-35), which this decision unblocks. A root entry
point (`import '@iatec/nephos'`) that registers everything.

**Annotation of 26/10/2026.** The Azure Pipeline also publishes the static Storybook as the
private pipeline artifact `storybook` (see the annotation of the same date in P19). The
package, the feed and the `rc` tag do not change.
Superseded on 16/11/2026: the Storybook moved to its own pipeline (see the annotation of that
date in P19), so the pipeline of this decision builds and publishes only the package.

**Annotation of 07/11/2026.** The feed has `latest` on `5.0.0-rc.1`. The pipeline published it
with `npm publish --tag rc` (run 609226), and Azure Artifacts, like the npm registry, gives
`latest` to the first version ever published of a package, whatever `--tag` says. This is the
only exception to "a release candidate never takes `latest`": `5.0.0-rc.2` and later go only to
`rc`, so `latest` stays on `rc.1` until a stable version is published. A consumer installs a
release candidate by its exact version or with `@rc`, never without a tag (`docs/release.md`).

**Annotation of 30/11/2026.** P144 moves this package to `packages/web-components` of an npm
workspaces monorepo. The name, the `exports`, the files and the content of the tarball do not
change, and the paths of item 11 move with the package. Item 4 holds for this package: it ships
custom elements only, with no wrapper. A framework package, later, is a separate package,
`@iatec/nephos-<framework>`, that only exposes these custom elements to its framework; P144
creates none.

**Annotation of 02/12/2026 (DSA-160).** The sentence of item 4, "There is no React, Vue, Angular or Blazor wrapper", is superseded for
Angular: P146 creates `@iatec/nephos-angular`, a separate package that only exposes these custom elements to Angular, and `DSA-160`
publishes it. `@iatec/nephos` itself still ships custom elements only, with no wrapper, and there is still no React, Vue or Blazor
package. The text of item 4 stays as it was written. Item 2 holds for both packages: the same feed, the same `rc` tag, and the pipeline
publishes them together, in lockstep (see the amendment of 02/12/2026 of P146).

**Status.** Approved by Elvys on 19/10/2026. It amends P70, which Indiane adopted on
15/10/2026: her confirmation is requested in the review of the pull request that brings
this decision. Reviewed in that pull request; the merge is the approval.

**Annotation of 22/12/2026 (P156).** The out-of-scope item "a release that takes the `latest` tag" is superseded by P156: the stable
version `5.0.0` goes to `latest`. Release candidates keep the `rc` tag.
---
## P74 — `nph-avatar`: API and semantics

**Decision.** `nph-avatar` is a Web Component with **open Shadow DOM** (P01), CSS in its
own file imported `?inline`, as in `nph-icon`. It has no slot, no `::part`, no event, no
color property and no shape property. Anatomy only through semantic tokens. Invalid input
renders nothing and emits `console.error` only in development, one per cause — the rule of
P21, adopted here by its own decision, as in P66, P68 and P73. The names follow P64.

1. **Properties.** The Figma property names are in English for `size` and in Portuguese
   for `tipo`, and the code API is in English (P64). The mapping below is a technical
   proposal of this implementation.

   | Figma | API |
   |---|---|
   | `size` | `size`, `sm` (default), `md` or `lg`, reflected to the attribute |
   | the photo of the person | `src`, String |
   | the accessible name | `label`, String |
   | `tipo`: `foto` or `sem foto` | not a property: it derives from `src` |

   `size` reflects because the internal CSS selects the box by it. `tipo` derives from
   `src`: a non-empty `src`, after trim, is `foto`; without it, the piece is `sem foto`.
   The precedent is P73, where the presence of `text` derives the Figma `texto`. The
   default is **inverted on purpose**: in Figma the default of `tipo` is `foto`, while in
   code the absence of `src` is the natural default, so `<nph-avatar>` with no attribute
   draws `sem foto`. A consumer that passes `src` gets `foto`; swapping the type of one
   avatar is adding or removing its `src`.

2. **Semantics.** Without `label`, or with a `label` of only whitespace, the host takes
   `aria-hidden="true"` and no role: the avatar is decorative, as `nph-icon` is, because the
   person's name is next to it. With a `label` that has text, the host takes `role="img"`
   and `aria-label`. The name is on the host and not on the inner image, which always has
   `alt=""`. The avatar is never focusable, has no `tabindex` and is not a button. A missing
   `label` and a missing `src` are not errors: the empty avatar that `nph-select` (DSA-29,
   D4) shows before a choice, `<nph-avatar size="sm">` with no attribute, is valid and
   silent. `nph-avatar-stack` (DSA-25) reads the group's names itself and passes no `label`
   to its avatars.

3. **Photo lifecycle.** The person icon (`nph-icon` `user`, style `light`, at the
   `icon/size-*` of the same size, D1 and D2) shows while the photo loads and stays if the
   photo fails; the photo takes its place on `load` (D3). The `<img>` is rendered only for a
   non-empty `src` after trim, and a new `src` starts the wait again. The piece emits no
   event, for the load or for the failure, and no error: a photo that does not load is not a
   failure of the avatar.

4. **Border.** The border (`border/width` in `color/border`, D4) is drawn by the avatar's
   own `::after`, inside the frame and over the photo, with the corner of the frame
   (`border-radius: inherit`) and `pointer-events: none`. The paint order is structural:
   `:host::after` paints after the shadow content, so it comes above the `<img>`. The test
   reads the computed style of the pseudo-element and does not read pixels. It is the
   separation that `nph-avatar-stack` (DSA-25) uses between overlapped avatars: the stack
   draws no ring. There is no property for it.

5. **Host box.** The host is exactly the avatar size, `avatar/size-sm`, `-md` or `-lg`
   (24, 32 and 40 px), with `box-sizing: border-box`, `display: inline-flex`, `flex: none`
   and `vertical-align: middle`, and it clips its content. It adds no height or width, so a
   consumer can count on it: the 40 px option row with an avatar in DSA-29 D9 and the
   overlap of `nph-avatar-stack` depend on a box of exactly 24, 32 or 40.

6. **Absences.** No slot, no `::part`, no event, no initials, no `shape` property and no
   form association. The Figma frame has no initials: the fallback is only the photo and the
   person icon. The count of a group ("+N") is a piece of `nph-avatar-stack` made with the
   tokens of the avatar; the avatar has no counting mode.

7. **Invalid input.** An invalid `size` renders nothing, takes no space, leaves
   `data-nph-rendered` out and emits one `console.error` per cause, only in development. A
   valid value set afterwards makes the piece draw. No `src` and no `label` is valid and emits
   nothing.

**Source.** Frame `nph-avatar` (`1434:30`, set `1434:29`) of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 06/10/2026, with the Figma UX QA and the textual
audit approved; D1 to D4 answered on 19/10/2026. The names `src` and `label`, the derivation
of `tipo` from `src`, the semantics of the host, the lifecycle of the photo and the invalid
input rule are a technical proposal of this implementation.

**Out of scope.** `nph-avatar-stack` (DSA-25) and `nph-select` (DSA-29), which are planned.
Initials. A circle or any other shape. Widening the `use` text in `design.md` for the tokens
the avatar consumes (`color/muted`, `color/muted-foreground`, `color/border`, `icon/size-*`
and `avatar/radius-*`, which `nph-skeleton` also consumes): it is the pending decision D5 of
DSA-24, with Indiane, and the component keeps consuming them either way. The Usage section of
the page (P70, DSA-35), the page lists read from the Metadata (P71, DSA-34) and the
accessibility gate (P72, DSA-32).

**Status.** Anatomy and behavior accepted by Indiane on 06/10/2026; D1 to D4 answered on
19/10/2026. API and semantics are reviewed in the pull request that brings them; the merge
is the approval.

---

## P76 — `nph-toggle-group`: API and semantics

**Decision.** `nph-toggle-group` is a Web Component with **open Shadow DOM** (P01), CSS in
its own file imported `?inline`, as in `nph-icon`. Its shadow root holds only the default
slot, and the host is the row. It has no `::part`, no color property, no size property *(superseded
by the amendment of 29/10/2026, DSA-61: `size` exists)* and no form association. Anatomy only through semantic tokens: the group consumes one,
`space/inline`. Invalid input renders nothing and emits `console.error` only in development,
one per cause — the rule of P21, adopted here by its own decision, as in P66, P68, P73 and
P74. The names follow P64.

1. **Properties.** The Figma frame has two properties, `texto` and `mostrar 3º`, and leaves
   single and multiple selection to code. The mapping below is a technical proposal of this
   implementation.

   | Figma | API |
   |---|---|
   | the name of the group (`aria-label`) | `label`, String |
   | single or multiple selection, "behavior, resolved in code" | `selection`, `single` (default) or `multiple` |
   | the value the group receives (D3) | `value`, a list of strings; the attribute is words separated by spaces |
   | `texto` | not a property: it is the presence of `text` on each button (P73) |
   | `mostrar 3º` | not a property: three is only the limit of the Figma set (D2) |
   | `marcado`, `state`, `desabilitado`, `invalido` | not properties of the group: they stay on each `nph-togglebutton` |

2. **The default slot and the `value` attribute.** The group takes `nph-togglebutton`
   children. Each child names itself with a `value` **attribute**, which the group reads with
   `getAttribute('value')`, trimmed: a non-empty word with no whitespace, unique in the group.
   `nph-togglebutton` does not declare it: it ignores the attribute, it has no `value`
   property and no type for it, and **P73 is not amended**. The cost is a contract that lives
   in the group and not in the button; the gain is that a component already merged stays as
   it is. A child that is not an `nph-togglebutton`, or a button without `value`, is not part
   of the selection, and neither is a button whose `value` has whitespace inside
   (`"bold italic"`): the attribute of the group reads words separated by spaces, so a value of
   two words would be emitted as one item and lost when the list is written back with
   `join(' ')`. Such a button is treated as one with an empty or repeated value: not
   selectable, with a warning in development.

3. **`value` and the source of truth.** The group is the source of truth of the selection:
   in `willUpdate` and when the slot changes, it writes `pressed` on every child from `value`,
   so a `pressed` attribute in the markup of a child does not survive. With no value, none is
   checked (D3). Single selection holds zero or one item, and a second one is dropped with a
   warning. Setting `value` from code moves the checks and never fires the event. Changing
   only the `value` attribute of a direct child raises no `slotchange`, so the group also
   observes that attribute (a `MutationObserver` on the host, filtered to the direct buttons,
   connected and disconnected with the element); on a change it writes `pressed` again and
   checks the composition, and it never fires the event.

4. **Single selection (D3).** Checking a button unchecks the others, and one button stays
   checked once a choice is made. A click on the checked button does nothing: the group
   listens to `click` in the **capture** phase and stops it before it reaches the button, so
   the button does not toggle, does not flicker, `nph-change` does not fire and no group
   event fires. Enter and Space on the native button produce the same `click`, and `click()`
   on the button host too. Cost: that click does not reach a listener of the consumer, as the
   click on a disabled `nph-togglebutton` does not, in P73. A disabled button is left to its
   own rule. Multiple selection has no such block: each button toggles on its own.

5. **The event `nph-value-change`.** When the person changes the selection, the group fires
   `nph-value-change`, with `bubbles`, `composed` and no `cancelable`, and `detail: { value }`,
   the list of checked values in the order of the buttons. The name is different from
   `nph-change` because `HTMLElementEventMap['nph-change']` is already typed with `{ pressed }`
   by `nph-togglebutton`, and one name cannot carry two types; the group also does not stop the
   `nph-change` of each button, so an ancestor still hears both. A change of `value` from code
   never fires it.

6. **Semantics.** The host is `role="group"`, set in `willUpdate` as `nph-icon` and
   `nph-avatar` do, and its name is `label`, which becomes its `aria-label`. A name the consumer
   puts on the host with `aria-label` or `aria-labelledby` also counts; the second works only on
   the host, because an id reference does not cross a shadow root. The buttons stay buttons with
   `aria-pressed`. In single selection the group is **not** a `radiogroup`: P73 fixes
   `aria-pressed` and rejects `aria-checked`, and the accepted frame separates the piece from the
   controls that choose. **Known limit:** the screen reader reads the state of each button and
   does not announce that the choice is exclusive.

7. **Keyboard.** *(Changed by D5 of DSA-23, answered by Indiane on 2026-11-23 and applied in
   DSA-115: the first version of this item gave one Tab stop per button and no arrow keys.)* The
   group is one Tab stop, with a roving tabindex, as Radix Toggle Group does. Tab enters on the
   first checked button, or on the first enabled one when none is checked, and the next Tab
   leaves the group. The left and right arrows move the focus between the buttons and wrap
   (mirrored in a right-to-left page), Home and End go to the first and the last, and a disabled
   button is skipped. The arrows only move the focus; Enter and Space toggle. Inside an
   `nph-toolbar` the group steps aside: the bar keeps one roving for the whole bar (WAI-ARIA
   Authoring Practices, Toolbar), so the group writes no `tabindex` and handles no arrow key
   there. Each button still shows its own focus and the group does not receive focus: it has no
   `tabindex` of its own and no `delegatesFocus`.

8. **Box.** `display: inline-flex` with `gap` `space/inline` (8 px), `align-items: stretch`,
   no wrap, no background, border, outline, opacity or transition. The height comes from each
   button, `control/height-default`. `space/inline` is wider than the border and the halo of
   one button (`2 × border/width + focus/ring-width`), so a focused button is not covered by
   its neighbor.

9. **Invalid input and composition.** Two causes render nothing, take no space, leave
   `data-nph-rendered` out and emit one `console.error` each, only in development: a
   `selection` that is not `single` or `multiple`, and no name (no `label`, no `aria-label` and
   no `aria-labelledby`). Problems in the composition render the group anyway and emit one
   `console.warn` each, only in development, and the same problem is not repeated while it
   lasts: fewer than two buttons (D2, there is no maximum), a child that is not an
   `nph-togglebutton`, a button without `value`, a button whose `value` has more than one
   word, a repeated `value`, a value that matches no button, buttons with text mixed with
   icon-only buttons (D4), and more than one value in single selection.

10. **Icons (D1).** The Alignment and Formatting examples need `align-left`, `align-center`,
    `align-right`, `bold`, `italic` and `underline`. They enter the block `icones_nucleo` of
    `design.md`, category `acao`, and the closed map of `nph-icon`, in `light` and `solid`,
    Font Awesome Pro 6.7.2. The task does it; no token is created or changed.

11. **The package (P75).** `nph-toggle-group` is the first tag with two parts after the
    prefix. P75 says a component added later enters by adding its folder, but three checks
    of the package assumed one part, `nph-[a-z]+`: the filter of the Custom Elements Manifest in
    `custom-elements-manifest.config.mjs`, and the two expressions of `scripts/test-package.mjs`
    that read the tag and the imports of a component. They now take
    `nph-[a-z]+(?:-[a-z]+)*`, so the promise of P75 holds; without it `npm run test:package`
    fails for the group (the tag is not in the manifest, and its bare import is not found).
    No other line of those files changes.

**Divergence between sources, resolved.** The Description of the accepted frame says each
button holds its own state and the group only gathers and spaces the buttons. D3, answered
later and repeated in the task, says the group coordinates single selection and each button
no longer holds that choice alone. The code follows D3.

**Points for review.**

- **Reading `value` from an attribute** and not adding a property to `nph-togglebutton`, with
  the cost above.
- **The first slot of the repository.** The other pieces have none.
- **The name `nph-value-change`**, and not `nph-change` with a union type.
- **`role="group"` on the host**, and the known limit of single selection.
- **The click blocked in capture** on the checked button, which hides that click from the
  consumer.
- **Use and do-not-use lists.** "For a single option, use `nph-togglebutton`, without a
  group" is listed under "When to use" in the accepted frame; the sheet and the page put it in
  "When not to use", where a redirection reads as what it is.
- **Decisions D4 and D5**, answered by Indiane on 23/11/2026 (DSA-23), both as recommended: D4,
  when text and icon-only buttons are mixed the group warns in the console in development and
  renders; D5, the group is one Tab stop with a roving tabindex and arrow keys (item 7, applied
  in DSA-115).

**Source.** Frame `nph-toggle-group` (`1580:61`, set `1580:60`) of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 08/10/2026, with the Figma UX QA and the textual
audit approved; D1 to D3 answered on 19/10/2026. The names `label`, `selection` and `value`, the
`value` attribute of each button, the event `nph-value-change`, the semantics of the host, the
capture rule for the click and the invalid input and composition rules are a technical proposal
of this implementation.

**Out of scope.** A toolbar and the roving tabindex across groups (the group steps aside inside a toolbar, item 7). `nph-switch` and
`nph-checkbox`, which are planned. A `size` *(added by the amendment of 29/10/2026, DSA-61)*,
`disabled` or `invalid` property on the group, a maximum, an orientation, a form association and a color property. Moving `value` into
`nph-togglebutton`. The Usage section of the page (P70, DSA-35), the page lists read from the
Metadata (P71, DSA-34) and the accessibility gate (P72, DSA-32).

**Status.** Anatomy and behavior accepted by Indiane on 08/10/2026; D1 to D3 answered on
19/10/2026. API and semantics are reviewed in the pull request that brings them; the merge
is the approval.

### Amendment of 29/10/2026 — DSA-61: size

**Technical conflict.** The decision has no size property: every button is
`control/height-default`. On 29/10/2026 Indiane accepted the frame again (`1580:61`, set
`1580:60`) with the property `tamanho`, `compacto`, `padrão` and `grande`, which every
button of the group follows
(`docs/operacao/evidencias/DSA-61/figma-docs-accepted-2026-10-29.md`).

**Decision.**

1. **`size`.** A new property, `compact`, `default` (the default) or `large`, reflected so the
   attribute shows the size the buttons take. Any other value, compared as written, draws
   nothing and emits one `console.error` in development, as `selection` does.
2. **The group writes it.** The group is already the source of truth of `pressed`; it now
   writes `size` on every `nph-togglebutton` child in the same pass, so the buttons always
   share one height and, icon only, one icon size (P73, amendment of 29/10/2026). A `size`
   set on a button inside the group is overwritten, and a button added later takes it.
3. **Unchanged.** The group consumes only `space/inline`, between the buttons in every size,
   and adds no color, border or focus.

**Status.** Rules accepted by Indiane on 29/10/2026; reviewed in the pull request that
brings them; the merge is the approval.

---

## P77 — `nph-tooltip`: any element, opened on hover and on keyboard focus

This decision **amends P65 and P62.6**. P65 fixed a balloon that only the `info` trigger of
`nph-label` used, that the consumer opened, closed and positioned, and that was a `role="status"`
live region; P62.6 fixed that trigger as a button that toggled the balloon by click, below the
label. Indiane redefined the piece on 19/10/2026 and accepted the new board on 20/10/2026
(DSA-42). The text of P65 and P62.6 is kept as it was written; the paragraphs this decision
replaces carry a "Superseded by P77" mark.

**Technical conflict.** The new contract (a balloon for **any** element, opened by the pointer
and by the keyboard focus, closed by the pointer leaving, by blur and by Esc, flipping when it
does not fit) cannot be met with a component that the consumer opens and positions, nor with a
live region that announces on activation. The board also leaves open how another element
attaches the balloon in code ("is defined in the spec"), which DSA-39 (the value balloon of the
slider) and DSA-43 (the icon-only button) both wait for.

**Decision.**

1. **API: four properties, no event, no slot, no `::part`.** *(Superseded by the amendment of 22/10/2026, DSA-48: a fifth property, `relation`, says whether the balloon describes or names the element.)*

   | Property | Role |
   |---|---|
   | `text` | String, empty by default. The balloon content, already localized. Unchanged from P65 |
   | `for` | String, reflected. The `id` of the element that opens the balloon, looked up in the **same root** as the tooltip |
   | `side` | `top` (default), `bottom`, `left` or `right`. The **preferred** side |
   | `open` | Boolean, reflected, `false` by default. The state. The tooltip turns it on and off; the consumer may turn it on to show the balloon open, and the closing rules still hold |

   **Why `side` is code API and not a Figma property.** The task says the Figma component gets no
   side property and that the code "implements the placement as behavior" (`DSA-42.md`,
   decision D1). The balloon has no arrow, so it looks the same on any side, and a Figma variant
   would draw nothing different. That is what "behavior" means there: the side is not a variant.
   It does not say the code has no way to ask for one, and the board requires the four sides
   ("top, bottom, left and right"). Without `side`, `left` and `right` could never be reached,
   because a flip only goes to the opposite side. So `side` is a preferred side, with the flip as
   behavior. If a reading of D1 as "no side API at all" prevails, the fallback is automatic
   placement only (top, then bottom, then the side with more room).
2. **How an element attaches the balloon: `for`.** The tooltip is a sibling of the element, in the
   same root, and `for` is the `id` of the element (`<nph-tooltip for="delete" text="Delete">`),
   like the native `<label for>`. The lookup uses `getRootNode()`, never `document`: inside the
   shadow root of another component, the element is looked up there. A component that needs the
   balloon on an element inside its own shadow root renders its own `nph-tooltip` next to it, with
   `for` pointing at the internal `id`; that is how `nph-label` does it (it has no shadow root, so
   the root is the document or the shadow root that contains the label), and how DSA-39 and DSA-43
   are to do it. Wrapping the element in a slot was refused: it breaks flex layouts and the
   `nph-toggle-group` slot, and a reference from a slotted element to text in the shadow root of
   the wrapper does not exist in ARIA. An attribute on the element (`tooltip="..."`) was refused:
   every component would reimplement it, and the board says "any element".
3. **Opening.** *(Superseded by the amendment of 22/10/2026, DSA-48: the pointer waits `motion/hover-delay`, focus does not; only an element that receives focus opens it; Enter and Space do not bring the focus hold back.)* On hover, only with a mouse or a pen, and on keyboard focus, with no delay. Focus
   opens it only when the element that has the focus matches `:focus-visible` and the last pointer
   action on the element was not a touch (a tap that focuses a button, or a field, does not open
   it; the next key press makes the keyboard count again). Touch never opens it: without hover,
   essential information never lives only in the balloon. A click, Enter or Space on the element
   does nothing to the balloon.
4. **Closing.** The balloon has two independent holds: the pointer (over the element or over the
   balloon) and the focus (visible focus on the element). It is open while either holds and closes
   when both are gone. Esc, listened to on the document in the capture phase and only while open,
   closes it, drops both holds and stops the key (`stopPropagation` and `preventDefault`), so the
   dialog around does not close with it; it stays closed until the pointer and the focus have both
   left once. With the balloon closed, Esc is not intercepted. There is no hover delay token, and
   the board asks for none to open. *(Superseded by the amendment of 22/10/2026, DSA-48: the token `motion/hover-delay` exists and the pointer waits it.)* The distance between the element and the balloon is
   `space/inline`, so the pointer leaves the element before it reaches the balloon: the exit
   transition is the window. Coming back into the element or the balloon during the exit cancels
   the closing (WCAG 1.4.13, the balloon stays open while the pointer is over it).
5. **Placement and layer.** The balloon is a `popover="manual"` in the top layer: it needs no
   `z-index`, which resolves the limit L-c of P62.6, and no ancestor with `overflow` clips it.
   JavaScript measures the element and the balloon and places it: top by default, the opposite side
   when the preferred one does not fit, the side with the most room when neither does, centered on
   the element on the cross axis and never outside the window. It places again on scroll and on
   resize while open, and while the element is outside the window the balloon is not drawn: it
   returns with the element, instead of staying stuck to the edge of the window. CSS anchor positioning is not used: its support is uneven and it does not
   cross shadow roots. No library is added. The distance is `space/inline`, which is wider than the
   outer reach of a focus drawing (`border/width` plus `focus/ring-width`), so the balloon never
   covers the focus of the element.
6. **Motion.** It enters on `motion/enter-duration` with `motion/enter-easing` and leaves on
   `motion/exit-duration` with `motion/exit-easing` (the board names the durations; `design.md` makes
   the pair one role). Only opacity moves. The balloon leaves the top layer when the exit ends. With
   reduced motion, the duration is that of `motion/reduced-duration`, the semantic alias of
   `core/duration/100`, as in `nph-togglebutton`; the curve stays and the balloon still appears and
   still leaves.
7. **Semantics.** *(Superseded by the amendment of 22/10/2026, DSA-48: with `relation="name"` the `id` goes to the `aria-labelledby` of the element instead, and the reference follows a change of the tooltip `id`.)* The host is a `role="tooltip"` from mount, open or closed (WAI-ARIA 1.2; APG
   Tooltip pattern), with an `id` (generated when the consumer gives none). The tooltip adds that
   `id` to the `aria-describedby` of the element, keeping what is there, and removes only its own on
   disconnect or when `for` changes. The balloon never takes focus and has no focusable child. The
   `role="status"` live region of P65 is gone: the description is read when the element receives
   focus. **Finding recorded:** Chromium computes the description of the element from the text
   inside the shadow root of the referenced host only while the balloon is shown (`display: none`
   contributes no text), so the host also carries `aria-label` with the same text, which the browser
   reads in both states. The proof is the description the browser itself computes, read through the
   accessibility tree, in the tests.
8. **`nph-label`.** The label keeps its API (`text`, `required`, `for`, `info`, `infoLabel`) and its
   button, 24 by 24, focus drawing and tokens. It gives the button an `id`, drops `aria-expanded`,
   `aria-controls`, the open state and every listener, and renders
   `<nph-tooltip for="<button id>" text="<info>">`. The balloon opens on hover and on focus of the
   icon, above the label by default. A click on the icon does nothing. Its CSS loses the position
   of the balloon and the `position: relative` of the root.
9. **Anatomy and the rule of the text** stay as in P65: `color/tooltip`, `text/body-sm` in
   `color/tooltip-foreground`, `radius/inner`, `space/inline-tight` vertically and `space/inline`
   horizontally, `elevation/dropdown`, up to `layout/max-tooltip-width` and
   `layout/max-tooltip-height`, no border and no arrow, text that fits whole in up to two lines. The
   Figma component binds `border/width` but draws no stroke; no border is drawn.
10. **Invalid input** follows P21 and P76: `for` empty or matching no element in the same root (after
    one more frame, so an element rendered right after the tooltip is found) and a `side` that is not
    one of the four draw nothing and emit `console.error` only in development, one per cause.

**Breaking changes, and the release candidate.** `@iatec/nephos` is published as `5.0.0-rc.N`, and
`docs/consuming.md` says that the API can still change between release candidates (P75). So the
change is made without a compatibility layer and without touching `package.json`; the counter is the
pipeline's. What a consumer of `rc.1` must know:

- `nph-label` keeps its markup and API; its balloon now opens on hover and on keyboard focus, above
  the label, a click does not toggle it, and touch never opens it.
- A bare `<nph-tooltip open text="...">` draws nothing: it needs `for`.
- The host of `nph-tooltip` is a `role="tooltip"` and takes no room in the flow (it was a
  `role="status"` inline block). No CSS that positioned it holds.
- `open` is still a reflected boolean, but the tooltip now sets it.

**Reason.** A tooltip that every consumer opens by hand would be reimplemented in each component that
needs one; a single behavior, with one way to attach it, is what a design system is for.

**Known limits.**

- **An element whose focus lives in a shadow root** (a custom element with `delegatesFocus`) opens
  the balloon on hover and on focus, but `aria-describedby` on the host does not reach the
  focusable element inside. The component that owns the shadow root renders its own tooltip next to
  the inner element. For the icon-only `nph-button`, whose name stays on its own button, this
  matters little.
- **A disabled element** may not receive pointer events, so the balloon may not open over it.
  *(Superseded by the amendment of 22/10/2026, DSA-48: a disabled element gets no balloon, by rule.)*
- **Duplicate reading.** An icon-only button whose accessible name equals the balloon text may be
  read twice by a screen reader. *(Superseded by the amendment of 22/10/2026, DSA-48: `relation="name"` makes the balloon the name, read once.)*
- **No touch.** The information of the balloon is never available on touch, by design.
- **Esc in capture.** While a balloon is open, the focused element does not see the Esc key.
- **Left and right are physical** (`left` is always the left of the screen); there is no right-to-left
  mirroring.

**Source.** Board `nph-tooltip` (`1241:3`, frame `1237:5`, component `1237:3`) of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 20/10/2026, with the textual audit approved; the
redefinition of 19/10/2026 and D1 of 20/10/2026 are in `docs/operacao/tarefas/DSA-42.md`. The names
`for` and `side`, the role, the layer, the placement rules, the holds and the touch rule are a
technical proposal of this implementation, reviewed with the plan on 21/10/2026.

**Out of scope.** A hover delay or a configurable one. *(Superseded by the amendment of 22/10/2026, DSA-48: the hover delay is in, from the token; a configurable one stays out.)* A tooltip with an action, a link or focus
(`nph-popover`). Collisions with the layers of other popovers. A right-to-left mirror. Wrappers or
an attribute on the element. The Usage section of the page (P70, DSA-35), the page lists read from
the Metadata (P71, DSA-34) and the accessibility gate (P72, DSA-32).

**Pending for Indiane (DSA-42, D2 to D7), none of them blocks.** The distance of the balloon of the
icon-only button (`space/inline` here, `space/inline-tight` in the evidence of DSA-43); the
alignment on the cross axis (centered here); what the open balloon does on scroll and on resize
(it follows here, and is not drawn while the element is out of the window); the motion shape (opacity only here); what a click on the information icon does
(nothing here); the limits of a disabled element and of the duplicate reading.

**Status.** Anatomy and behavior accepted by Indiane on 20/10/2026. API and semantics are reviewed
in the pull request that brings them; the merge is the approval.

### Amendment of 22/10/2026 — DSA-48: hover delay, keyboard, focusable elements and the accessible name

**Technical conflict.** On 22/10/2026 Indiane approved six rules for the balloon, after a benchmark
of tooltip patterns, and the Figma documentation (frame `1237:5`, component `1237:3`) shows them
(`docs/operacao/evidencias/DSA-48/figma-docs-accepted-2026-10-22.md`): keyboard focus opens at once;
the pointer opens after 300 ms; click, Enter and Space run the action and neither open nor close the
balloon; the balloon goes only on an element that receives focus; on an icon-only button the balloon
text is the accessible name of the action, announced once; on touch the icon-only button has no
visible name, an accepted exception. Items 1, 3, 4 and 7 above, and two known limits, cannot hold
them. The 300 ms became the token `motion/hover-delay` (DSA-48, D1). The amendment also fixes the
three findings of the last Copilot review of PR #94 that were missed before its merge.

**Decision.**

1. **API: five properties.** `relation` joins `text`, `for`, `side` and `open`: `description`, the
   default, or `name`. It is not reflected. The default keeps the behavior of every current
   consumer. Any other value draws nothing, writes no reference and emits `console.error` in
   development, like an invalid `side`; `name` with empty text emits one too.
2. **The wait.** A mouse or a pen opens the balloon after resting `motion/hover-delay` on the
   element. The component reads the token from the computed style of its host, in JavaScript, when
   the pointer enters: the value is the token, never a number in the code. Without the token
   (`tokens.css` not loaded) it opens with no wait and emits `console.error` once in development.
   Leaving before the wait ends opens nothing. Keyboard focus and `open` set by the consumer do not
   wait. While the balloon is still on screen (open, or leaving), coming back into the element keeps
   it, with no new wait. With reduced motion the wait stays: it is not movement.
3. **Click, Enter, Space, Esc and Tab.** A key press restores the focus hold of an element that
   matches `:focus-visible` (P77 item 3), except Enter and Space, which run the action, Esc, which
   dismisses, and Tab, which moves the focus anyway. So Enter and Space after a focus by click do not
   open the balloon, and they never close it. A pointer press on the element during the wait, touch
   included, cancels it, and a new wait starts only when the pointer leaves and enters again; an open
   balloon does not close on click. The focus that a pointer press on the element or its label gives
   (a text field matches `:focus-visible` on a mouse click) does not open the balloon either; the next
   key press makes the keyboard count again. If the balloon opens by focus or by `open` while a wait
   is pending, the wait ends and the pointer hold is taken at once, so a blur does not let the timer
   open it again. Esc during the wait cancels it too, without being intercepted. Indiane
   accepted this on 23/11/2026 (DSA-48, D2, as recommended): nothing changes.
4. **Only an element that receives focus.** The balloon opens, by hover, focus or `open`, only when
   the element is not disabled (`:disabled`, or a `disabled` attribute on a custom element) and is
   in the Tab order (`tabIndex >= 0`, or a `contenteditable` element that is the editing root and has
   no `tabindex`, which the browser tabs to while its `tabIndex` reads `-1`) or is a host that
   delegates its focus. Amended on 17/11/2026 (DSA-82, P127 item 1): an element with an explicit integer
   `tabindex`, `-1` included, is eligible too, because the arrows and the script focus it; an element with no
   `tabindex` that is not a control is still not. An element that does not
   receive focus emits `console.error` once in development; a disabled one does not, because it is a
   passing state. An element disabled while its balloon is open loses it at once. The root observer
   watches `disabled`, `tabindex` and `contenteditable`, and checks the element again only when the
   change can touch it: its own attributes, `disabled` on an ancestor `<fieldset>` (the `:disabled`
   check keeps the exception of the first `<legend>`), `contenteditable` on an ancestor, and a move of
   the element or of an ancestor in the tree. The
   reference stays on a disabled element: an icon-only button still needs its name.
5. **The accessible name.** With `relation="name"` the tooltip adds its `id` to the
   `aria-labelledby` of the element, and not to its `aria-describedby`, keeping what is there. The
   host already mirrors the text in `aria-label` (item 7), which the name computation reads through
   `aria-labelledby` with the balloon closed or open; the tests read the name and the description the
   browser itself computes. A reference the consumer wrote is never removed. The `info` icon of
   `nph-label` keeps the description: its balloon is an explanation, and its name is `infoLabel`.
6. **The three findings of PR #94.** (a) The tooltip keeps the `id`, the attribute and the element it
   wrote, and moves the reference when its own `id` changes (the root observer already sees that
   attribute); a removed `id` is generated again. (b) The scroll targets are collected through the
   flat tree: a slotted node goes through its `assignedSlot`, so a scroller inside the shadow root
   around a slot is followed; Chromium does not deliver that scroll to `window`. (c) Esc no longer
   restores the focus hold, so Esc after a touch on an input does not open the balloon, and the key
   reaches the page.

**Breaking changes, and the release candidate.** Under P75, without a compatibility layer:

- The pointer opens the balloon after 300 ms, not at once.
- An element that does not receive focus (a `<span>`, an `<svg>` without `tabindex`) or a disabled
  one gets no balloon; it used to.
- Enter and Space after a focus by click no longer open the balloon.
- `relation` is new and additive; with the default nothing else changes. `nph-label` keeps its API
  and semantics. The icon-only `nph-button` (DSA-43) renders its own tooltip with `relation="name"`
  next to its inner `<button>`.

**Known limits, updated.** The disabled element and the duplicate reading leave the list: they are
rules now. A host with a closed shadow root is not seen as focusable from outside and gets no
balloon; the component that owns it renders the tooltip inside, as item 2 already asks. The other
limits stay.

**Pending for Indiane.** DSA-42 D2 to D6 are unchanged; this amendment answers none of them. Rules 4
and 5 remove the two cases behind DSA-42 D7, and Indiane confirms whether D7 closes. DSA-48 D2, whether
a click during the wait cancels it, was answered on 23/11/2026: it does.

**Source.** `docs/operacao/tarefas/DSA-48.md` and its `figma-docs-accepted` evidence; the last
Copilot review of PR #94 on `d82d2c3`, recorded in
`docs/operacao/evidencias/DSA-42/review-and-merge-2026-10-22.md`. The property name `relation`, the
reading of the token in JavaScript, the keys excluded from the focus hold and the click during the
wait are a technical proposal of this implementation, approved with the plan on 22/10/2026.

**Status.** Rules accepted by Indiane on 22/10/2026. The API and semantics of the amendment are
reviewed in the pull request that brings them; the merge is the approval.

---

## P78 — `nph-avatar-stack`: API and semantics

**Decision.** `nph-avatar-stack` is a Web Component with **open Shadow DOM** (P01), CSS in its
own file imported `?inline`, as in `nph-icon`. Its shadow root holds one hidden wrapper with the
default slot and the count, and the host is the row. It has no `::part`, no event, no color
property and no form association. Anatomy only through semantic tokens. Invalid input renders
nothing and emits `console.error` only in development, one per cause — the rule of P21, adopted
here by its own decision, as in P66, P68, P73, P74 and P76. The names follow P64.

1. **Properties.** The Figma properties are `size`, `mostrar 3º`, `mostrar 4º`, `mostrar 5º`,
   `mostrar contagem` and `contagem`. The mapping below is a technical proposal of this
   implementation.

   | Figma | API |
   |---|---|
   | `size` | `size`, `sm` (default), `md` or `lg`, reflected to the attribute |
   | `mostrar 3º`, `mostrar 4º`, `mostrar 5º` | not properties: the number of `nph-avatar` children |
   | `mostrar contagem` and `contagem` | `count`, Number, `0` by default |
   | the name of the group | `label`, String |
   | the type of each avatar (photo or no photo) | not a property of the group: the `src` of each avatar (P74) |

   `count` is a number and not the text of the Figma `contagem`: the evidence says the text is
   always "+N", so the group writes the `+` and the digits, with no thousands separator. Above
   zero the count is drawn; zero, or a removed attribute (which Lit reads as `null`), draws
   none. A count that is not a whole number from zero up is invalid input.

2. **The default slot and a single size.** The group takes `nph-avatar` children, each with its
   own `src`. The group is the source of truth of the size, as `nph-toggle-group` is of `pressed`
   (P76): in `updated` and on `slotchange` it writes its `size` on every child avatar, so a
   `size` written on a child does not survive. Changing only the `size` attribute of a child
   raises no `slotchange`, so the group also observes `size` and `label` on its direct avatars (a
   `MutationObserver` on the host, connected and disconnected with the element) and writes the
   size again; its own write comes back once through the observer and writing it again changes
   nothing. An invalid group writes nothing on its avatars.

3. **Overlap and paint order.** A negative `gap` does not exist in CSS, so every avatar but the
   first, and the count, takes `margin-inline-start: var(--nph-avatar-overlap)` (-8 px), through
   `::slotted(nph-avatar:not(:first-child))`. There is no `z-index`: every `nph-avatar` is
   positioned (it anchors its border overlay, P74), so the next one paints over the previous
   one, and the count is positioned too, so it paints over the last avatar (D2). The separation
   is the border of each avatar (D3): the group draws no ring, background or border.

4. **The count.** A box after the slot: `block-size` and `min-inline-size` `avatar/size-*`,
   `border-radius` `avatar/radius-*`, `padding-inline` `space/inline-tight`, a real border
   `border/width` in `color/border` inside the box (`box-sizing: border-box`; it has no photo to
   draw over, so it needs no overlay as the avatar does), background `color/muted`, text
   `color/muted-foreground`, `text/label-sm` in `sm` and `md` and `text/label-md` in `lg` (D1),
   through the five properties of each role (P62.2). It grows with the number.

5. **Semantics.** The host is a `role="img"`, set in `willUpdate` as `nph-avatar` does, and its
   name is `label`, which becomes its `aria-label`; a name the consumer puts on the host with
   `aria-label` or `aria-labelledby` also counts, as in P76. The group is read as one image with
   the names and the total ("Ana, Bruno, Carla and 3 more"), written by the consumer in its
   language: the component composes no sentence. The slot and the count sit in one wrapper with
   `aria-hidden="true"` and `display: contents`, so the avatars and the count stay out of the
   accessibility tree and the avatars stay flex items of the host. **Finding recorded:** the role
   alone does not hide them. In Chromium an `nph-avatar` with a `label` of its own, slotted in a
   `role="img"` host, is still exposed as an image with its name; with the wrapper it is not. The
   proof is the node the browser itself computes, read through the accessibility tree, in the
   tests. The group is never focusable and has no `tabindex`. With invalid input the host takes
   `aria-hidden="true"` and no role.

6. **Box.** `display: inline-flex`, `align-items: center` and `vertical-align: middle`, with no
   background, border, outline, opacity or transition. The space to a text next to it,
   `space/inline`, is given by the consumer.

7. **Invalid input and composition.** Three causes render nothing, take no space, leave
   `data-nph-rendered` out and emit one `console.error` each, only in development: a `size` that is
   not `sm`, `md` or `lg`; a `count` that is not a whole number from zero up; and no name (no
   `label`, no `aria-label` and no `aria-labelledby`). Problems in the composition render the group
   anyway and emit one `console.warn` each, only in development, not repeated while they last:
   fewer than two avatars, more than five (all of them are drawn: the group does not hide an
   avatar or add it to the count), a child that is not an `nph-avatar`, and an avatar with a
   `label` of its own.

**Known limit.** The group does not check that `label` and `count` agree: whoever uses it writes
both.

**Points for review.**

- **`count` as a number**, and not the text of the Figma `contagem`.
- **More than five avatars draws all of them**, with a warning, and does not move the extra ones
  into the count, which would couple two inputs and leave `label` behind.
- **No name renders nothing**, as in P76, and not a decorative group as in P74: the count is
  information only the name carries, and the text next to a group, such as a team name, does not
  say who or how many.
- **The `aria-hidden` wrapper** in place of the role alone, with the finding above.
- **Writing `size` on the children**, which a consumer cannot override inside the group.

**Source.** Frame `nph-avatar-stack` (`1579:46`, set `1579:45`) of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 08/10/2026, with the Figma UX QA and the textual audit
approved; D1 to D3 answered on 19/10/2026. The names `count` and `label`, the slot of `nph-avatar`
children, the size written on them, the semantics of the host and its wrapper, and the invalid
input and composition rules are a technical proposal of this implementation, approved with the
plan by Elvys on 22/10/2026.

**Out of scope.** A list of people that the group opens, and the control around it. A data
property with the people, an automatic count, a maximum in code, a property per avatar, a ring
and a color property. Widening the `use` text in `design.md` for the tokens of the count: it is
the pending decision D4 of DSA-25, with Indiane, as D5 of DSA-24 is for the avatar, and the
component consumes them either way. The Usage section of the page (P70, DSA-35), the page lists
read from the Metadata (P71, DSA-34) and the accessibility gate (P72, DSA-32).

**Status.** Anatomy and behavior accepted by Indiane on 08/10/2026; D1 to D3 answered on
19/10/2026. API and semantics are reviewed in the pull request that brings them; the merge is the
approval.

---

## P79 — `nph-switch`: API and semantics

**Decision.** `nph-switch` is a Web Component with **open Shadow DOM** (P01), CSS in its own
file imported `?inline`, as in `nph-icon`. It has no slot, no `::part`, no color property, no
size property and no form association. Anatomy only through semantic tokens. Invalid input
renders nothing and emits `console.error` only in development — the rule of P21, adopted here
by its own decision, as in P66, P68, P73 and P76. The names follow P64.

1. **Properties.** The Figma set has the variant `marcado`, the variant `state` and the
   boolean `mostrar rótulo`. The mapping below is a technical proposal of this implementation.

   | Figma | API |
   |---|---|
   | `marcado` | `checked`, Boolean, reflected to the attribute |
   | `state` `erro` and `erro-foco` | `invalid`, Boolean, reflected to the attribute |
   | `state` `disabled` | `disabled`, Boolean, reflected to the attribute |
   | the label text | `text`, String |
   | `mostrar rótulo` off | the absence of `text`; then `label`, String, is the accessible name |

   `state` `default`, `hover` and `foco` are interaction, not properties. `label` becomes the
   `aria-label` of the native button, as in P68 and P73: an `aria-label` on the host would not
   name the button inside the shadow root. With `text`, `label` is not used. `checked`
   reflects because the piece is not associated with a form, so the attribute is not the
   default of a reset (contract of the field, P83, item 5.4).

2. **Semantics: `role="switch"`.** The piece is one native `<button type="button">` inside the
   shadow root, with `delegatesFocus`, `role="switch"` and `aria-checked` following `checked`.
   The button holds the track and, after it, the label, so the name comes from the content and
   the whole piece is the touch target the evidence asks for; the track is `aria-hidden`. Space
   and Enter toggle, as on a native button. This is the opposite of P73, on purpose: the
   evidence sets the piece apart from `nph-togglebutton` (a button that keeps a state, with
   `aria-pressed`) and from `nph-checkbox` (a choice that goes with a submission). The piece
   is not form-associated.

3. **Native events.** When the person toggles the piece by click, Enter or Space, the host
   fires `input` (`bubbles`, `composed`) and then `change` (`bubbles`, not `composed`), as a
   native control does; the new value is read from `event.target.checked`. A change of
   `checked` made from code never fires them. There is no `nph-*` event and nothing in
   `HTMLElementEventMap`: one key in that map takes one type, and `nph-change` is already typed
   with `{ pressed }` by `nph-togglebutton`. This follows the contract of the field (P83, item
   5.1) and the exception to the reasoning of item 3 of P73 recorded in P80, item 4: these pieces
   are form controls, and the frameworks bind `input` and `change`. The switch has no inner
   `<input>`, so the host fires both. A `click()` called on the host toggles the piece and fires
   both events, as the click of a person does; a disabled piece neither toggles nor fires, also
   for `click()`.

4. **`aria-invalid`.** Unlike P73, the piece sets `aria-invalid="true"` on the native button
   while `invalid` holds and `disabled` does not: `role="switch"` supports it, because it
   inherits from `checkbox`. The error sentence stays outside the piece.

5. **`disabled` wins over `invalid`.** The evidence says `disabled` does not exist with an
   error. In runtime, `disabled` suppresses the error outline and `aria-invalid`: it is listed in
   the sheet as an invalid combination, and is not a `console.error` case. A disabled
   `<fieldset>` around the piece disables it as the property does, except inside the first
   `<legend>` of that fieldset, as the browser does (P83, item 4): the piece reads the fieldset
   itself, since it is not form-associated, and watches its `disabled` attribute. The property
   `disabled` does not change; an internal marker on the host carries the state to the CSS.

6. **Inside `nph-field`.** The class declares `static nphFieldRole = 'option'`: in the field,
   the piece is one option of a `role="group"`, and the field writes `invalid` and `disabled` on
   it (P83, items 5.3 and 6). The piece brings its own text and does not need the field to have
   a name; without a name it does not render (P83, item 5.6).

7. **Focus on the track.** On `:focus-visible`, the track outline turns `focus/border`, at
   `border/width`, and a halo of `focus/ring-width` in `focus/halo` shows outside the track, both
   `radius/full` (D2); with an error, `status/error` and `focus/halo-error`. The label gets no
   ring. The outline of the track at rest is a stroke inside it, made with `box-shadow: inset`,
   so it does not move the knob, which keeps `space/inline-tight` from the outer edge (D4).

8. **Motion.** The knob slides by `transform`, never by layout position, and the track fill and
   outline change on `motion/state-duration` and `motion/state-easing`, both ways (D3). Two knobs
   share the place: the off one, in `color/background`, and the on one, in
   `color/primary-foreground`, which fades in over it while both slide; the off knob stays
   opaque, so the knob never dims in the middle of the slide. Under `prefers-reduced-motion` the
   knobs do not slide: the off knob stays on the left and fades out, the on knob stays on the
   right and fades in, and the colors change on `motion/reduced-duration`. The evidence names
   `core/duration/100`; the piece uses its semantic alias, with the same value, 100 ms, as P73
   does, with the same touch on A58 (the duration of the `hover` role with the curve of the
   `state` role, both `cubic-bezier(0.4, 0, 0.2, 1)`). The open question is still D7 of the
   task DSA-22; this piece follows its answer.

9. **Invalid input.** With no `text` and no `label` (an empty or whitespace string counts as
   none), the piece draws nothing and emits one `console.error`, only in development. The check
   runs again only when `text` or `label` changes, so toggling does not repeat the error.

**Points for review.**

- **`use` of tokens in `design.md` narrower than the accepted frame.** `color/input` says
  "Field border" and is the fill of the off track here; `icon/size-lg` says "DO NOT USE … in a
  list" and is the height of the track, which `switch/track-width` asks for. `design.md` does
  not change in this pull request; widening the `use` is a decision of Indiane, through Claude in
  Figma, as P73 recorded.
- **D3 against `movimento_regras.anime_apenas`.** The track fill and outline animate, besides
  transform and opacity. The accepted evidence prevails, as in P73.
- **Contrast, measured.** The component test measures the seven brands in light and dark. The
  track edge on the page background: `color/input` 3.23:1 in light and 6.58:1 in dark;
  `color/primary-border` at least 4.96:1 in light and 4.91:1 in dark. The knob on its track:
  `color/background` on `color/input` 3.23:1 in light and 6.58:1 in dark; `color/primary-foreground`
  on `color/primary` at least 4.96:1. The error outline, `status/error` on `color/background`,
  6.88:1 in light and 5.01:1 in dark. **Known limit, already recorded in `design.md`:**
  `focus/border` against `focus/halo` is 2.92:1 in `Sistemas`, in light mode; the test pins that list. **Update (DSA-92):** `brand-focus` in `Sistemas` moved to tone 600 and the border now measures 4.26:1 against the halo; the test pins an empty list. The measure above stays as history.

**Known limits.** A forced-colors mode is not handled: there the `box-shadow` and the
backgrounds give way to system colors and the knob may not show; handling it takes system color
keywords, which no piece uses yet, and is left to a task for every piece. A right-to-left page
does not mirror the knob: `left` is physical, and the evidence says left is off and right is on.
The error sentence outside the piece cannot be tied to it by `aria-describedby` across the
shadow root; inside `nph-field`, the field describes the group. A `<legend>` inserted or removed
before the one that holds the piece does not recompute its state until the next update, as in
`nph-field` (P83).

**Source.** Frame `nph-switch` (`1549:2`, set `1548:56`) of the Figma file `DS-IA-NEPHOS 5.0`,
accepted by Indiane on 08/10/2026, with the Figma UX QA and the textual audit approved; D1 to D4,
read from the set and answered by Indiane on 19/10/2026, in `docs/operacao/tarefas/DSA-27.md`. The
names `checked`, `invalid`, `disabled`, `text` and `label`, `role="switch"` on one button, the two
knobs and `aria-invalid` are a technical proposal of this implementation, reviewed with the plan
on 22/10/2026.

**Out of scope.** Form association and submission (`nph-checkbox`). A group component. A size.
What `nph-dropdown-menu` (DSA-45) will need: the piece without a label in a row 20 px high, the
row forcing the hover of the track, and the piece inside a `menuitem`. The Usage section of the
page (P70, DSA-35), the page lists read from the Metadata (P71, DSA-34) and the accessibility gate
(P72, DSA-32).

**Pending for Indiane (DSA-27, D5 and D6), none of them blocks.** How a one-line label aligns
with the track (tops aligned here); whether the fill follows the hover while there is an error
(it does here, and the outline stays `status/error`).

**Status.** Anatomy and behavior accepted by Indiane on 08/10/2026; D1 to D4 answered on
19/10/2026. API and semantics are reviewed in the pull request that brings them; the merge is the
approval.

---

## P80 — `nph-input`: API and semantics, the reference of the form controls

**Decision.** `nph-input` is a Web Component with **open Shadow DOM** (P01) and
`delegatesFocus`, CSS in its own file imported `?inline`, as in `nph-icon`. It has no slot, no
`::part` and no color property. Anatomy only through semantic tokens. It is the **first piece of
the repository associated with a form**, and this decision also fixes the pattern that
`nph-checkbox` (DSA-17), `nph-radio` (DSA-18) and `nph-input-otp` (DSA-41) copy, each recording
only what changes; there is no shared helper yet. What the field writes on the control (`label`,
`description`, `invalid`, `required`, `disabled`) is the field contract, recorded in P83
(DSA-28); this decision says how the input takes it. Invalid input renders nothing and emits
`console.error` only in development, one per cause — the rule of P21, adopted here by its own
decision, as in P66, P68, P73, P74 and P76. The names follow P64.

1. **Properties.** The Figma set has `size`, `state` and six properties for the icons, the value
   and the placeholder. The mapping below is a technical proposal of this implementation.

   | Figma | API |
   |---|---|
   | `size` | `size`, `default` or `large`, reflected: the internal CSS selects the height by it. *(Amended on 28/10/2026, DSA-59: `compact` too.)* |
   | `state` `erro` | `invalid`, Boolean, reflected: error border and `aria-invalid` on the inner field |
   | `state` `disabled` | `disabled`, Boolean, reflected: native `disabled` on the inner field and the clear button |
   | `state` `hover`, `foco`, `foco-limpar`, `erro-foco` | not properties: interaction, drawn by the CSS |
   | `ícone início` + `⮑ ícone início` | `icon-start`: `none` (default) or a core name of `nph-icon`. The Figma default, on with `magnifying-glass`, would put a magnifier in every field |
   | `ícone fim` + `⮑ ícone fim` | `icon-end`: `none` (default) or a core name; it turns on the clear button, and the name only swaps the art (D2) |
   | `texto do valor` | `value`, the current value |
   | `texto do placeholder` | `placeholder` |
   | the types of D1 | `type`: `text` (default), `email`, `tel`, `url` or `search` |
   | the accessible name of the clear button | `clear-label`, required with `icon-end` |
   | the form | `name` (reflected), `required` (reflected), `autocomplete` (WCAG 1.3.5) |
   | the field contract (P83) | `label` and `description`, text never visible |

2. **Form association.** `static formAssociated = true` and `attachInternals()`. It is what
   makes the host **labelable**: `<label for>` pointing to the host — what `nph-label for`
   renders (P62.1) — moves the focus to the inner native `<input>` through `delegatesFocus`,
   and `host.labels` lists it.
   - **Value.** `setFormValue(value)` on every change. A disabled host, by its attribute or by a
     disabled `<fieldset>`, is left out of the form data by the browser.
   - **`name` reflects.** The form reads the **attribute** of the host: without it, `el.name =
     'x'` set by code leaves the entry out of the submission (proved in Chromium).
   - **`value`: the attribute is the default, the property is the current value**, as in the
     native `<input>`. The property is declared with `attribute: false`; the host observes the
     `value` attribute by hand and applies it only while the field is not dirty. Typing and
     setting the property make it dirty; `form.reset()` (`formResetCallback`) clears the flag
     and goes back to the attribute. `formStateRestoreCallback` puts the value back on history
     navigation.
   - **Validity.** The host mirrors the flags **and** the message of the inner field:
     `setValidity(input.validity, input.validationMessage, input)`. It covers `required` empty
     and the format of `email` and `url`. The message is the browser's, in the person's
     language: no `nph-*` knows a language. `invalid` is **not** a constraint and adds no
     `customError`: the sentence belongs to `nph-field`, and `setValidity` would need one. A
     form whose messages are written by `nph-field` uses `novalidate` when the browser balloon
     is not wanted.
   - **Native surface**, as getters and methods, not reactive properties: `form`, `labels`,
     `validity`, `validationMessage`, `willValidate`, `checkValidity()` and `reportValidity()`.
   - **Value and validity before the events.** The host takes the value of the inner field in a
     `input` listener of its own, in capture, and writes the form value and the validity before
     any listener of the consumer runs; setting `value`, a reset and clearing do the same. The
     value is the one the native field keeps after its sanitizing (a line break, the spaces of
     an `email`). While the inner field does not validate (disabled), the host clears its
     validity, and mirrors it again when the field is enabled.
   - **Enter submits.** The inner field has no form owner, so the browser would not submit the
     form on Enter. The host does what HTML does: it clicks the default button of the form (the
     first submit button in tree order whose form is this one, `input type="image"` and buttons
     associated by the `form` attribute included, so the submitter, `formaction` and the
     validation apply), does nothing when that button is disabled, and calls `requestSubmit()`
     when there is none. With no form, Enter does nothing. It decides at the **end of the
     propagation**, as the default action of a native field: a consumer that cancels Enter, in
     capture or in bubbling, keeps the form. A microtask would decide between two listeners of
     the same event, too early.

3. **Accessible name and description.** The focused element is the inner field, and an `id`
   does not cross the shadow root. The inner field takes, in this order:
   1. the labels associated with the host (`internals.labels`), as **element references**
      (`ariaLabelledByElements`). A reference from inside a shadow root to an element of an
      outer scope is valid. The name follows the text of the label, because it is a reference
      and not a copy, and the `aria-hidden` asterisk of `nph-label` stays out of it. The host
      recomputes it after the first frame (the label may render after the input), on focus, when
      `label` changes and when a label of its root is added, removed or pointed elsewhere (a
      `MutationObserver` on the root, filtered to `for` and `id`). **Proved in Chromium**, by the accessibility tree read through the
      DevTools protocol in `nph-input.test.ts`: the inner field is a `textbox` named by the
      label, with or without the asterisk; a label that wraps the host names it too. `nph-input-otp`
      (DSA-41) can follow the same path;
   2. `label`, as the `aria-label` of the inner field. It is what `nph-field` writes (P83), since
      its label is not associated with `for`.

   With no name at all, the field **renders** and warns once in development: the label may
   arrive after the first render, and there is no event that says so. `description` goes into
   an internal element referenced by `aria-describedby`, hidden by clipping and not by
   `display: none`, which the browser does not read (P77).

4. **Events: the native ones, an exception to the reasoning of P73 item 3.** P73 gave
   `nph-togglebutton` an `nph-change` because its `click` did not say the new value and the
   prefix avoided the native `change`. These pieces are **form controls**: the consumer reads
   `event.target.value`, as frameworks do with a native field, and an `nph-*` event would need
   a typed key in `HTMLElementEventMap` that `nph-change` (P73) and `nph-value-change` (P76)
   already take with another `detail`. So the input fires `input` and `change` and no event of
   its own. The `input` of the inner field is `composed` and reaches the host on its own; the
   `change` is not, so the host fires it again (`bubbles`, not `composed`). Setting `value` from
   code fires neither. The same rule holds for the form controls of the field contract (P83).

5. **The clear button (D2).** A native `<button type="button">` after the field, named by
   `clear-label`, with the `nph-icon` of `icon-end`, decorative. It shows only with a value and
   when the field is enabled, and it stays in the Tab order: the frame draws `foco-limpar`
   (D2-item of the task, with Indiane). A click, Enter or Space empties the value, moves the
   focus back to the field — the button disappears, and the focus cannot fall on the page —
   and fires `input` and `change`, as typing does. `icon-end` without `clear-label` draws the
   field without the button and one error, as `info` without `info-label` in P62.6. In a
   `search` field, the cancel button of the browser is hidden, so the one of the piece is the
   only one.

6. **States (D4, D5).** The container border is `color/input`, `color/input-hover` on hover and
   `focus/border` with the halo `focus/halo` attached outside, at `focus/radius-control`, while
   the inner field has the focus. `foco-limpar` is the focus on the clear button, keyboard only:
   the container keeps its border, and the border (`focus/border-radius-control`) and the halo
   (`focus/radius-control-with-border`) sit around the 24 × 24 target. `erro` keeps
   `status/error` on hover and on focus, with the halo `focus/halo-error`; with `erro` and the
   focus on the clear button, the target takes the usual focus. `disabled` wins over
   everything: `color/input`, `color/muted` and `state/disabled-opacity` on the whole host,
   selected by `:host(:disabled)`, which also matches a disabled `<fieldset>`. The field shows
   its focus on a pointer click too: a text field always shows where the caret is. There is
   no motion: the evidence does not ask for it (D4-item of the task). *(Amended on 28/10/2026,
   DSA-59: in `compact`, the `foco-limpar` ring goes past the field. Amended on 30/11/2026,
   DSA-131: only the border color changes with a transition, and `readonly` exists; see the
   amendment of 30/11/2026 below.)*

7. **Box (D6).** The host is `inline-flex`, `layout/input-width` wide, with no minimum; the
   parent stretches it with its own `inline-size`, as `nph-field` will (P83).

8. **Invalid input.** A `type` outside the five (rendering a password as text would be a risk),
   a `size` outside the two *(three since the amendment of 28/10/2026, DSA-59)* and an icon value outside `none` and the core render nothing, take
   no space, leave `data-nph-rendered` out, contribute nothing to the form data and emit one
   `console.error` each, accumulating.

**Points for review.**

- **Form association**, the first of the repository, and the pattern the other controls copy.
- **The name by element reference**, and not a copy of the text: tools that compute the name
  from attributes (axe-core of P72, the role queries of Playwright) may not follow it; the proof
  is the accessibility tree of Chromium. Setting it writes an empty `aria-labelledby` on the
  inner field; check it when the gate of P72 lands.
- **Native events** instead of `nph-*`, and the departure from the reasoning of P73 item 3.
- **Enter submits** by clicking the default button, decided at the end of the propagation.
- **One `MutationObserver` per field on its root**, to follow labels that are recreated; it
  watches the tree and the `for` and `id` attributes, not the text.
- **`icon-start` and `icon-end` off by default**, unlike the Figma booleans.

**Known limits.** Autofill by browsers and password managers inside a shadow root varies.
Forced colors and right-to-left are not treated yet.

**Source.** Frame `nph-input` (`1195:532`, set `622:18359`) of the Figma file `DS-IA-NEPHOS
5.0`, accepted by Indiane on 01/10/2026, with the Figma UX QA and the textual audit approved on
02/10/2026; D1 to D7 answered on 16/10/2026. The API names, the form association, the name by
reference, the native events, the Enter rule and the invalid input rules are a technical
proposal of this implementation, approved in the plan by Elvys on 22/10/2026.

**Out of scope.** Password, number and mask (D1). `maxlength`, `minlength`,
`pattern` and `inputmode`. A `customError` from `invalid`. An event of its own. Motion beyond the
border color (amendment of 30/11/2026; a read-only state came in with it). A shared
helper for the form controls. The Usage section of the page (P70, DSA-35) and the page lists read
from the Metadata (P71, DSA-34), as on every Docs page.

**Status.** Anatomy and behavior accepted by Indiane on 01/10/2026; D1 to D7 answered on
16/10/2026. API and semantics are reviewed in the pull request that brings them; the merge is
the approval.

### Amendment of 28/10/2026 — DSA-59: the size `compact`

**Technical conflict.** Item 1 gives `size` two values, `default` and `large`, the sizes of the
set accepted on 01/10/2026. On 28/10/2026 Indiane accepted a third size in the same set,
`compact` (variants `2978:9` to `2978:47`): a 28 px field for the search of the compact
`nph-toolbar` and for the compact table, with two new tokens, `input/height-compact` and
`input/clear-padding-end`
(`docs/operacao/evidencias/DSA-59/documentacao-figma-aceita-2026-10-28.md`).

**Decision.**

1. **API.** `size` is `compact`, `default` or `large`, reflected as before; the default stays
   `default`. Any other value still draws nothing and emits one `console.error` in development
   (item 8). The value is compared as written, without trimming spaces, because the internal CSS
   selects the measures by the exact reflected attribute: `" compact "` or `"large "` is invalid
   input, as in `nph-button`, and no longer renders with the measures of `default`.
2. **Measures.** `compact` changes two things: the height, `input/height-compact`, and the end
   padding, `input/clear-padding-end`, while the clear button is shown (amended on 30/11/2026,
   DSA-59 D1: without the clear button the end padding is `space/control-padding`). The
   start padding, the gap, the radius, the border, the text role, the icons and the 24 × 24 clear
   target are the ones of the other sizes. The 5 px end padding keeps the target inside the 28 px
   height and draws the X 12 px from the end border, the distance of the start icon from the
   start border.
3. **States.** The seven states of item 6, with the same tokens as `default`.
4. **The focus ring of the clear button.** In `compact` the `foco-limpar` ring (the 26 px border
   and the 34 px halo around the 24 px target, the same ring as in the other sizes) does not fit
   inside the 28 px field: the halo goes 3 px past its top and its bottom and reaches its end
   edge. By decision of Indiane on 28/10/2026 (option 1 of the preview), it stays as it is and
   goes past the field only while the button has focus: it is neither clipped nor shrunk. The
   piece clips nothing on its host or its container, and a wrapper of the consumer, in the
   toolbar or the table, must not clip it either. WCAG 2.4.13 accepts a focus indicator drawn
   outside the component, and WCAG 2.4.11 does not fail a partly covered one at level AA.
5. **Accessibility.** The target is the field itself, 28 px high: `compact` is for mouse and
   keyboard, not for touch (`design.md`, A30), and `large` keeps the 44 px target. The clear
   button keeps its own 24 × 24 target (WCAG 2.5.8).

**Breaking changes.** One. A `size` with spaces around it, such as `"large "`, was accepted
before, after a trim, and drew the measures of `default`, because the CSS did not match it. Now it
is invalid input (item 1): the field draws nothing, leaves the form data and emits one
`console.error` in development. Migration: remove the spaces from the value. Otherwise `size` only
gains a value, `default` and `large` do not change, and the exported `NPH_INPUT_SIZES` and
`NphInputSize` gain `compact`.

**Source.** The evidence above, set `622:18359` and frame `1211:690` of the Figma file
`DS-IA-NEPHOS 5.0`. Selecting the measures by the reflected `size`, as for `large`, is the
technique of item 1, unchanged.

**Status.** Size accepted by Indiane on 28/10/2026. Reviewed in the pull request that brings it;
the merge is the approval.

### Amendment of 30/11/2026 — DSA-131: `readonly`, the border transition and the compact end padding

Indiane answered on 30/11/2026 (lot P3) three points of `nph-input`, applied by the task DSA-131.
The answers live in the sections "Decisions answered on 2026-11-30" of DSA-16 and DSA-59.

1. **`readonly` (DSA-16 D5).** The property `readOnly`, attribute `readonly`, reflected, is part
   of v1, drawn as the read-only `nph-textarea` (P93, `state=leitura`): the resting split border,
   no change on hover, and the focus border and halo while the field has focus. The field stays
   focusable (WCAG 2.4.7), the native `readonly` is set on the inner field, so the value is
   submitted with the form, and the clear button is not shown. `readonly` draws no error look and
   no `aria-invalid`. The precedence is `disabled` over `readonly` over `invalid`.
2. **Motion (DSA-16 D4).** Only the border color changes with a transition, on hover and on focus,
   in `motion/hover-duration` and `motion/hover-easing` (100 ms). The focus halo appears at once.
   A color change is not motion (WCAG 2.3.3), so the reduced motion block does not touch it. The
   `nph-textarea` and the `nph-input-otp` do not change.
3. **Compact end padding (DSA-59 D1).** The end padding of `compact` is
   `input/clear-padding-end` (5) only while the clear button is shown, and `space/control-padding`
   (12), the same as the start, otherwise: no `icon-end`, an empty field, an inactive field and
   `readonly`. No token is created. This replaces item 2 of the amendment above, "in every
   state, with or without the clear button".

---

## P81 — `nph-checkbox`: API, semantics and form participation

**Decision.** `nph-checkbox` is a Web Component with **open Shadow DOM** (P01), CSS in its own
file imported `?inline`, as in `nph-icon`. It has no slot, no `::part`, no color property and no
size property. Anatomy only through semantic tokens. Invalid input renders nothing and emits
`console.error` only in development — the rule of P21, adopted here by its own decision, as in
P68 and P73. The names follow P64. It is a form control: it follows the form pattern of P80
(`nph-input`, the reference implementation) and the contract between `nph-field` and its
controls of P83, and records here only what differs.

1. **Properties.** The Figma property names are in Portuguese and the code API is in English
   (P64). The mapping below is a technical proposal of this implementation.

   | Figma | API |
   |---|---|
   | `marcado` = `true` | `checked`, Boolean, not reflected |
   | `marcado` = `indeterminado` | `indeterminate`, Boolean, not reflected |
   | `state` = `erro` | `invalid`, Boolean, reflected |
   | `state` = `disabled` | `disabled`, Boolean, the host attribute |
   | the text | `text`, String |
   | `mostrar rótulo` off: the accessible name | `label`, String |
   | — | `name` and `value`, String, the host attributes; `form`, read only |

   `state` values `hover`, `foco` and `erro-foco` are the interaction, not properties.
   `mostrar rótulo` is the presence of `text`, as `texto` is in P73. `indeterminate` shows the
   `minus` mark whatever `checked` is, as on the native checkbox, and a click of the person
   clears it and toggles `checked`: the evidence says it "is not an answer from the person".

2. **Semantics: a native checkbox inside.** The piece is an `<input type="checkbox">` inside a
   `<label>` with the drawn box and the text, in the shadow root, with `delegatesFocus`, as the
   native button of P73. The browser gives the role, the `mixed` state, Space, `:focus-visible`
   and the click on the text. The input lies, invisible, over the 24 × 24 touch area. The name
   is the text; without text, `label` becomes the `aria-label` of the input. Unlike P73,
   `aria-invalid` is valid on a checkbox, so `invalid` sets it on the input. **Known limit:** a
   `<label for>` outside, pointing to the host, toggles it but does not name the inner input,
   because an id does not cross the shadow root. The bridge of P80 item 3 (the labels of the
   host as element references) is not adopted: the piece brings its own text.

3. **Default and current state.** The `checked` attribute is the default state, the one a form
   reset goes back to; the property is the current state. Once the person toggles the piece, or
   code sets `checked`, the piece is dirty and a later change of the attribute no longer moves
   the current state, as the dirty checkedness of the native checkbox (P80). The state, the inner
   input and the form data move at once, before any listener runs and before the render.

4. **Form participation.** `formAssociated` and `ElementInternals`, as P80. A checked piece
   submits `name=value`; unchecked, nothing; `indeterminate` does not change what is submitted.
   `name` and `value` are the host attributes, read and written by their accessors: the form
   reads the attribute, and `value` is `on` when it is absent, as on the native checkbox.
   `form.reset()` goes back to the `checked` attribute, clears `indeterminate` and fires nothing.
   A disabled `<fieldset>` disables the piece as its own `disabled` does. State restoration
   brings back the checked state. There is **no `required` and no constraint validation**: the
   evidence has no `obrigatório`, and `invalid` never blocks the submission — the error sentence
   belongs to the page or to `nph-field`. So the native surface is only the `form` getter: with
   no constraint, the validity getters of P80 would always say valid.

5. **`disabled` is the host attribute, set at once.** The `disabled` property reads and writes
   the attribute, as the native one, instead of reflecting it during the render. The host then
   matches `:disabled` at once, and `formDisabledCallback`, which the browser calls for the own
   attribute and for a fieldset, runs outside an update. A reflection during the render would call
   it inside the update, and the render it asks for would be lost. `disabled` wins over `invalid`:
   the error border and `aria-invalid` are suppressed, and the combination is not an error.

6. **Events: the native ones.** As P80 item 4, for the form controls, the native events
   replace the reasoning of P73 item 3. The native `input` of the inner input is composed and
   crosses the shadow root on its own, unstopped; the native `change` is not composed, so the host
   fires its own `change` after it, which bubbles and is not composed. Both only when the person
   toggles the piece; setting `checked` or `indeterminate` from code fires nothing. The consumer
   reads `event.target.checked`. Nothing goes into `HTMLElementEventMap`. `click()` on the host
   dispatches one cancelable `click` on the host and, when nothing cancels it, toggles the piece
   and fires `input` and `change`, as on the native checkbox. The click of a `<label for>` outside
   toggles the piece with no second `click`; known limit: a cancellation made later, by an
   ancestor in bubbling, comes after that toggle. When an ancestor stops the `input` before it
   reaches the host, the host takes the state from the inner input on `change`.

7. **Inside `nph-field`.** `static nphFieldRole = 'option'`: in the field, the piece is an
   option of a group. The field names and describes the group in its own shadow root and writes
   `invalid` and `disabled` on each box (P83); `disabled` keeps the opacity of the piece, and the
   field draws none.

8. **Measures and focus.** The box is `icon/size-sm`, with `radius/inner` and `border/width`
   (D4); the touch area is the box plus `space/inline-tight` on each side, 24 × 24; the text is
   `space/inline` from the touch area (D5) and is lowered by a `calc()` of tokens so its first
   line is centered on the touch area. The focus is the box border in `focus/border` and a band of
   `focus/ring-width` in `focus/halo` outside it, which fills exactly the touch area, with the
   radius `focus/radius-inner` (`radius/inner` plus `focus/ring-width`); unlike P73, there is no
   extra border outside. The border follows the precedence error, focus, hover, rest (D2, D3).
   Following D2 to the letter, the border of a checked box stays `color/input`.

9. **Motion.** The evidence says nothing about it; `design.md` gives the checkbox the state role.
   The fill, the border and the opacity of the marks animate on `motion/state-duration` and
   `motion/state-easing`, as a pair. Width, height and position never animate. Under
   `prefers-reduced-motion` the change takes `motion/reduced-duration`, the semantic alias of
   `core/duration/100`, the same substitution P73 records, open as D7 of DSA-22.

**Points for review.**

- **D7 of DSA-17, open for Indiane.** D2 says that a checked or indeterminate box on hover also
  takes `state/hover-opacity`, but not on what. The piece applies it to the box only; it does not
  block the pull request.
- **`use` of tokens in `design.md` narrower than the accepted frame.** `color/primary` (the
  fill of the box), `space/inline-tight` (on four sides), `state/hover-opacity` (the hover of the
  box; its `use` says it was the solid hover of `nph-button`) and `icon/size-sm` (the measure of
  the box). `design.md` does not change in this pull request; widening the `use` is a decision
  of Indiane, through Claude in Figma, as P68 and P73 recorded.
- **Contrast, measured, and known limits.** The component test measures the seven brands in light
  and dark. The box border, `color/input`, measures 3.23:1 in light and 6.58:1 in dark against the
  background; the mark, `color/primary-foreground` on `color/primary`, is at least 4.96:1, also
  under `state/hover-opacity`; the text is 21:1 in light and 14.73:1 in dark; the error border is
  6.88:1 in light and 5.01:1 in dark. Under 3:1, fixed in the test as exactly the measured pairs:
  the checked fill against the background in dark gerencial (2.71:1) and dark rh (2.88:1), where
  the box border keeps the box visible; `focus/border` against the halo in light `sistemas`
  (2.92:1), as `design.md` already records; and `status/error` against `focus/halo-error` in dark,
  in every brand (1.96:1), which `design.md` does not record. **Update (DSA-92):** `brand-focus` in `Sistemas` moved to tone 600 and the border now measures 4.26:1 against the halo; the test pins an empty list. The `focus/border` measure above stays as history.

**Source.** Frame `nph-checkbox` (`1194:1033`, set `740:18776`) of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 01/10/2026, with the Figma UX QA and the textual audit
approved on 02/10/2026; D1 to D6 answered on 19/10/2026. The mapping from the Figma properties,
the native input inside a label, the default and current state, the form participation, the
`disabled` accessor and the motion are a technical proposal of this implementation; the native
events and `nphFieldRole` follow the rules of the wave approved by Elvys on 22/10/2026.

**Out of scope.** `required` and constraint validation. A link or rich content in the text (D6).
A size, a slot, a `::part`. Group logic: the item that summarizes a group is kept in step by the
page. The Usage section of the page (P70, DSA-35). The page lists read from the Metadata (P71,
DSA-34). The accessibility gate (P72, DSA-32). The brand story (DSA-36). Forced colors and right
to left, a known limit shared by the form controls.

**Status.** Anatomy and behavior accepted by Indiane on 01/10/2026; D1 to D6 answered on
19/10/2026. API and semantics are reviewed in the pull request that brings them; the merge is
the approval.

---

## P82 — `nph-radio`: API and semantics

**Decision.** `nph-radio` is a Web Component with **open Shadow DOM** (P01), CSS in its own file
imported `?inline`, as in `nph-icon`. It has no slot, no `::part`, no color property and no size
property. Anatomy only through semantic tokens. Invalid input renders nothing and emits
`console.error` only in development — the rule of P21, adopted here by its own decision, as in
P66, P68, P73, P74 and P76. The names follow P64. The form pattern is the one of **P80**
(`nph-input`, the reference of the form controls), and the contract with `nph-field` is
**P83**; this decision lists only the API of the radio and what differs from them.

1. **Properties.** The Figma property names are in Portuguese and the code API is in English
   (P64). The mapping below is a technical proposal of this implementation.

   | Figma | API |
   |---|---|
   | `marcado` | `checked`, Boolean, **not** reflected; the `checked` attribute is the initial state |
   | `state` `erro` | `invalid`, Boolean, reflected |
   | `state` `disabled` | `disabled`, Boolean, reflected |
   | the text | `text`, String |
   | `mostrar rótulo` off | no `text`; the accessible name is `label`, String |
   | the group and the form | `name` and `value`, String, reflected; `value` is `on` by default |

   `state` `hover`, `foco` and `erro-foco` are interaction, not properties. There is no
   indeterminate and no size: the circle is always `icon/size-sm`.

2. **The host is the control.** The radio is form-associated (`static formAssociated = true`,
   `ElementInternals`), its role is `radio`, with `aria-checked` and `aria-disabled`, set through
   the internals, and the host takes the focus itself, with a `tabindex` the piece owns. There is
   **no inner `<input>`**, unlike `nph-input` and `nph-checkbox`: an input inside a shadow root is
   in another tree than the other radios, so native exclusivity and the native arrow keys would not
   reach them, and it would not join the form outside. Since the code coordinates the group anyway,
   one focusable element is simpler than an inner input kept in sync with the host. A `<label for>`
   pointing at the radio checks it, because a form-associated element is labelable.

3. **The group is not an element.** The accepted frame says the group is several radios inside an
   `nph-field`, and DSA-18 leaves exclusivity, arrow keys, the form value and the event to code.
   Radios with the same non-empty `name`, in the **same root** (`getRootNode()`, never `document`,
   as in P77) and with the same form owner, are one group, in tree order. A detached tree is a root
   too, as for the native radio, so markup parsed with two checked radios keeps the last one.
   Checking one unchecks the others, from the person or from code; the others do not become dirty.
   A change of `name`, by the property or the attribute, settles both groups at once, on the page or
   not, and a checked radio unchecks its new group, so the radio renamed last wins whatever the order
   of its attributes.
   A radio that arrives checked unchecks the radios of the group already on the page; radios that
   connect in the same batch have not had their turn yet, so the last checked radio to connect wins.
   The association with a form follows the same rule. A radio without a name is a group of
   one. `nph-field` gives the group its role (`radiogroup`), name, description, `aria-required` and
   error, and reads `static nphFieldRole = 'radio'` (P83); the radio owns the exclusivity, the arrow
   keys and its Tab stop, so it works outside a field too (`nph-rich-option`).

4. **The person checks it.** A click on the piece — the circle or the text — `click()`, Space or a
   `<label for>` checks an unchecked radio. A click on the checked radio changes nothing and fires
   no event, and the `click` still bubbles: there is no inner button to stop, so the capture block
   of P76 is not copied. Only a radio that does not respond (disabled, inside a disabled fieldset,
   or not drawn) stops the click in the capture phase, as in P73.

5. **Keyboard (WAI-ARIA APG, Radio Group).** One Tab stop per group: the checked radio that
   responds or, with none checked, the first one that responds. Arrow down and arrow right move the
   focus to the next radio that responds, arrow up and arrow left to the previous one, wrapping; the
   arrow also checks it and fires the events. Space checks the focused radio. A radio hidden by
   the `hidden` attribute or by `display: none`, on itself or on an ancestor, takes no Tab stop and the arrows skip it; code can
   still check it. A change of visibility alone is picked up the next time the group settles. Arrows and Space
   prevent the page scroll; Enter does nothing; a key with Alt, Ctrl or Meta is left alone. Every
   radio settles the `tabindex` of its whole group when it connects, leaves (the group it left),
   changes `checked`, `disabled`, `name` or form owner, or becomes drawn. A `tabindex` the consumer
   writes is replaced.

6. **Events: the native `input` and `change`.** When the person checks a radio, the host fires
   `input` (bubbles, composed) and then `change` (bubbles, not composed), as the native radio does;
   none is cancelable, and the state is already set when they fire. Setting `checked` from code never
   fires them. There is no `nph-*` event and no entry in `HTMLElementEventMap`. This follows the
   exception P80 records to the reasoning of P73, item 3: these pieces are form controls, and the
   frameworks of the consumers bind `input` and `change`.

7. **Form (P80).** `setFormValue(checked ? value : null)`: only the checked radio enters the
   `FormData`, as `name=value`. `name` and `value` reflect, because the form reads the attributes of
   the host; an empty `name` writes no attribute, and the default `value`, `on`, is also written as
   the attribute; removing the `value` attribute gives back `on`, so the property, the events and
   the form agree. A radio that is not drawn (no accessible name) submits nothing, as in P80. `checked` does not reflect: the attribute is the
   initial state and the one `form.reset()` returns to, and a later change of the attribute moves the
   current state only while the piece is not dirty — neither the person nor code changed `checked`
   — the rule of the native radio. `formDisabledCallback` (a disabled fieldset) works as `disabled`;
   `formStateRestoreCallback` brings back an explicit checked or unchecked state, which the radio
   writes as its restore state (`null` would not be restored, and a radio unchecked by the person
   would come back checked by its attribute); in the `autocomplete` mode it compares the state
   only with `value`, so a value that looks like a restore marker is just a value. `form`, `labels`,
   `validity`, `validationMessage`, `willValidate`, `checkValidity()` and `reportValidity()` are
   exposed, as in P80. There is no `required` and no validity of its own: the field says the group
   is required (P83).

8. **Accessible name.** `internals.ariaLabel` is the text or, without text, `label`; an
   `aria-label` or `aria-labelledby` the consumer puts on the host also counts and wins. The proof is
   the name, the role and the state the browser itself computes, read through the accessibility
   tree, in the tests.

9. **`invalid` is visual only.** `aria-invalid` is not supported on the `radio` role (WAI-ARIA 1.2);
   it goes on the `radiogroup` of `nph-field`, with the error message. `disabled` wins over
   `invalid`: the error border is suppressed, and the combination is not an error (D7, open with
   Indiane).

10. **Drawing (D1 to D5).** The circle is `icon/size-sm` with `border/width` and `radius/full`; the
    touch area is the circle plus `space/inline-tight` on each side, 24 × 24; the dot is
    `calc(icon/size-sm - 2 × space/inline-tight)`, 8, because D3 measures the padding from the outer
    edge of the circle, border included. `space/inline` separates the touch area from the text, which
    is `text/label-md` and wraps; the circle stays at the top and its center is on the center of the
    first line, through a top offset computed from the tokens (D6, open with Indiane). Focus is the
    border `focus/border` and a `focus/halo` halo of `focus/ring-width` on the circle, which covers the
    touch area exactly; with error, `status/error` and `focus/halo-error`. The disabled opacity goes
    on the whole piece, text included; the field passes `disabled` and does not draw it again (P83).

11. **Motion.** Fill and border change on `motion/state-duration` and `motion/state-easing`, and the
    dot fades by opacity on the same pair; width, height and position never animate. Under
    `prefers-reduced-motion` the duration is `motion/reduced-duration`, the semantic alias of
    `core/duration/100`, as in `nph-togglebutton`; the curve stays and the colors still change. The
    question about this substitution is the open D7 of DSA-22; no new one is opened.

12. **Invalid input and composition.** No accessible name — no `text`, no `label`, no `aria-label`
    and no `aria-labelledby`, an empty or blank one counting as none — renders nothing, takes no space, leaves `data-nph-rendered` out, takes
    no Tab stop and emits one `console.error` in development; the check runs again only when one of
    those changes, so checking does not repeat it. Two problems of composition render anyway and emit
    one `console.warn` each, in development, once while they last, read one frame after the radio
    connects so radios parsed together are found: a radio without `name`, and a group of one. There is
    no maximum: "more than five, use `nph-select`" is a usage rule, not an error.

**Points for review.**

- **The host as the control**, with no inner input, while `nph-input` and `nph-checkbox` keep a
  native one.
- **The tabindex owned by the piece**, which replaces one the consumer writes.
- **The `use` of tokens in `design.md` narrower than the accepted frame:** `radius/full` ("NEVER on a
  regular button, field or card"), `state/hover-opacity` (written for the button), `color/input` (it
  names checkbox, not radio) and `icon/size-sm` as the size of a box. The accepted evidence prevails,
  and `design.md` does not change; widening the `use` is a decision of Indiane, through Claude in
  Figma, as P68 and P73 recorded.
- **Contrast, measured.** The circle outline, `color/input` on `color/background`, and the text pass
  3:1 and 4.5:1 in both schemes. The dot, `color/primary-foreground` on `color/primary`, and the error
  border, `status/error` on `color/background`, pass 3:1 in all 14 brand and scheme pairs. The focus
  border, `focus/border`, is below 3:1 against the halo only in light Sistemas (2.92:1), the known
  limit `design.md` records; the test pins that list. **Update (DSA-92):** `brand-focus` in `Sistemas` moved to tone 600 and the border now measures 4.26:1 against the halo; the test pins an empty list. The measure above stays as history.

**Known limits.**

- Outside a `radiogroup`, the screen reader does not announce the group name or the position: that
  comes from `nph-field`.
- `invalid` is not announced on the radio.
- The arrow keys are physical: no right-to-left mirroring. `forced-colors` is not treated.
- **Found by the last Copilot review of the pull request, recorded here by Elvys's decision of
  24/10/2026, with a follow-up task:**
  - a change of `value` on a checked radio reaches the form data on the next update of the piece,
    not in the same call: reading `FormData` in the same handler, before `updateComplete`, gives the
    old value;
  - a radio hidden by `visibility: hidden`, on itself or on an ancestor, still counts as shown: it
    may hold the Tab stop of its group, and the arrow keys may check it without moving the focus to
    it (`display: none` and the `hidden` attribute are handled);
  - the radio does not check `defaultPrevented`: a `keydown` the consumer cancels in the capture
    phase still moves the focus, checks the radio and fires `input` and `change`.

  **Follow-up:** sync the form value in the `value` setter, use `checkVisibility` with the
  visibility option, and return early on a cancelled `keydown`, each with its regression test.

**Source.** Frame `nph-radio` (`1196:311`, set `848:66`) of the Figma file `DS-IA-NEPHOS 5.0`,
accepted by Indiane on 01/10/2026, with the Figma UX QA and the textual audit approved on 02/10/2026;
D1 to D3 read from the accepted set and D4 and D5 answered on 19/10/2026. The host as the control,
the group by name and root, the keyboard, the events, the form semantics, `nphFieldRole`, the
invalid input and the composition warnings are a technical proposal of this implementation,
approved with the plan by Elvys on 22/10/2026.

**Out of scope.** `required` and validity of the group (P83: the field says it). An indeterminate
state, a size, a slot, a `::part` and a color property. A right-to-left mirror and `forced-colors`.
The Usage section of the page (P70, DSA-35), the page lists read from the Metadata (P71, DSA-34) and
the accessibility gate (P72, DSA-32).

**Pending for Indiane (DSA-18, D6 and D7), none of them blocks.** Whether the circle aligns with the
first line by its center (here) or by the top edge; and what the piece does with `invalid` and
`disabled` together (disabled wins, here).

**Status.** Anatomy and behavior accepted by Indiane on 01/10/2026; D1 to D5 answered on 19/10/2026.
API and semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P83 — `nph-field`: API, semantics and the field–control contract

**Decision.** `nph-field` is a Web Component with **open Shadow DOM** (P01), CSS in its own file
imported `?inline`, as in `nph-icon`. Its shadow root holds an `nph-label`, a wrapper around the
default slot and the message line. It has no `::part`, no event of its own, no color or size
property and no form association. Anatomy only through semantic tokens: `layout/field-width`,
`space/stack-tight`, `space/inline`, `text/caption`, `text/body-md`, `color/muted-foreground` and
`status/error`. The names follow P64. This decision also fixes the **field–control contract**: the
properties every form control that enters the field takes (DSA-16, DSA-17, DSA-18, DSA-27, DSA-41,
and later DSA-29, DSA-31, DSA-38, DSA-39 and DSA-46). The decisions of those pieces cite it as
"field contract, P83".

1. **Properties.** The Figma set has the variants `state`, `obrigatório` and `ícone`, the
   properties `mostrar apoio`, `texto de apoio`, `mensagem de erro`, `contador`,
   `texto do contador` and the swap `⮑ controle`. A text that is filled in turns its part on: there are no
   booleans to show a part. The mapping below is a technical proposal of this implementation.

   | Figma | API |
   |---|---|
   | the label text | `label`, String: the text of the `nph-label` and the accessible name of the control |
   | `obrigatório` | `required`, Boolean, reflected |
   | `ícone` (D1) | `info` and `infoLabel` (`info-label`), String, passed to the `nph-label` as they are |
   | `mostrar apoio`, `texto de apoio` | `help`, String |
   | `mensagem de erro`, `state` `erro` | `error`, String. Filled in, the field is invalid: there is no `state` property |
   | `contador`, `texto do contador` | `counter`, String, shown as it comes; the field counts nothing |
   | D8 | `disabled`, Boolean, reflected |
   | `⮑ controle` | the default slot |

   `required` and `disabled` reflect like the native attributes, so the CSS of the consumer can
   read the state of the field. A text of spaces counts as empty.

2. **Why the field writes properties on the control.** An id reference (`for`,
   `aria-labelledby`, `aria-describedby`) does not cross a shadow root, and the slot does not merge
   trees (P77, item 2). The control is a light DOM child of the field and its focus lives in its own
   shadow root, so nothing in the shadow root of the field can name or describe it by reference.
   The field passes the text and the state as properties, and each control applies them to its
   focusable element, in its own root. **Discarded alternative:** rendering the label and the
   message line in the light DOM of the field and referencing them with `ariaLabelledByElements`
   and `ariaDescribedByElements`. It would be a second exception to P01, which P62.1 says needs a
   decision of its own, and it writes into the light DOM that a framework of the consumer owns.

3. **The `nph-label` inside the shadow root.** The label is an `nph-label` used **without `for`**:
   the association is the contract of item 5, and P62.1 and `for` still hold for a label used on its
   own next to a native control. P62.1 discarded delegating the association to `nph-field` because
   the field did not exist; this decision is that delegation, and P62.1 does not change. The
   `nph-label` has no Shadow DOM and its CSS is global, so the field adopts the same stylesheet in
   its root (`nph-label.css?inline`) and writes no selector on the classes of the label (P02). The
   library build leaves `?inline` imports alone, so no side effect is added. A click on the label
   text calls `focus()` on the control; a click on the information icon or on its balloon does not.

4. **Message line, layout and disabled (D2 to D8).** The help is `text/caption` in
   `color/muted-foreground`; the error is `text/body-md` in `status/error`, with no icon, and
   replaces the help. With no help, no error and no counter the line is not rendered. The counter
   sits at the end of the help line and never takes the error color. Four points the evidence does
   not settle follow a **provisional default** until Indiane answers D-1 to D-4 (see below), and
   are not part of the contract: in error the counter goes on a line of its own below the message,
   at the end, `space/stack-tight` below (D-1); at least `space/inline` from the help text, which
   wraps (D-2); the help comes back when disabled hides the error (D-3); long texts wrap with no
   ellipsis, and a run with no space, such as a URL, breaks inside the width (D-4). The
   host stacks the label row, the control and the line at `space/stack-tight`, takes
   `layout/field-width` and `max-inline-size: 100%`, and the slotted control is stretched with
   `inline-size: auto` (a `::slotted` rule from the outer tree wins over the `:host` width of the
   control). A group stacks its options at `space/stack-tight`. **The field draws no opacity when
   disabled:** D8 asks for `state/disabled-opacity` only on the control, and every control already
   fades itself; both together would give 0.25. Disabled hides the error, and so does a disabled
   `<fieldset>` around the field, except in its first `<legend>`, as the browser and `nph-input` read
   it. The field watches the `disabled` attribute of those fieldsets and writes nothing on the control
   for them: the control reads the fieldset itself.

5. **The field–control contract.**
   1. **Events.** Native `input` and `change` on the host, only by an action of the person: setting
      `checked` or `value` from code fires nothing. No new `nph-*` event in the form controls and
      nothing in `HTMLElementEventMap`. With an inner `<input>` (input, otp, checkbox), the native
      `input` passes through (it is already composed and is not stopped) and `change` is fired again
      on the host (`bubbles: true`, not composed). With no inner `<input>` (radio, switch), the host
      fires `input` (`bubbles`, `composed`) and then `change`. P80 records this as an exception to
      the reasoning of P73, item 3: these pieces are form controls.
   2. **Properties the field writes on the control:**
      - `label`: the accessible name, as text, never visible;
      - `description`: the control puts it in an inner element hidden by clipping, never by
        `display: none` (Chromium does not read it; see the `willUpdate` of `nph-tooltip`), referenced
        by `aria-describedby`. Input and otp take `description`; on the options of a group
        (checkbox, radio, switch) the field describes the group;
      - `invalid`;
      - `required`: the input uses the native `required`; the otp maps it to `aria-required` or
        ignores it; on the options of a group the field puts `aria-required` on a radio group. A form
        with `nph-field` that does not want the native validation bubble uses `novalidate`: the
        error message belongs to the field;
      - `disabled`: the control draws its own opacity; the field only passes it and draws nothing.

      Inside a field, the field is the source of `label`, `description`, `invalid` and `required`:
      a value set on the control is overwritten, so the field is never red without a text.
      `disabled` adds up: the field turns it on while it is disabled and gives back only what it
      turned on, even after the control moves to another field. A control moved between fields
      belongs to the last field that wrote on it: the old field does not clean up what the new one
      wrote. The default slot takes the children with no `slot` attribute or an empty one. `description` is the visible message line, the error when shown and the help
      otherwise; the counter is not part of it.
   3. **`static nphFieldRole`:** checkbox and switch are `'option'`; radio is `'radio'`. Input and
      otp need nothing: an absent or unknown value is a control. The field reads it from the class
      of the element, so a custom element not yet defined receives nothing until it is defined.
   4. **Form** (input, checkbox, radio, otp): `formAssociated` and `ElementInternals`. `name`
      reflects as an attribute: without the attribute on the host, the piece is left out of
      `FormData`. Checkbox and radio reflect `value`. In input and otp the `value` attribute is the
      initial value and the property is the current value. `checked` does not reflect: the
      attribute is the reset default and the property is the current state, with a "dirty" flag.
      Enter in the input and in the otp submits the form, as the native one does. The switch is not
      form-associated, and its `checked` reflects.
   5. **No shared helper.** DSA-16 is the reference implementation and P80 describes the pattern;
      the other pieces copy it and record only what changes.
   6. **No accessible name:** input and otp warn and render; checkbox, radio and switch do not
      render.

6. **A group of options.** When the slot holds options, the wrapper of the slot, inside the shadow
   root of the field, is a `group` (`radiogroup` when the options are radios), with `aria-label`
   from `label` and `aria-describedby` pointing to the text of the message line, in the same root.
   It is not the host, as in `nph-toggle-group` (P76): an `aria-describedby` on the host would not
   reach the message in the shadow root. `aria-labelledby` to the `nph-label` was discarded: the
   computed name would take the name of the information icon and the text of its balloon. The
   wrapper carries `aria-invalid` in error, and `aria-required` only as a `radiogroup` (it is not
   allowed on `group`). The field writes only `invalid` and `disabled` on each option. Exclusivity,
   arrow keys and the roving tabindex of radios belong to `nph-radio` (P82). A click on the label of
   a group moves no focus, as a native `<legend>`.

7. **Invalid input and composition.** `label` empty emits `console.error` only in development and
   the field **renders anyway**: hiding the control because of a missing translation is worse, as
   P62.6 keeps the `nph-label` when the help is wrong. A problem in the composition renders and
   emits `console.warn` only in development, one per cause while it lasts (the rule of P76): no
   control, more than one control (only the first is named), a control mixed with options, radios
   mixed with other options, and an element that does not take the contract. The field checks the
   contract before it writes and writes nothing on such an element, so its own writes never hide
   the warning.

**Known limits.** The name and the description reach the control as text, not as a reference: the
visible label is not associated with the control in the accessibility tree, and the two only match
because the field writes the same text. The stories use the real `nph-input`; the options of a
group are demonstration elements that take the contract until `nph-checkbox` and `nph-radio` are
merged. The field watches only the `disabled` attribute of the fieldsets around it: when a
`<legend>` is inserted or removed before the one that holds the field, the "first legend" exception
changes but the disabled state of the field is not recomputed until its next update, so its
message and `invalid` may stay stale meanwhile. **Follow-up** for a future task: also observe the
children of those fieldsets, with a regression test on the real `nph-input` that swaps the first
legend.

**Out of scope.** Form association of the field, validation and character counting (DSA-38 decides
how its counter reads the text), a live region for the error, a layout property, a size property and
a right-to-left mirror. The Usage section of the page (P70, DSA-35), the page lists read from the
Metadata (P71, DSA-34) and the accessibility gate (P72, DSA-32).

**Pending for Indiane (DSA-28, D-1 to D-5), none of them blocks.** The alignment of the counter
line in error and the space above it; the space between the help and the counter and what happens
when the help does not fit; whether the help comes back when disabled hides the error; long help and
error texts wrapping; and the missing `use:` line of `layout/field-width` in `design.md`. The code
follows the default stated in the task.

**Status.** Anatomy and behavior: frame accepted by Indiane on 01/10/2026, D1 to D8 answered on
16/10/2026. The plan and the contract were approved by Elvys on 22/10/2026. API and semantics are
reviewed in the pull request that brings them; the merge is the approval.

---

## P84 — `nph-empty`: API and semantics

**Decision.** `nph-empty` is a Web Component with **open Shadow DOM** (P01), CSS in its own
file imported `?inline`, as in `nph-icon`. It has no slot, event, focus, click, `::part`, color
property or size property. Anatomy only through semantic tokens. Invalid input renders nothing
and emits `console.error` only in development, with no visual fallback — the rule of P21, adopted
here by its own decision, as in P66 and P69. The names follow P64. It is the **first piece that
ships a raster asset**.

1. **Properties.** The Figma component has three properties and no variant. The mapping below is
   a technical proposal of this implementation.

   | Figma | API |
   |---|---|
   | `título` | `heading`, String, required, not reflected |
   | `descrição` | `description`, String, optional, not reflected |
   | `texto da descrição` | not a property: it is the presence of a non-empty `description` |
   | the illustration | not a property: it follows the color scheme |

   The name is `heading` and not `title`: `title` is a global HTML attribute, which the browser
   shows as a native tooltip and some screen readers read as a description. `texto da descrição`
   follows the precedent of `texto` in P73: on and off is the presence of the text, so there is no
   boolean that could say "on" with an empty text. Both texts are trimmed. Neither reflects: the
   CSS selects nothing by them.

2. **Semantics.** The host has no role. The heading and the description are `<p>`, not `<h*>`: a
   heading level inside a shadow root cannot be chosen by the consumer, and inside the
   `nph-combobox` list a heading would be noise. The piece is not a live region: announcing that a
   search found nothing belongs to the piece that receives it (DSA-46). The illustration is
   decorative, with an empty `alt` and `aria-hidden="true"`.

3. **The illustration follows the scheme by opacity.** `scheme/is-light` and `scheme/is-dark` are
   numbers, 1 in their own scheme and 0 in the other (`design.md`, `tokens_scheme`), and CSS cannot
   branch on a number. Both images are rendered, stacked in one grid cell, and each takes its flag
   as `opacity`. It works in every browser, writes no literal value and switches when
   `data-nph-color-scheme` changes on any ancestor, because custom properties inherit through the
   shadow root. **Cost:** the browser downloads both files (D1 of DSA-40). Discarded: a container
   style query (`@container style(...)`), whose support was not verified in every target browser,
   and reading the scheme in JavaScript, which does not see an attribute change on an ancestor.

4. **The asset ships as a file of the package.** *(Superseded by D4 of DSA-40, answered on
   23/11/2026 and applied in DSA-115: the illustrations are embedded, see item 8. The original
   text follows.)* In library mode Vite inlines every imported asset
   as base64, whatever its size. The two PNG files would become about 1 MB of JavaScript. The
   component imports them with `?no-inline`, and `vite.config.lib.ts` changes in two lines:
   `base: './'`, so the emitted URL is `new URL('../assets/<file>', import.meta.url)` and resolves
   wherever the package is installed (with the default base it would be the absolute `/<file>`, a
   path of the consumer's site); and `assetFileNames: 'assets/[name][extname]'`, so the files go to
   `dist/assets/` under their own name. `files: ["dist"]` already ships them and `exports` does not
   change. Only `nph-empty` reads `import.meta.url`: the JavaScript of every other component is the
   same, byte for byte, with and without the change. A consumer needs a bundler that resolves
   `new URL(..., import.meta.url)` (Vite, webpack 5, Rollup) or serves `dist/` as it is.

5. **Box.** A column that centers everything, `gap` `space/section` between the illustration and
   the text group and `space/inline-tight` between the heading and the description, padding
   `space/container-padding` on the four sides, `inline-size` `layout/input-width` with
   `box-sizing: border-box`, no background and no border. `max-inline-size: 100%`: in a narrower
   container the box shrinks to it and the text wraps (WCAG 1.4.10; D3 of DSA-40, answered by
   Indiane on 26/11/2026, option 1: nothing changes). The heading is `text/heading-xs` in `color/foreground`, the description `text/body-sm`
   in `color/muted-foreground`; a word longer than the line breaks instead of overflowing.

6. **Size of the illustration.** 120 × 87 is the size of the asset, not a token (evidence of
   DSA-40). It is written as the `width` and `height` attributes of the images, not in the CSS,
   with `object-fit: contain`. *(Changed by D1 and D2 of DSA-40, answered on 23/11/2026 and
   26/11/2026: both files are now 240 × 174, twice the drawing, with the same frame, so the dark
   one has the proportion of the light one. The first files were 2048 px wide, and the dark one
   2048 × 1538 against 2048 × 1487 of the light one.)*

7. **Invalid input.** Without `heading`, with an empty one or with only spaces, the piece draws
   nothing, takes no space, leaves `data-nph-rendered` out and emits one `console.error` in
   development. An empty `description` is not an error: it is the heading-only case.

8. **The illustrations are embedded in the package (D4 of DSA-40, option (c)).** *(Added on
   23/11/2026, applied in DSA-115; it replaces item 4.)* The component imports each PNG with
   `?inline`, so the library build writes it as a data URI inside the JavaScript of the piece. The
   product copies no file and sets no base path, and an application published in a subdirectory,
   such as `/my-app/`, shows them. `vite.config.lib.ts` loses the two lines of item 4 (`base: './'`
   and `assetFileNames`), because no asset is emitted any more, and `dist/assets/` is not written.
   No JavaScript of the package reads `import.meta.url` now. The weight stays small because each
   file is 240 × 174 (about 27 KB, so about 36 KB in base64) and not 2048 px wide: the first files
   were about 390 KB each (D1 of DSA-40). Carbon ships its pictograms inside its package.
**Known limits.**

- **Angular application in a subdirectory.** *(Gone with D4 of DSA-40, applied in DSA-115: the
  illustrations are embedded, item 8, so an application in a subdirectory shows them and the
  consumer copies no file. The original text follows.)* The Angular application builder (checked with
  Angular 22 and the installed package) keeps the URL `new URL('../assets/<file>', import.meta.url)`
  and writes its bundles at the root of the browser output. An application published in a
  subdirectory, such as `/my-app/`, therefore resolves the illustrations to `/assets/` at the root
  of the site, outside the application: the consumer copies the two PNG files there. At the root of
  the site, the asset glob of `docs/consuming.md` is enough; Blazor with esbuild resolves them inside
  the application (`wwwroot/assets/`). Decided by Elvys on 23/10/2026: the delivery of this decision
  stays, and the limit is recorded here and in the guide.
- **Follow-up, after D1.** *(Done: Indiane chose (c) on 23/11/2026, D4 of DSA-40, item 8.)* A new
  task was needed for (b) the consumer gives the base of the assets, or (c) the illustrations
  embedded in the package.

**Points for review.**

- **`vite.config.lib.ts`**, the first change of the library build since P75, and the first file of
  the package that is not code.
- **Both illustrations downloaded**, as data URIs in the JavaScript of the piece, each file about
  27 KB (D1 of DSA-40, 23/11/2026).
- **The name `heading`**, shared with `nph-dialog` (DSA-44).

**Source.** Board `nph-empty` (`1463:25260`, frame `2003:688`, component `1463:25238`) of the
Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 16/10/2026, with the Figma UX QA and the
textual audit approved; `scheme/is-light`, `scheme/is-dark` and the two files in
`assets/illustrations/` are on `v/5.0.0`. The names `heading` and `description`, the semantics, the
switch by opacity, the delivery of the asset and the invalid input rule are a technical proposal of
this implementation, approved with the plan by Elvys on 22/10/2026.

**Out of scope.** An action, a button or a link. A loading state. Other illustrations, or choosing
one by hand. Announcing the result of a search. The `nph-combobox` itself (DSA-46): the
Storybook pages show its list in a frame. The Usage section of the page (P70, DSA-35), the page
lists read from the Metadata (P71, DSA-34) and the accessibility gate (P72, DSA-32).

**Answered by Indiane (DSA-40, D1 to D4).** D1 and D4 on 23/11/2026: lighter files, 240 × 174 for
the box of 120 × 87, and the illustrations embedded in the package, option (c). D2 and D3 on
26/11/2026: the dark illustration exported again with the same frame as the light one, so both
fill 120 × 87, and the box shrinks with its container, the text wrapping. Nothing is pending.

**Status.** Anatomy and behavior accepted by Indiane on 16/10/2026. API and semantics are reviewed
in the pull request that brings them; the merge is the approval.

---

## P86 — Icon-only `nph-button`: shape and built-in tooltip

This decision **amends P68** in the icon-only button (B5). P68 fixed a square icon-only button
named by `label`, with no tooltip. Indiane accepted the `nph-icon-button` board on 19/10/2026, with
the textual audit approved on 20/10/2026 (DSA-43): the set has two shapes, and every icon-only
button carries a tooltip with the action name. In code it stays the `nph-button` without text: no
new tag. The text of P68 is kept as it was written; its icon-only paragraph carries an "Amended by
P86" mark.

**Technical conflict.** P68 has one corner for the icon-only button and no tooltip; the accepted
board adds `forma` (`quadrado`, `circular`) and makes the tooltip required. The rule of the
tooltip comes from P77 and its amendment of 22/10/2026: an element whose focus lives in a shadow
root cannot be described from outside, so the component that owns that root renders the tooltip
(P77 item 2), and on an icon-only button the balloon text is the accessible name, announced once
(rule 5 of DSA-48).

**Decision.**

1. **`shape`.** A string, reflected to the attribute, `square` (default) or `circular`, the Figma
   `forma` (`quadrado`, `circular`). The internal CSS selects the corners by it: `radius/control`
   in `square`, `radius/full` in `circular`. In the circular shape the focus border and halo also
   take `radius/full`; their width, color and distance do not change. The shape changes neither the
   size nor the touch target: the box stays 28, 36 or 44 px. An enum, not a boolean `circular`,
   keeps the one-to-one with the Figma variant and the invalid input rule of the piece.
2. **Only in the icon-only button.** The set with text has no `forma`. `circular` with text is
   invalid input, like `outline` in `info`: nothing is drawn and `console.error` is emitted in
   development, one per cause and accumulating (P68, P21 rule). A value outside the list is too.
   `square` with text is the default and never fails.
3. **The tooltip the button renders.** A valid icon-only button renders
   `<nph-tooltip for="control" relation="name">` next to its native button, in its shadow root; the
   native button has the `id` `control`, unique in that root. The tooltip text is the `label`: there
   is no second string that could diverge from the name, and there is no way to turn the tooltip off,
   because the board makes it required on every icon-only button. The button with text renders no
   tooltip. `side` is not set: the default `top` is the "above the button" of the board, and the
   tooltip flips by itself when it does not fit. Importing `nph-button` registers `nph-tooltip` too.
   The button keeps one root template for both forms, so switching between text and icon only
   keeps the native button and its focus. A click on the open balloon is composed and reaches the
   host without activating the native button, so the capture guard of the host stops it, as it does
   in `disabled` and `loading`. A tooltip rendered after the keyboard focus arrived, as when a button
   with text becomes icon-only while focused, heard no `focusin`: `nph-tooltip` now takes the focus
   hold when it attaches, on any path, to an element that already has the focus, with the rule of
   `focusin`, and only when the last input of the page was the keyboard. The page keeps one record
   of that last input: a key press (Tab included, not Enter, Space or Esc, which run or dismiss the
   action) or a pointer press, touch included. A text field matches `:focus-visible` after a click
   too, so the record decides; both events are composed, so a focus move between two controls of
   the same shadow root counts, which a `focusin` on the document does not see. The record starts
   when the module loads, not with the first tooltip, so the first balloon of a page also knows it.
   The `nph-tooltip` demonstrations that paired an icon-only `nph-button` with a second, outer
   tooltip now use a native button with one tooltip, so no example shows two balloons.
4. **The name, announced once.** With `relation="name"` the tooltip adds its `id` to the
   `aria-labelledby` of the native button, and the browser computes the name from the text it
   mirrors. The native button keeps `aria-label` with the same `label`: `aria-labelledby` wins in
   the name computation, and the `aria-label` covers the moment before the tooltip attaches. The
   tests read the name and the description the browser itself computes: the name is the `label` and
   there is no description, with the balloon closed and open.
5. **States.** The tooltip follows P77 and its amendment: keyboard focus opens it at once, the
   pointer after `motion/hover-delay`, never on touch, Enter and Space leave it alone and Esc closes
   it. A disabled button gets no balloon, because the native button is `:disabled` and the tooltip
   gives none to an element without focus; the reference stays, so the disabled button keeps its
   name. In `loading` the native button stays focusable (`aria-disabled`), so the balloon opens and
   names an action that is busy; the click still does not reach the consumer.
6. **Icon only in an action with a consequence.** The board allows it only in the actions column of
   a table, where the tooltip gives the name; elsewhere, the button has text. This is a usage rule
   of the sheet, not something the component can check.

**Breaking changes, and the release candidate.** Under P75, without a compatibility layer:

- The icon-only button now renders an `nph-tooltip` in its shadow root and its native button has
  `aria-labelledby`; the name does not change.
- `shape` is new and additive; with the default nothing else changes. The button with text does not
  change.

**Known limits.**

- **Esc inside a dialog.** With keyboard focus on an icon-only button, the balloon is open, and the
  first Esc closes the balloon, not the dialog around it (P77 item 4). Indiane accepted
  it on 23/11/2026 (DSA-43, D2, as recommended; the APG tooltip closes first).
- **No visible name on touch**, by rule 6 of DSA-48: the tooltip never opens there.
- **The distance of the balloon** is the one of the tooltip, `space/inline`; the DSA-43 evidence
  shows `space/inline-tight`. It is DSA-42 D2, with Indiane; the button does not override it.

**Source.** Board `nph-icon-button` (`2122:1591`, frame `2128:3953`, set `498:15671`) of the Figma
file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 19/10/2026, with the Figma QA approved the same day
and the textual audit approved on 20/10/2026; `docs/operacao/evidencias/DSA-43/`. The name `shape`,
its values, the invalid input rule, the `id` of the native button, the `aria-label` kept as a
fallback and the tooltip in `loading` are a technical proposal of this implementation, approved with
the plan by Elvys on 22/10/2026.

**Out of scope.** A configurable side of the balloon, a way to turn it off and a tooltip text other
than `label`. The solid icon in `hover-active` (DSA-47). The Anatomy section of the page (DSA-33),
the Usage section (P70, DSA-35), the page lists read from the Metadata (P71, DSA-34) and the
accessibility gate (P72, DSA-32).

**Status.** Anatomy and behavior accepted by Indiane on 19/10/2026 and 20/10/2026. API and semantics
are reviewed in the pull request that brings them; the merge is the approval.

---

## P87 — `nph-dialog`: API and semantics

**Technical conflict.** The board of `nph-dialog` (DSA-44) fixes the anatomy, the sizes, the
spaces and the tokens, and leaves to code what it calls code rules: where the focus goes on open
and on close, the scroll, the veil outside the piece and the name of each property. Four points
also touch rules of other decisions: the solid secondary `nph-button` must paint
`color/secondary-on-dialog`, and the button has no color property (P68); the lines are
`nph-separator` in `color/dialog-separator`, and the separator keeps `color/border` (P66); the
stacked actions change below the `md` breakpoint, and no component has used a breakpoint yet; and a
modal dialog covers the window it opens in, which a page with several examples in both modes
(`docs/stories.md`, §4.6) cannot show at once.

**Decision.**

1. **API: nine properties, two slots and one event, no `::part`.**

   | Name | Role |
   |---|---|
   | `heading` | String, required. The title, the `h2` of the header and the accessible name. Not `title`: it is a global HTML attribute and would show the browser's own balloon over the dialog |
   | `description` | String. The support sentence below the title, the accessible description. Empty: none |
   | `size` | `sm`, `md` (default) or `lg`, reflected. The width ceiling (the Figma P, M and G) |
   | `status` | `info`, `success`, `warning` or `error`, reflected; none by default. The highlight icon before the title (amendment of 30/11/2026, DSA-44 D3) |
   | `actions` | Deprecated since 30/11/2026 (DSA-44 D1, DSA-131): no effect, warns once in development, leaves in 6.0.0. Every dialog stacks its footer below the `md` breakpoint |
   | `hide-close` | Boolean, reflected. Turns off the close button, on by default; the name is inverted because an HTML boolean attribute cannot turn off a default `true` |
   | `close-label` | String. The accessible name of the close button, already localized; required while it is shown |
   | `header-separator`, `footer-separator` | Booleans, reflected. The lines; the footer one is drawn only with a footer |
   | `open` | Boolean, reflected. The state and the only way to open and close the dialog, as `open` of `nph-tooltip` (P77). No `show()` or `close()` method |
   | default slot | The content area. Empty, it is not drawn (the Figma "show content" off) |
   | slot `footer` | The `nph-button` actions, in the order the consumer writes them. Empty, the footer is not drawn |
   | `nph-close` | Bubbles, `composed`, **cancelable**, `detail: { source: 'escape' \| 'close-button' }`. Fired before the dialog closes when the person asks. `preventDefault()` keeps it open. Setting `open` never fires it (as P76) |

   **Amended by P123 (DSA-80):** the table above gains `hide-heading`, `no-padding` and `close-on-backdrop`, each
   boolean, reflected and off by default, and `nph-close` gains the origins `backdrop`, `open-key` and
   `command-run`, the last two asked for by a piece that mounts the dialog through the new method
   `requestClose(source)`. Open is still the only way to open and close it from code, and a click on the veil
   still does not close it unless `close-on-backdrop` is on.

   Invalid input does not render and emits `console.error` in development, one per cause while it
   lasts (P21): an empty `heading` or a `size` outside the list. A `status` outside its list renders
   the dialog with no highlight icon and emits one `console.warn`. An empty
   `close-label` with the button on draws the dialog without the button and says why. A dialog
   opened over another opens and emits `console.warn` ("finish or close the first one").

2. **Layer: the native `<dialog>` with `showModal()`.** It gives the top layer (no `z-index`, no
   clipping), the inert page and `role="dialog"` with `aria-modal`. The veil `overlay/scrim` is its
   `::backdrop`: outside the piece, as the board asks. No library is added.

3. **Focus.** On open: the first element with `autofocus` in the content or the footer; otherwise
   the first focusable element of the content, then of the footer, then the close button, then the
   window itself (`tabindex="-1"`). The close button comes after the content so that an Enter does
   not close the dialog by accident. The search follows what the person sees: into open shadow
   roots and from a slot to what it shows, so the field of a form component that does not delegate
   the focus counts; a negative `tabindex` on a shadow host takes out everything it draws, as
   sequential navigation does. Each candidate is focused and kept only if the focus really
   lands in it, so a disabled or hidden element is skipped, with the browser's own rule of a
   disabled `<fieldset>`, which spares its first `<legend>`; so is what a piece keeps focusable
   while turned off (`aria-disabled="true"`, or inside a disabled piece, such as the thumb of a
   disabled `nph-slider`), also when a piece hands the focus to such a part, as a loading
   `nph-button` does. A piece that has not drawn yet, when
   the dialog is connected already open, cannot take it: once the pieces draw, the rule runs again
   if the focus is still on the exact element the rule put it on, so a move by the person is kept,
   even between two parts of one piece. On close, the focus goes back to the
   element that had it, looked up inside shadow roots and given back by the component, not by the
   browser. No Tab trap is written: the inert page already keeps Tab in the dialog and the browser
   interface. The content area that scrolls with nothing focusable inside (item 5) is not a
   candidate on open: Tab reaches it after the opening rule ran (amended on 28/10/2026, DSA-32).

4. **Esc.** It is the browser's close request, the `cancel` event of the `<dialog>`. The dialog
   always holds it, fires `nph-close` and closes unless the event is canceled, so the exit animates
   and `open` changes on one path. **Known limit:** with no new activation by the person since the
   last held request, the browser fires `cancel` not cancelable and closes the window; the dialog
   then fires `nph-close` not cancelable and closes at once. An `nph-tooltip` open inside the dialog
   takes the first Esc (P77, item 4), also the balloon the close button carries (P86) while it has
   keyboard focus; the second Esc closes the dialog. A click on the veil does not close it (D5).

5. **Scroll.** The window is a column: the header and the footer keep their size and only the
   content scrolls above `layout/dialog-max-height`. The scroll area clips what is drawn outside
   its box, so it keeps around the content the room of the focus border and halo the controls draw
   outside theirs, and gives it back in negative margins: the measures do not change. When the
   header, the footer and the padding alone do not fit, as in a short window with the actions
   stacked, the content keeps at least one control row (`control/height-large`, D6) and the window
   itself scrolls, so no field and no action is out of reach. While any
   dialog is shown, the root of the page
   does not scroll (`overflow: hidden`, with a counter shared by every dialog), because the inert
   page still scrolls under the wheel over the veil; the width of the scrollbar that disappears is
   given back as padding, measured at run time, and the values the root had are restored at the
   end, each axis with its priority. If the browser refuses to show the window, nothing is held:
   the lock is released and a later update tries again. **This writes to the document**: it is the one global side effect of the piece.
   **Amended on 28/10/2026 (DSA-32, Elvys):** while the content scrolls and holds nothing that
   takes focus — text only, such as a list of names — the keyboard could not reach the scroll
   (WCAG 2.1.1). While that lasts, the content area is a region named by the title
   (`role="region"`, `aria-labelledby` on the heading) with `tabindex="0"`, and draws the focus
   ring inside the focus room it already keeps; the arrows and Page Down then scroll it. It
   follows the size of the content and of what it holds, and a control added, removed, disabled
   or hidden, so it leaves the Tab order when the scroll ends or a reachable control comes in. A
   hidden field, or a control that is hidden, inert or turned off, does not count as reachable. With a control inside, the control takes the focus and the
   browser scrolls to it, so the area stays out of the Tab order. Alternative discarded: an
   exception of the gate rule `scrollable-region-focusable`, which would have left the scroll out
   of reach.

6. **Width.** The window hugs its content (`fit-content`), from `layout/dialog-min-width` up to the
   ceiling of `size`, and never past the window less `layout/margin-compact` on each side (D2); the
   height also stops there. `layout/dialog-content-sm`, `-md` and `-lg` are not consumed: they are
   the width of the default content part in Figma, as `layout/separator-width` is the length of the
   master in P66. **Known limit:** content whose width is a percentage shrinks to its own size.

7. **Tokens redefined in the scope of the window, with no new value.** The window redefines
   `--nph-color-secondary` and `--nph-color-secondary-hover`, and, since DSA-64, the solid secondary
   tokens of the button (`--nph-button-secondary-solid-background`,
   `--nph-icon-button-secondary-solid-background` and their hovers), as `color/secondary-on-dialog`
   and its hover, which reach by inheritance every element inside the window that reads them
   — today, the `nph-button` in the content and in the footer: in dark,
   `color/secondary` is the same `surface/600` as `color/dialog`. **Superseded by P114 (item 4):** the
   window no longer redefines those tokens, only `color/border`. The `nph-button` keeps no color
   property (P68): the dialog uses the token channel the button already reads. On its own
   `nph-separator` only, the dialog redefines `--nph-color-border` as `color/dialog-separator`: an
   exception, scoped to the dialog, to the sentence of P66 "the color does not change"; the text of
   P66 does not change. No token is created and no value changes.

8. **Breakpoint.** `design.md` (§2f) makes the breakpoints build values, the only Nephos values that
   do not reach a component as `var()`: a media query does not accept a custom property. The `md`
   breakpoint (768) is written in the CSS as `@media (width < 48rem)`, with a comment pointing to
   `tokens_breakpoint`. `rem` in a media query follows the browser's default font size, not the
   root of the page: 48rem is 768 px at the usual 16 px and grows with a larger default font. The
   evidence names it `core/breakpoint/md`, which does not exist as a token, by that rule.

9. **Stacked actions.** Below the breakpoint, every dialog (DSA-44 D1, 30/11/2026; before it, `actions="stacked"`) turns the footer into a column in
   reverse order, so the primary, written last, sits on top; the visual order then differs from the
   Tab order, which keeps the order of the markup. Each button fills the line: the host stretches,
   and the native button inside it fills the host by a rule of `nph-button.css`
   (`:host(:not([data-nph-icon-only])) .control { flex: 1 }`), authorized by Elvys and brought by
   this decision after DSA-47.

10. **Motion.** The window and the veil enter on `motion/enter-*` and leave on `motion/exit-*`, the
    roles `design.md` gives to the dialog; only opacity moves. With reduced motion, the duration is
    `motion/reduced-duration`, as P77.

11. **Stories in frames.** Each example is the real dialog, open, in a story hidden from the sidebar
    (`Components/nph-dialog/Fixtures`, without the `dev` tag). The Validation and Docs pages embed it
    in an `<iframe>`, one per mode, with the mode and the language in the address: each frame is a
    window of its own, with its own veil and breakpoint. `docs/stories.md`, §4.6 still holds: light
    and dark in the same story. A non-modal "preview" attribute was refused: it would be API invented
    for the page, and not the modal dialog.

**Reason.** The native modal dialog already does what the board asks of code — the top layer, the
inert page, the close request and the backdrop — and what is left (focus, scroll, events) is small
and testable. Redefining the token in the scope of the window keeps P68 and P66 as they are for every
other use.

**Source.** Board `nph-dialog` (`1368:27`, frame `2277:2`, set `2268:52262`; the old board no longer exists in Figma, the page is `1368:2` and the highlight icon is the board `8566:74275` with the part `8566:74299`) of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 21/10/2026, with the textual audit approved, in
`docs/operacao/evidencias/DSA-44/`. The names, the focus rule, the event, the lock, the breakpoint
literal, the remapped tokens and the frames are a technical proposal of this implementation, approved
by Elvys with the plan on 22/10/2026.

**Out of scope.** The `nph-alert-dialog`. A non-modal
dialog, a drawer or a side panel. The Usage section of the page (P70, DSA-35), the page lists read
from the Metadata (P71, DSA-34) and the accessibility gate (P72, DSA-32).

**Answered on 30/11/2026 (DSA-44, D1 to D6; applied by DSA-131).** Indiane confirmed that the six decisions apply while the `nph-dialog` exists in the code (`nph-command` mounts it, P123), all as recommended.
D1: every dialog stacks its footer buttons by itself below `md`, one per line at full width, the primary on top; `actions` loses its effect, is deprecated and leaves in 6.0.0 (item 9). D2: 16 px between the dialog and the edge of a small window, `layout/margin-compact`. D3: the highlight icon, a new property `status` (`info`, `success`, `warning`, `error`; none by default) that draws a 40 px box (`dialog/highlight-padding` 8 around a solid icon of `dialog/highlight-icon-size` 24, radius `dialog/highlight-radius` 8) before the title, aligned to its top, at `space/inline` from it; the box takes `dialog/highlight-<status>-surface` and the icon `dialog/highlight-<status>-icon`, with `circle-info`, `circle-check`, `triangle-exclamation` and `circle-xmark`; the icon is `aria-hidden`, the title carries the meaning. D4: the header line runs inside the padding. D5: a click on the veil does not close by default (`close-on-backdrop` turns it on). D6: the content keeps one control row and the window scrolls as a whole when it does not fit. D2, D4, D5 and D6 change nothing in the code.
**Known limit.** Below `md` the primary sits on top by `column-reverse` while the DOM keeps it last, so Tab runs from the bottom line up (audit finding `UX-dialog-1`, WCAG 1.3.2 and 2.4.3, low risk). The answer of D1 does not change it; it is recorded in the sheet.

**Status.** Anatomy and behavior accepted by Indiane on 21/10/2026; the plan approved by Elvys on
22/10/2026. API and semantics are reviewed in the pull request that brings them; the merge is the
approval.

---

## P88 — `nph-button`: solid icon in `hover-active`

This decision **amends P68** in the `hover-active` state of the button with text. P68 changes only
the surface, the text and the outline on hover; the icons stay in the `light` variant of
`nph-icon` in every state. On 21/10/2026 Indiane decided that an action with an icon in an active
state switches the icon from `light` to `solid`, and showed it in the set `461:13009` of Figma
(DSA-47, `docs/operacao/evidencias/DSA-47/`). The text of P68 is kept as it was written; its
**Hover** bullet carries an "Amended by P88" mark.

**Decision.**

1. **When.** In `hover-active`, the same condition that changes the background:
   `.control:not(:disabled):not([aria-disabled='true']):is(:hover, :active)`. At rest, in focus
   without hover, in `disabled` and in `loading` the icons stay `light`; in `loading` the spinner
   takes the place of the start icon and the end icon is not drawn, as in P68.
2. **What.** `icon-start` and `icon-end` draw the `solid` variant of the same core name, at
   `icon/size-sm`. The color does not change: the icon keeps the text color of the pair, including
   its hover color. No token is created or changed.
3. **How.** *(Amended on 27/10/2026, DSA-52: the icon-only button renders its icon as a pair too,
   at the size of its box.)* With text, each icon renders as a pair, a `light` one and a `solid` one, and the
   internal CSS hides the one of the other state with the hover selector above and its exact
   complement. The swap follows the background by construction, with no state in the component
   and no new property; the button keeps its width, because a hidden item takes no flex gap.
4. **Only in the button with text.** *(Superseded by the amendment of 27/10/2026, DSA-52: the
   icon-only button swaps too.)* The icon-only set `498:15671` keeps its icon `light` in every
   state, so the icon-only button renders a single icon, as in P86. Whether it also swaps is DSA-47
   D1, with Indiane; the answer only changes which branch renders the pair.
5. **Accessibility.** Every icon stays decorative (`aria-hidden`), so the name is the text, at rest
   and on hover. The swap is not a sign of state on its own: the surface already changes.

**Breaking changes.** None. The public API, the events and the tokens do not change; the shadow root
of the button with text now holds two `nph-icon` for each icon, which is internal (P02). *(Amended on
27/10/2026, DSA-52: the shadow root of the icon-only button holds two as well.)*

**Source.** The rule of Indiane of 21/10/2026, converted to text in
`docs/operacao/evidencias/DSA-47/figma-docs-accepted-2026-10-21.md`, set `461:13009` and card 25 of
the board `2478:1910` of the Figma file `DS-IA-NEPHOS 5.0`. The pair of icons hidden by CSS is a
technical proposal of this implementation, approved with the plan by Elvys on 22/10/2026.

**Out of scope.** The icon-only button (D1). *(Superseded by the amendment of 27/10/2026, DSA-52: the
icon-only button is in.)* The icon of other pieces with an active state, which
each task brings with its own evidence.

**Status.** Rule accepted by Indiane on 21/10/2026. Reviewed in the pull request that brings it; the
merge is the approval.

### Amendment of 27/10/2026 — DSA-52: the icon-only button

**Technical conflict.** Item 4 left the icon-only button out, as D1 of DSA-47. On 26/10/2026 Indiane
answered D1: the icon-only button (set `498:15671`, the `nph-icon-button` contract of P86) also swaps
its icon from `light` to `solid` in `hover-active`, the same rule as the button with text. She showed
it in the preview frame `2722:5358` of Figma, in light and dark
(`docs/operacao/evidencias/DSA-52/figma-docs-accepted-2026-10-26.md`). The set itself keeps `light`
in every state, because the default of an instance-swap property is the same for the whole set; that
is a limit of Figma, not another decision.

**Decision.**

1. **When.** The same condition as item 1. At rest, in focus without hover and in `disabled` the icon
   stays `light`; in `loading` the spinner takes its place, as in P86.
2. **What.** The icon of the icon-only button draws the `solid` variant of the same core name, at the
   size of its box (`sm` in `compact`, `md` in `default`, `lg` in `large`), in either shape. The
   color does not change, and no token is created or changed.
3. **How.** As item 3: the icon renders as a `light` and `solid` pair, and the same CSS hides the one
   of the other state. Only the branch that renders the pair changes.
4. **Accessibility.** Both icons are decorative (`aria-hidden`); the name stays the `label`, through
   the tooltip, at rest and on hover (P86).

**Breaking changes.** None. The public API, the events and the tokens do not change; the shadow root
of the icon-only button now holds two `nph-icon`, which is internal (P02).

**Source.** The answer of Indiane to D1 of DSA-47 on 26/10/2026, converted to text in the evidence
above. The pair is the technique of item 3, unchanged.

**Status.** Rule accepted by Indiane on 26/10/2026. Reviewed in the pull request that brings it; the
merge is the approval.

---

## P90 — `nph-image`: API and semantics

**Decision.** `nph-image` is a Web Component with **open Shadow DOM** (P01), CSS in its own file
imported `?inline`, as in `nph-icon`. The host is the frame. It has no slot, no `::part`, no
`nph-*` event, no color property and no form association. Anatomy only through semantic tokens.
Invalid input renders nothing and emits `console.error` only in development, one per cause — the
rule of P21, adopted here by its own decision, as in P66, P74 and P78. The names follow P64.

1. **Properties.** The Figma properties are `tamanho`, `proporção`, `estado` and `giro`. The
   mapping below is a technical proposal of this implementation.

   | Figma | API |
   |---|---|
   | `tamanho` | `size`: `xs` (default), `sm`, `md`, `lg`, `xl`, `2xl` or `media` (`mídia`), reflected |
   | `proporção` | `ratio`: `1:1` (default), `4:3` or `16:9`, reflected; only `media` uses it |
   | `estado` `carregada`, `carregando`, `vazio`, `erro` | not a property: derived from `src` and the load |
   | `estado` `hover`, `foco`, `desabilitada` | `interactive` and `disabled`, booleans, reflected |
   | `giro` | not a property: the rotation of the spinner |
   | the image | `src` |
   | the accessible name | `alt` |

   The default size is `xs` because it is the default of the Figma property, although the
   evidence gives it no usage rule. A square size ignores `ratio` with no warning: the evidence
   says the other sizes are always `1:1`. The ratio values keep the Figma text, which is a valid
   attribute value.

2. **The content state.** No `src` (after trim) is empty; a `src` is loading until the inner
   `<img>` fires `load` (loaded) or `error` (error); a new `src` starts the wait again. The state
   machine and the guard against a late event of an image that is no longer the current one are
   the ones of `nph-avatar` (P74). The read-only `status` says the state drawn now, and the host
   repeats the native `load` and `error` of the inner image as plain `Event`s that do not bubble,
   as the native ones: the evidence gives the text that explains a failure to the parent, so the
   parent must hear about it. They are native names, not `nph-*` events, as in P80.

3. **Frame and anatomy.** The square sizes are `image/size-*` with `image/radius-sm` (`xs`,
   `sm`), `image/radius-md` (`md`, `lg`) or `image/radius-lg` (`xl`, `2xl`, `media`); `media` is
   `image/media-width` wide with the height from `aspect-ratio`, the only literal values written
   (`1 / 1`, `4 / 3`, `16 / 9`). The frame is `image/background`; the image fills it with
   `object-fit: cover`. The border, `image/border-width` in `image/border`, is an overlay after
   the content, as in P74, and is off while loading. The spinner is the `nph-spinner` (P66) in
   `image/foreground`: it has only `sm` and `md`, so `xs`, `sm` and `md` take `sm` and the larger
   sizes take `md`.

4. **The clickable image.** The evidence says hover, focus and disabled are applied by the parent
   when the image is clickable, and that the image only receives focus when it is clickable. With
   `interactive`, the piece draws an inner native `<button type="button">` that fills the frame,
   with `delegatesFocus`, as `nph-button` (P68) and `nph-togglebutton` (P73), and gives it the
   `alt` as `aria-label`; the click is the native `click`. Hover over a loaded image shows the veil
   `image/overlay` with the `nph-icon` `eye` in `image/on-overlay`; the eye takes
   `image/icon-size-sm` in `xs` and `sm`, `-md` in `md` and `lg`, and `-lg` in the larger sizes
   (the grouping of the radii). The veil is drawn only over a loaded image: an eye over an empty frame
   or a failed image would promise a preview of nothing. Keyboard focus draws the ring
   `image/focus-border` in `focus/ring-width` as an outline just outside the frame, with its
   corner: it sits on the surface around the image and never over the photo, so an image of the
   ring color does not hide it, and an outline takes no space, so the area does not change. The
   frame therefore does not clip; the image and the veil take its corner themselves. A `click()`
   called on the host of a clickable, disabled image stops in the capture phase, as in
   `nph-button`; a plain disabled image lets the click pass to its parent. The eye reads
   `image/icon-size-*`: the veil bridges them to the `icon/size-*` that `nph-icon` reads, so a
   local value of an image token reaches the eye. `disabled` puts the whole piece at `state/disabled-opacity` and makes the
   button natively disabled. Without `interactive` there is no hover or focus look and the piece
   is never focusable.

5. **Semantics.** Without `interactive`: with an `alt`, the host takes `role="img"` and
   `aria-label`, in every state; with an empty `alt`, `aria-hidden="true"`. With `interactive`,
   the host has no role and the button carries the name. The inner `<img>` always has `alt=""`.
   `interactive` without an `alt` renders and emits one `console.warn` in development, not
   repeated while it lasts.

6. **Invalid input.** A `size` outside the seven or a `ratio` outside the three renders nothing,
   takes no space, leaves `data-nph-rendered` out, hides the host and emits one `console.error`
   per cause, also when the ratio is given to a square size.

**Known limits.**

- **Empty and error look alike.** The empty and error illustrations are image assets that are
  not in the repository, and the evidence says the code must ask the design owner for them
  (D1 of DSA-51). Until they arrive, both states draw the frame only, which falls short of the
  accessibility rule "loading, empty and error change the drawing, not only the color": the
  parent's text and the `error` event carry the difference. The tokens
  `image/illustration-light` and `image/illustration-dark` stay unconsumed until then, and the
  files, once they arrive, follow the asset delivery of P84 (embedded in the package, item 8).
- **`design.md` has no usage entry for the `image/*` tokens** (D2 of DSA-51); the component
  consumes them either way.
- **The loading state of the Validation and Docs pages is held by the demo frame**, which takes
  the address off the inner image of one piece so the image never arrives; the piece itself is
  untouched.

**Points for review.**

- **`xs` as the default size**, following Figma, and not `sm` as in P74.
- **The content state derived from `src`**, with the read-only `status` and the native `load`
  and `error` repeated on the host.
- **The clickable image as an inner native button**, opted in with `interactive`, and the veil
  only over a loaded image.
- **The sizes of the eye and of the spinner** by size, which the evidence does not map.
- **An invalid `ratio` renders nothing even on a square size**, which would ignore it.
- **The focus ring outside the frame**, an outline, and not a stroke over the photo: the change
  came from the code review of the pull request, where a photo of the ring color hid the ring.

**Source.** Board `nph-image` (`2573:66090`), frame `Documentação` (`2677:465`) and set
`2573:66089` of the Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 23/10/2026, with the
Figma UX QA and the textual audit approved. The names `ratio`, `alt`, `interactive` and
`disabled`, the derived state with `status` and the repeated events, the inner button, the veil
only over a loaded image, the sizes of the eye and the spinner and the invalid input rules are a
technical proposal of this implementation, approved with the plan by Elvys on 23/10/2026.

**Out of scope.** The illustrations (D1). A state forced by the parent, such as loading during an
upload without `src`. A loading timeout: the rule "do not leave loading without an end" belongs
to the consumer, and the error comes from the native `error`. `srcset`, `sizes`, lazy loading, a
caption and the preview the eye suggests. `nph-table`. The Usage section of the page (P70,
DSA-35), the page lists read from the Metadata (P71, DSA-34) and the accessibility gate (P72,
DSA-32).

**Status.** Anatomy and behavior accepted by Indiane on 23/10/2026. API and semantics are reviewed
in the pull request that brings them; the merge is the approval.

---

## P85 — `nph-input-otp`: API and semantics

**Decision.** `nph-input-otp` is a Web Component with **open Shadow DOM** (P01) and
`delegatesFocus`, CSS in its own file imported `?inline`, as in `nph-icon`. It has no slot, no
`::part`, no color property and no own event. Anatomy only through semantic tokens. It is
**associated with forms** in the pattern of P80 (`nph-input`), and it follows the contract with
the field of P83 (`nph-field`); this decision lists only what is its own. Invalid input renders
nothing and emits `console.error` only in development, one per cause — the rule of P21, adopted
here by its own decision, as in P66, P68, P73 and P76. The names follow P64.

1. **One native input, cells that only draw.** The shadow root holds one native
   `<input type="text">`, transparent and laid over the row of cells, with
   `autocomplete="one-time-code"`, `maxlength` equal to `length`, `inputmode="text"` (`"numeric"`
   with `numeric`, item 10) and `autocapitalize`, `autocorrect` and `spellcheck` off. The cells are `aria-hidden` and draw the
   characters of `value`. The board says that the name comes from the field and that "the digit
   is only the value": one input gives one name, one value and one Tab stop, and leaves paste
   and the code the browser offers to the input itself. One input per cell was discarded: it
   gives one name per cell, a code offered by the browser lands only in the first cell, and
   paste and Backspace across cells become code of the piece.

2. **Properties.** The Figma property names are in Portuguese and the code API is in English
   (P64). The mapping below is a technical proposal of this implementation; `length` and
   `masked` follow the names of PrimeNG `InputOtp`, the source of names already used in P68.

   | Figma | API |
   |---|---|
   | `digitos` (6 or 4) | `length`, Number, 6 (default) or 4, reflected |
   | `size` | `size`, `default` (default) or `large`, reflected |
   | `state=erro` | `invalid`, Boolean, reflected; `aria-invalid` on the input |
   | `state=disabled` | `disabled`, Boolean, reflected; a disabled `<fieldset>` does the same |
   | `ocultar dígito` (on the cell) | `masked`, Boolean, reflected, on the host |
   | not in the board *(D2 of DSA-41, DSA-115)* | `numeric`, Boolean, reflected, on the host |
   | `dígito` and `mostrar dígito` (on the cell) | not API: the character comes from `value`, and a cell is empty while the code does not reach it |
   | the code | `value`, String |
   | the name and the description from the field | `label` and `description`, String (P83) |
   | the obligation from the field | `required`, Boolean, reflected; `aria-required` on the input, with no constraint validation |
   | the form entry | `name`, String, reflected |

   `masked` sits on the host because the cells are not public in code: without it, a code typed
   in a public place, which the board shows, could not be hidden (D3 of DSA-41, accepted by
   Indiane on 23/11/2026). `form` and `labels` are read-only getters, as in P80.

3. **Characters, typing and paste.** The field keeps only ASCII letters and digits, with the case
   as typed: the board says that the field takes a number or a letter, as behavior. Any other
   character typed is refused in `beforeinput`, before the browser replaces a selection with it,
   so the code is not touched and the `input` of that keystroke does not reach the consumer. As in P80, the host takes the value in an `input` listener of its
   own, registered first and in capture, so the value and the form data are settled before any
   listener of the consumer runs, in capture or in bubbling. A paste is cleaned, cut at `length` and **replaces the whole
   value**; a paste with no letter or digit changes nothing. The paste is the browser's own: the
   field does not touch the `paste` event, keeps the whole text from the `beforeinput`
   (`insertFromPaste`, Input Events) and replaces the value in its `input` listener. So a paste
   canceled by any means, in capture or in bubbling (`preventDefault()`, `onpaste` returning
   `false`, `returnValue`, or the `beforeinput` canceled), leaves the field alone, and a listener
   that moves the focus sends the paste there, as in a native input. The caret is the native one:
   focus puts it on the next empty cell (the browser would select the whole code, and the
   selection is not drawn), a click on a cell puts it on that cell or at the end of the code,
   and the arrows, Home, End and Backspace are the native ones. The **active cell** is the one
   at the caret, the last one when the code is full; it is the only cell with the focus look.

4. **Value.** The `value` attribute is the initial value and the value of `form.reset()`; the
   property is the current value. Once the person or the code changes the value, a new `value`
   attribute no longer replaces it. A value set from code with other characters or longer than
   `length` is cleaned, cut and reported with `console.warn` in development. A shorter `length`
   cuts the current value, and the value at focus with it, so the cut fires no `change`; the cut
   applies whenever `length` is valid, also while `size` is not.

5. **Form (P80).** `static formAssociated` and `ElementInternals`: `setFormValue` at once on every
   change (typing, paste, setting `value`, reset, restore), and `null` while `length` or `size`
   is invalid and the field draws nothing,
   `formResetCallback` back to the attribute, `formStateRestoreCallback`, and
   `formDisabledCallback`, read by `:host(:disabled)`; the inner input reads a disabled
   `<fieldset>` around the host by itself (except inside its first `<legend>`), as in P80, so
   enabling the host or the field again always enables the input. `name` reflects, because the form data
   reads the attribute of the host. There is no validity: neither `required` nor the length
   become a constraint, because the evidence has none, and the error sentence belongs to the
   field. **Enter submits the form** by the rule of P80: the default button of the form is
   clicked, or `requestSubmit()` runs when there is none; a disabled default button stops it; and
   it is decided at the end of the propagation, so a consumer that cancels Enter keeps the form.
   `name` is `null` by default, as in P80, so the host carries no empty `name` attribute.

6. **Events.** The native ones, as the contract of the field fixes (P83, and the exception to the
   reasoning of P73 recorded in P80): the `input` of the inner input crosses the shadow root with
   the host as its target, and the host fires `change` (bubbles, not composed) when the person
   leaves the field or presses Enter with a value different from the one at focus. Setting
   `value` or a reset moves that value at focus, so they never cause a `change`. A paste fires
   one `input`, with `inputType` `insertFromPaste`. Setting `value` from code fires nothing.
   Nothing enters `HTMLElementEventMap`.

7. **Name and description.** A label associated with the host names the inner input first,
   through `ariaLabelledByElements` from `internals.labels`; without one, `label` becomes the
   `aria-label` of the input. As in P80, the host looks for the name again after the first frame,
   on focus, when `label` changes and when a label of its root is added, removed or pointed
   elsewhere (a `MutationObserver` on the root, filtered to `for` and `id`). `description` goes
   into an inner element hidden by clipping
   (`clip-path`), never by `display: none`, referenced by `aria-describedby`. The test reads both
   from the real accessibility tree of Chromium. With no name, the field renders and warns once
   in development: the label may arrive after the first draw.

8. **States.** Hover paints every cell border `color/input-hover`, because the field is one
   target; the active cell takes `focus/border` and a `box-shadow` halo of `focus/ring-width` in
   `focus/halo`, outside the cell and out of the layout, whose outer radius equals
   `focus/radius-control`; `invalid` paints every border `status/error`, and the active cell's
   halo `focus/halo-error`; `disabled` takes `color/muted` and `state/disabled-opacity` on the
   whole field and wins over `invalid`, with no `aria-invalid`. The board does not name the hover
   border, the halo width, the opacity token or which of disabled and error wins: the piece
   follows `nph-input` (DSA-16, D3 to D5); Indiane confirmed it on 30/11/2026 (D1 of DSA-41).

9. **Invalid input.** The piece draws nothing and emits one `console.error` per cause, only in
   development, when `length` is not 4 or 6 and when `size` is not `default` or `large`. The
   check runs again only when `length` or `size` changes.

10. **Digits only (D2 of DSA-41).** *(Added on 23/11/2026, applied in DSA-115.)* `numeric` restricts
    the field to digits: each cell takes only 0 to 9, a typed character that is not a digit is
    refused in `beforeinput`, a pasted or offered code keeps only its digits, and the inner input
    carries `inputmode="numeric"`, so a phone shows the numeric keyboard. Without it, the field
    keeps letters and digits with `inputmode="text"`, as before. A value set from code or by the
    `value` attribute is cleaned by the same rule, whatever the order of the attributes, and
    turning `numeric` on cleans the code already typed; the cut fires no `change`. Turning it off
    keeps what is there. GOV.UK uses `inputmode="numeric"` for a security code and shadcn has a
    digits-only mode for codes.

**Written literals, and why.** `transparent` (the input draws no text, caret, background or
selection), `absolute`, `inset: 0` and `100%` (the input covers the row of cells, and the
description stays inside the field, so a long text adds no scroll), `:not([hidden])` (an author
`display` would win over `hidden`), zeros in
`box-shadow` (the halo is a spread) and `inset(50%)` in `clip-path` (the description is hidden by
clipping). None is a visual value.

**Known limits.**

- **`masked` is visual only.** The input stays `type="text"`, so a screen reader reads the code.
  `type="password"` was discarded: password managers would offer to save the code.
- **iOS zoom.** The input uses `text/code`, 14 px, and iOS Safari zooms a field under 16 px on
  focus. No token was created or bent to avoid it.
- **`one-time-code` in a shadow root.** That iOS offers a code received by SMS to an input inside
  a shadow root is **to be confirmed on a device**, not a guarantee. The WebOTP API is out.
- **Forced colors and right-to-left** are not treated, as in the other form pieces.

**Points for review.**

- **The examples inside the `nph-field`.** Two of the three required examples of the board sit in
  the `nph-field` (DSA-28). Elvys decided on 22/10/2026, after DSA-33 D2, that they could wait for
  it; DSA-28 was merged first (PR #105), so both are on the page with the real field, and the test
  reads the name and the description the field writes from the accessibility tree of Chromium.
- **The resend action.** The board puts a ghost `nph-button` with the label in `color/link` and
  underlined below the field. The `nph-button` has no color property and no `::part`, and a
  link-looking button is out of its scope (P68). Indiane decided on 23/11/2026 (D4 of DSA-41,
  as recommended): no new look. The resend is an action on the same screen, so it is a common
  ghost `nph-button`, with no link color and no underline, below the field and disabled during
  the countdown. The Docs page shows it, with the countdown. The `nph-button` gains no link look.
  The row of `color/link` in `design.md` still names this action: it is token documentation,
  which comes from Figma.
- **Only digits.** The board makes letters and numbers behavior, so a phone shows the text
  keyboard. Indiane decided on 23/11/2026 (D2 of DSA-41, as recommended) that a mode that takes
  digits only, with the numeric keyboard, is wanted: `numeric`, item 10.

**Source.** Board `nph-input-otp` (`1633:122`, set `1633:120`, cell set `1633:29`) of the Figma
file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 16/10/2026, with the Figma UX QA and the textual
audit approved. The single input, the names `length`, `size`, `invalid`, `disabled`, `masked`,
`numeric`, `required`, `name`, `value`, `label` and `description`, the character rule, the paste rule, the
caret rule, the form behavior and the invalid input rule are a technical proposal of this
implementation, reviewed with the plan on 22/10/2026.

**Out of scope.** A separator between groups of cells, `readonly`,
a placeholder, constraint validation, the WebOTP API, the resend action inside the field, the Usage section of the
page (P70, DSA-35), the page lists read from the Metadata (P71, DSA-34) and the accessibility gate
(P72, DSA-32).

**Status.** Anatomy and behavior accepted by Indiane on 16/10/2026; D2 to D4 of DSA-41 answered
on 23/11/2026 and applied in DSA-115; D1 is still open with her and does not block. API and semantics are reviewed in the pull request that brings them;
the merge is the approval.

---

## P93 — `nph-textarea`: API and semantics

**Decision.** `nph-textarea` is a Web Component with **open Shadow DOM** (P01) and
`delegatesFocus`, CSS in its own file imported `?inline`, as in `nph-input`. It is a form
control: it copies the form shape of P80 and takes the field–control contract of P83. Anatomy
only through semantic tokens. It has no `::part`, no `nph-*` event, no color property and no
size. The names follow P64.

1. **Properties.** The Figma properties are `state`, `texto do valor`, `texto do placeholder`,
   `rodapé` and `texto do contador`. The mapping below is a technical proposal of this
   implementation.

   | Figma | API |
   |---|---|
   | `state` `default`, `hover`, `foco`, `erro-foco` | not a property: the resting look, the pointer and the focus |
   | `state` `erro` | `invalid`, reflected |
   | `state` `disabled` | `disabled`, reflected |
   | `state` `leitura` | `readOnly` (attribute `readonly`), reflected |
   | `texto do valor` | `value` |
   | `texto do placeholder` | `placeholder` |
   | `rodapé` | not a property: on when there is a `counter` or an element in the `actions` slot |
   | `texto do contador` | `counter` |
   | the footer actions | the named slot `actions` |

   The form side is `name` (reflected) and `required` (reflected), and the field contract is
   `label` and `description`, as in P80.

2. **The form shape of P80, with two divergences.** Value (the `value` attribute as the
   default, the property as the current value, the dirty flag), form association, reset,
   history restore, disabled `<fieldset>` with its first legend, validity mirrored from the inner
   field, name by reference to the associated labels or `label`, `description` in a clipped
   element, the native `input` and the `change` fired again by the host, and no event when code
   sets `value` — all as P80 describes them, with no shared helper (P83, item 5). The value keeps
   its line breaks. The two divergences:
   1. **Enter writes a new line.** It does not submit the form, so the Enter rule of P80 item 2
      does not apply, and the piece has no `keydown` of its own.
   2. **`readonly` exists.** P80 left a read-only state out of `nph-input` (it came in on
      30/11/2026, DSA-131, drawn as this one); the evidence gives
      `state=leitura` here. `readonly` is the native one of the inner `<textarea>`: the field is
      focusable and selectable, stays in the form data and is out of validation, as the native
      one. It draws no hover, no error look and no `aria-invalid`, because the evidence says
      `leitura` "does not change on hover and has no error". The precedence is `disabled` over
      `readonly` over `invalid`.

3. **The counter is text.** `counter` is shown as it comes, such as `0/280`, as the `counter` of
   `nph-field` (P83): the piece counts nothing and does not know the format or the language of
   the count. The consumer writes it on `input`. There is no native `maxlength`, which would
   block typing; the evidence says a passed limit is warned with `state=erro` and the field
   message, "without blocking the typing". A text that is empty or only spaces turns it off. It
   is not part of the accessible description, as the support-line counter of P83. Discarded: a
   soft `maxlength` with a generated `{length}/{max}`, which invents a format and a language in
   the piece.

4. **The footer.** The actions are instances the consumer chooses (`nph-button`, `ghost` and
   `solid`, `size=default`), so they enter through the named slot `actions`, the only slot of the
   piece. There is no `footer` property: the footer is drawn when there is a counter or an action,
   inside the box, `space/stack` below the text — the bottom padding of the field is part of that
   distance — with the counter at the start and the actions at the end, `space/inline` apart. In
   `readonly`, the footer is not drawn even with content (the "Do not" of the evidence), and one
   `console.warn` in development says why, not repeated while it lasts. When the piece is
   disabled — by its attribute or by a fieldset — it writes `disabled` on each slotted element
   that has the property and gives back only what it turned on, also when the element leaves the
   slot: the additive rule of P83. As in `nph-field`, the owner and the forced `disabled` are
   shared by every instance, so an action moved to another textarea belongs to the new one, and a
   custom element defined after the render is synchronized when it upgrades.

5. **Growth and scroll.** The inner `<textarea>` is the scroll area: `box-sizing: border-box`,
   `min-block-size: layout/textarea-min-height`, `max-block-size: layout/textarea-max-height`,
   `overflow-y: auto` and `resize: none` (no handle). It grows with the text through
   `field-sizing: content`. The box draws the border and does not clip, so the focus halo, drawn
   on `.control::after` as in `nph-input`, stays outside the clipping, as the evidence asks.
   Discarded for v1: measuring `scrollHeight` in JavaScript on every `input`.

6. **Measures the evidence does not give.** The padding is `space/control-padding` on the sides,
   as `nph-input`, and `space/inline` at the top and bottom: 76 = 3 × 20 (`text/body-md`) + 2 × 8,
   which is what the `use` of `layout/textarea-min-height` describes, "room for the text lines
   plus the padding of the field". The default width is `layout/input-width`, with no minimum; the
   parent stretches it, as `nph-field` does. These are D-1 and D-4 of DSA-38.

7. **No invalid input that draws nothing.** The piece has no enumerated property, so the P21
   rule has no case here and there is no `data-nph-rendered`. A field with no accessible name and
   a footer in `readonly` render and warn once each in development.

**Known limits.**

- **`field-sizing` is recent.** A browser without it keeps the field at
  `layout/textarea-min-height` and scrolls inside: the text is never cut and the field never
  passes the maximum, but it does not grow.
- **Forced colors and right-to-left are not treated yet**, as in P80.
- **A disabled action fades twice.** The piece is at `state/disabled-opacity` and each
  `nph-button` it disables takes its own disabled opacity, so the action reads fainter than the
  field. P83 avoided that sum in `nph-field`; here the evidence asks for both the faded piece and
  the disabled actions, and the sum waits for Indiane (D-5 of DSA-38).

**Points for review.**

- **The two divergences from P80**: Enter writes a line, and `readonly` exists.
- **`counter` as a text**, with no count and no `maxlength`.
- **The `actions` slot and no `footer` property**, the footer on by its content.
- **`field-sizing: content`** for the growth, and its limit.
- **The padding and the width** (D-1, D-4), the focus in `readonly` (D-2), the arrangement of
  the footer (D-3) and the opacity of a disabled action (D-5). D-2 was answered on 30/11/2026
  (DSA-38 D-2): the field shows its focus in `readonly`, as the code does.

**Source.** Frame `nph-textarea` (`1632:24`), documentation `1922:642` and set `1632:22` of the
Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 16/10/2026, with the Figma UX QA and the
textual audit approved. The mapping of the properties, the `actions` slot, `counter` as a text,
the readonly rules, the growth through `field-sizing` and the padding are a technical proposal of
this implementation, approved with the plan by Elvys on 23/10/2026.

**Out of scope.** A resize handle, `rows`, `maxlength`, `minlength`, `autocomplete`, a size and
motion. The count of characters, which belongs to the consumer. The Usage section of the page
(P70, DSA-35), the page lists read from the Metadata (P71, DSA-34) and the accessibility gate
(P72, DSA-32).

**Status.** Anatomy and behavior accepted by Indiane on 16/10/2026. API and semantics are reviewed

---

## P91 — `nph-select` and `nph-option`: API and semantics

**Decision.** `nph-select` is a Web Component with **open Shadow DOM** (P01), CSS in its own file
imported `?inline`, form-associated in the pattern of `nph-input` (P80) and a control of the field
contract (P83). Its options are `nph-option`, a second Web Component with open Shadow DOM, children
of the select in the light DOM, as `<option>` is a child of `<select>`. Neither has a `::part`, an
`nph-*` event or a color property. Anatomy only through semantic tokens. Invalid input renders
nothing and emits `console.error` only in development, one per cause — the rule of P21, adopted
here as in P80. The names follow P64.

1. **Two tags, two folders.** The option is shared: the list of `nph-combobox` (DSA-46) and of
   `nph-multi-combobox` (DSA-31) reuse it. It lives in `src/components/nph-option/`, with its own
   sheet (`fichas/nph-option.md`) and its own package entry, because the build
   (`vite.config.lib.ts`), the manifest and `test:package` take one definition per folder, and
   P03 makes the tag the folder name. The public `@iatec/nephos/nph-option` entry is forced by
   that packaging, not a choice of API: the option never stands alone, and importing
   `nph-select` registers it. It has no Docs page of its own; its reading page is the one of
   `nph-select`, and its Validation is the `Option` story there.

2. **Properties of the select.** The Figma properties are `size`, `state`, `início`, `conteúdo`
   and `ícone início`.

   | Figma | API |
   |---|---|
   | `size` | `size`: `default` (default) or `large`, reflected |
   | `state` `erro` | `invalid`, boolean, reflected (P83) |
   | `state` `disabled` | `disabled`, boolean, reflected; a disabled `<fieldset>` disables it too |
   | `state` `hover`, `foco`, `aberto`, `erro-foco` | not properties: CSS and `open` |
   | `aberto` | `open`, boolean, reflected |
   | `início` | `start`: `none` (default), `icon` or `avatar` |
   | `ícone início` | `icon`: a core name of `nph-icon`, default `globe` |
   | `conteúdo` | not a property: the placeholder with no choice, the chosen option with one |
   | the placeholder text | `placeholder` |
   | the value | `value` (P80) |
   | the form | `name` (reflected) and `required` (reflected) |
   | the field contract (P83) | `label` and `description`, text never visible |

3. **Properties of the option.** The Figma properties of `nph-select / opção` are `state`,
   `início`, `marcador`, `ícone`, `rótulo`, `texto secundário` and `secundário`.

   | Figma | API |
   |---|---|
   | `rótulo` | the text of the default slot |
   | `texto secundário` and `secundário` | `secondary`; empty turns it off |
   | `início` | `start`: `none` (default), `icon`, `avatar` or `dot` |
   | `ícone` | `icon`: a core name, default `globe`, with `start="icon"` |
   | the photo of the avatar | `src`, with `start="avatar"`; empty is the empty avatar |
   | the color of the dot | `status`: `neutral`, `info`, `warning`, `success`, `error` or `help`; absent, the text color (D6) |
   | `state` `disabled` | `disabled`, boolean, reflected |
   | `state` `selecionada` | `selected`, written by the owning list, not reflected |
   | `state` `hover` | `active`, written by the owning list, not reflected: the option the pointer or the keyboard is on (D5) |
   | the value | `value`, reflected; without the attribute, the label text with its white space collapsed, as in `<option>` |
   | `marcador` | always `marca` here; `checkbox` belongs to `nph-multi-combobox` (DSA-31) *(Amended by P96: `marker`, `check` by default or `checkbox`, reflected; the multi-combobox sets `checkbox` on its options)* |

   `start` is explicit and not derived from `icon`, `src` or `status`: the empty avatar and the
   dot with no state have no attribute that would reveal them. The option takes the role `option`,
   `aria-selected` and `aria-disabled` through `ElementInternals`, so it writes no attribute on its
   own host, and shows `selected` and `active` through `CustomStateSet` (`:state()`). The owning
   list learns that a property of an option changed through the exported symbol
   `NPH_OPTION_CHANGED`: a list implements a method under that symbol. The symbol is an export of
   the option module, for the lists that own options; the method is marked `@internal`, so it stays
   out of the manifest and is not API of the select. The text and the attributes of the options
   reach the list through a `MutationObserver`.

4. **The value.** The value follows P80: the `value` attribute is the default and the value of
   `form.reset()`, the property is the current value, and a dirty flag stops the attribute from
   applying. The chosen option is the first `nph-option` with valid input whose `value` equals
   the current value; an option with invalid input is never the chosen one.
   The value is kept until such an option arrives, so a framework may render the options after the
   value; with no option of that value, the trigger shows the placeholder and the form data leaves
   the entry out, as a radio group with nothing checked. `<nph-option selected>` is not an
   attribute and not the default of the reset: the default is the `value` attribute of the select.
   `required` with no choice, or with a chosen option of empty value, is `valueMissing`, as in the
   native select. Its message is the browser's, read from a `<select required>` that is never
   connected, so the piece does not know the language (P80). The anchor of the validity is the
   trigger. Enter does not submit the form: in a select-only combobox, Enter opens and chooses, as
   in the native `<select>`.

5. **Events.** The piece has no inner `<input>`, so the host fires `input` (`bubbles`, `composed`)
   and then `change` (`bubbles`) — P83, item 1 — only when the person chooses an option of a
   different value. The form data and the validity are up to date when they run. Choosing the
   option already chosen, Escape, Tab, a click outside, `value` and `open` set from code fire
   nothing. Opening and closing fire no event, as the `open` of the tooltip (P65, P77).

6. **The trigger and the keyboard.** The trigger is a `div` with role `combobox`, `tabindex="0"`,
   `aria-haspopup="listbox"`, `aria-expanded` and `aria-controls`, in the shadow root, with
   `delegatesFocus`: the select-only combobox pattern of the APG. The focus never leaves it; the
   active option is pointed to by `ariaActiveDescendantElement`, an element reference from the
   shadow root to an option of the outer light DOM, which is valid as the `ariaLabelledByElements`
   of P80. The keys are those of the APG: closed, Enter, Space, ArrowDown, ArrowUp and Alt+ArrowDown
   open on the chosen option, or on the first; Home and End open on the first and the last; a
   printable character opens on the option that starts with it. Open, the arrows move without
   wrapping; Home, End, PageUp and PageDown (ten options) jump; typing within 500 ms builds one
   search, and the same character typed again cycles through the options that start with it;
   Enter, Space and Alt+ArrowUp choose and close; Escape closes without choosing and stops there,
   so a dialog around the select stays open. **Tab closes without choosing**, and the focus moves
   on: the APG suggests that Tab chooses the active option, but a Tab that only passes through
   must not change the value or fire `change`. Disabled options and options with invalid input
   are skipped and cannot be chosen. The focus look shows on `:focus-visible` and while the list is
   open: a select has no caret to show where the focus is, as the input has.

7. **The list.** The list is internal: a `popover="manual"` in the shadow root, with role
   `listbox` and the slot of the options, in the top layer as the balloon of `nph-tooltip` (P77),
   with no `z-index` and no clipping by an ancestor. JavaScript places it `space/inline-tight`
   below the trigger (D1), with the width of the trigger, and follows the trigger on scroll —
   also inside shadow roots — and resize. When it does not fit below and fits above, it turns up,
   `space/inline-tight` above the trigger (D-2 of DSA-29, open). It fades in and slides
   `space/inline-tight` into place with `motion/enter-*`, and leaves with `motion/exit-*`; it leaves
   the top layer when the exit ends; with reduced motion, only the opacity moves (D2), in
   `motion/reduced-duration` (100 ms, the rule of `design.md` 2g, as in `nph-tooltip`). A click
   during the exit chooses nothing: the list is already closed. The
   maximum height `layout/max-list-height` is on an inner box that scrolls, with the border outside
   it (D9); the active option scrolls into view without scrolling the page. A press outside the
   select, and the focus leaving it, close the list without choosing. A disabled select, one with
   invalid input or one with no option to choose does not open, also when `open` is set.

8. **Name and description.** As P80: the labels associated with the host name the trigger and the
   list by element reference; without one, `label` is their `aria-label`; with no name at all, the
   select renders and warns once in development, after the first frame. `description` sits in a
   clipped element referenced by `aria-describedby`. `static nphFieldRole` is absent: the select is
   a single control (P83).

9. **Invalid input.** On the select: a `size` outside the two, a `start` outside the three or an
   `icon` outside the core renders nothing, takes no space, leaves `data-nph-rendered` out,
   contributes nothing to the form and emits one `console.error` per cause. The magnifying glass
   as `icon` renders and emits one `console.warn` in development: search belongs to
   `nph-combobox`. On the option: a `start` outside the four, a `status` outside the six or an
   `icon` outside the core renders nothing and emits one `console.error` per cause.

**Known limits.**

- **The list does not shrink.** When it fits neither below nor above, it takes the side with
  more room and is held inside the window, over the trigger if needed.
- **An option outside a select** draws its looks but has no list around it; only the Validation
  and Docs pages do that, to show the option states side by side.
- **Forced colors and right-to-left** are not treated yet, as in P80.

**Points for review.**

- **The option as a second tag in a folder of its own**, forced by the packaging.
- **The symbol `NPH_OPTION_CHANGED`** as the contract between an option and its list, for
  `nph-combobox` and `nph-multi-combobox` to take.
- **Tab closes without choosing**, against the APG suggestion.
- **No choice leaves the entry out of the form data.**
- **The message of `valueMissing` from a disconnected native select.**
- **The list turns up near the bottom of the window** (D-2 of DSA-29, open with Indiane).

**Source.** Frame `nph-select` (`1357:160`), documentation `1452:448`, set `1357:115`, option
`1357:136` and list `1357:137` of the Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on
14/10/2026, with the Figma UX QA and the textual audit approved, and D1 to D9 answered on
19/10/2026. The names `start`, `icon`, `open`, `secondary`, `status`, `selected` and `active`, the
second tag, the owner symbol, the value model, the events, the keyboard, the turned-up list and
the invalid input rules are a technical proposal of this implementation, approved with the plan
by Elvys on 23/10/2026.

**Out of scope.** Search, groups and multiple choice (`nph-combobox`, DSA-46;
`nph-multi-combobox`, DSA-31). The checkbox marker of the option *(brought by P96)*. A width property: the width is
`layout/input-width`. The Usage section of the page (P70, DSA-35), the page lists read from the
Metadata (P71, DSA-34) and the accessibility gate (P72, DSA-32).

**Status.** Anatomy and behavior accepted by Indiane on 14/10/2026. API and semantics are reviewed
in the pull request that brings them; the merge is the approval.

---

## P94 — `nph-slider`: API and semantics

**Decision.** `nph-slider` is a Web Component with **open Shadow DOM** (P01) and
`delegatesFocus`, CSS in its own file imported `?inline`, as in `nph-icon`. It has no slot, no
`::part`, no `nph-*` event and no color property. Anatomy only through semantic tokens. It is a
form control: it takes the form pattern of P80 and the field contract of P83, recording here only
what changes. Invalid input renders nothing and emits `console.error` only in development, one
per cause — the rule of P21, adopted here by its own decision, as in P66, P68, P80 and P90. The
names follow P64.

1. **Properties.** The Figma set has `orientacao`, `tipo` and `state`, and five Booleans for the
   optional parts. The mapping below is a technical proposal of this implementation.

   | Figma | API |
   |---|---|
   | `orientacao` | `orientation`: `horizontal` (default) or `vertical`, reflected: the internal CSS selects the parts by it |
   | `tipo` `simples`, `intervalo` | `mode`: `single` (default) or `range`, reflected. Not `type`, which in a form control is the native type |
   | `state` `erro` | `invalid`, Boolean, reflected: the `status/error` border and `aria-invalid` on each thumb |
   | `state` `disabled` | `disabled`, Boolean, reflected |
   | `state` `hover`, `foco`, `erro-foco` | not properties: interaction, drawn by the CSS and by the balloon |
   | `rótulo e valor` | `text`: the visible text of the `nph-label`, with the current value beside it. Empty turns the part off |
   | `mínimo e máximo` | `limits`, Boolean |
   | `marcas` | `marks`, Boolean: one label per step, from `min` to `max` (D4) |
   | `campo` | `inputs`, Boolean: one `nph-input` in `single`, one at each end in `range` |
   | `menos e mais` | `steppers`, Boolean, with `decrease-label` and `increase-label` as the accessible names of the buttons |
   | the value, the limits and the step (not properties in Figma) | `value` (`single`), `start` and `end` (`range`); `min` (0), `max` (100) and `step` (1) |
   | the name of each thumb in `intervalo` | `start-label` and `end-label` |
   | the field contract (P83) | `label`, `description`, `invalid`, `required` and `disabled` |
   | the form | `name`, reflected |

   `text` is a separate property from `label` because `label` is, in every form control, the
   accessible name in text that is never visible (P80, P83); the visible label of the slider is a
   part of its anatomy, off inside `nph-field`.

2. **Each thumb is an element of its own with `role="slider"`.** The value balloon is an
   `nph-tooltip` (evidence), and the tooltip attaches only to an element that receives focus and
   sits by the box of that element (P77). A native `<input type="range">` receives focus as the
   whole track, so its balloon would sit in the middle of the track and never follow the value; a
   native range the size of the thumb, moved to the value, would lose the hover of the tooltip.
   The thumb is the focusable element, the balloon sits above it, and a new value re-renders the
   tooltip, which places the balloon again. The keyboard, the pointer and the ARIA values are the
   piece's own, after the slider pattern of the WAI-ARIA Authoring Practices:
   - each thumb has `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext` (the
     number as the balloon shows it) and `aria-orientation`. In `range`, each thumb stops at the
     other, and its `aria-valuemin` or `aria-valuemax` is the value of the other thumb;
   - the arrows move one `step` (Right and Up raise); Page Up and Page Down move a tenth of the
     scale, rounded to the step and never less than one step; Home and End go to the bounds;
   - a press on the track or on a thumb moves the thumb (the nearest one, in `range`) to that
     point, focuses it and follows the drag, with the pointer captured by the track. The track
     lets the page scroll across it on touch;
   - every value is rounded to the step and kept inside the scale, as the native range does; the
     highest value is the last step at or below `max`;
   - the balloon opens by the rules of the tooltip (hover and keyboard focus) and stays open while
     a thumb is dragged; the slider turns it on and off only for the drag. It is not drawn when the
     slider is disabled.

   The touch target is a circle of `control/height-large` around the drawn thumb, a
   pseudo-element; the focus halo is another, outside the border.

3. **Values and form.** As in P80, the `value`, `start` and `end` attributes are the defaults and
   the values of `form.reset()`; the properties are the current values; the attributes apply
   only while the person has not moved the slider and setting a property has not made it dirty.
   The default of `value` is the middle of the scale, as the native range; `start` and `end`
   start at the ends. `single` contributes `name=value`; `range` contributes two entries under
   the same name, start and end, through a `FormData`, and its restore state is the text
   `"start end"`. A slider always has a value, so it has no validity and blocks no submission;
   `required` exists only because `nph-field` writes it (P83), has no effect and does not become
   `aria-required`, which `slider` does not support. A disabled `<fieldset>` disables it, except
   in its first `<legend>`, as P80 reads it.

4. **Events.** The native `input` and `change`, with no inner native control behind them: the
   host fires `input` (bubbles, composed) and then `change` (bubbles), as the browser does for a
   range. A key and a click on minus or plus fire both; a drag fires `input` at each new value and
   `change` on release, only when the value changed. The `input` of an inner `nph-input` (the
   person typing) stops inside the slider; the field applies the number on Enter, which the slider
   handles because the inner field has no form in its root, and on its `change` (leaving it), rounded and kept inside the bounds of its thumb, and a text that is not a number
   goes back to the current value. Setting a value from code fires nothing.

5. **Accessible name and description.** As in P80: the labels associated with the host
   (`nph-label for`, a `label`, or `nph-field`), referenced through `ariaLabelledByElements`; then
   `label`; then `text`. In `single` the name goes on the thumb. In `range` it goes on an inner
   group (`role="group"`) around the two thumbs, and each thumb takes `start-label` or
   `end-label`. `description` is read as the description of each thumb, from a clipped span the
   thumbs reference; the balloon adds itself to the same description, repeating the value. A
   slider with no name renders and warns once in development; a `range` without `start-label` and
   `end-label` renders and warns once. The number is written with `Intl.NumberFormat` in the
   `lang` of the closest ancestor, with the digits of `min` and `step`; there is no unit, which
   belongs to the text of the label. `focus()` and a click on an associated label reach the first
   thumb, even when a field or the minus button comes before it: `focus()` is overridden, and the
   first thumb carries `autofocus`, the focus delegate of `delegatesFocus`, which takes no focus
   on page load from inside a shadow root. An inner field takes the name of the slider (in
   `single`, also the text of the associated labels, since it sits in another root) and its
   `description`. The names are synced after every render, so a new `label`, `text` or mode
   renames the thumbs at once.

6. **Parts and composition.** The parts beside the track, from left to right:
   `[start field] [minus] [minimum] track [maximum] [plus] [end field]` (D1); in `single`, the
   only field is at the end. They sit at `space/inline` from each other and from the track. A
   field shares the line with the track, one part for the field and three for the track (D5): the
   evidence gives it no width of its own. In the vertical orientation the track takes
   `layout/input-width` of height (D3), the maximum is at the top and the minimum at the bottom,
   and only `text` and `limits` exist. Minus and plus are
   icon-only `nph-button` (`secondary`, `ghost`, `default`, `minus` and `plus`), named by
   `decrease-label` and `increase-label` and shown in their built-in tooltip (P86), and move by
   one step the thumb used last, the start one by default (D2). `nph-label` has no Shadow DOM
   (P62.1), so the slider adopts its CSS in its shadow root, as `nph-field` does.

7. **Disabled.** The whole slider at `state/disabled-opacity`, once: the thumbs leave the Tab
   order and take `aria-disabled`, the balloon is not drawn, keys, the pointer and the buttons do
   nothing, and the look of the error goes away. The inner `nph-input` and `nph-button` become
   `inert` and are not disabled, so they keep `state=default`, as the evidence draws them, and do
   not fade a second time; an inert button opens no tooltip.

8. **Invalid input.** An `orientation` or a `mode` outside its values, a `min` that is not below
   `max`, and a `step` that is not a positive number render nothing, with one `console.error` per
   cause. `marks`, `inputs` or `steppers` in the vertical orientation, `steppers` without its two
   names, and `marks` on a scale of more than 100 steps, are not drawn, with one error each; the
   rest renders. The limit of 100 marks keeps the labels readable and the render from blocking
   the page; it does not change the step. `limits` with `marks`, and
   `text` inside `nph-field`, render and warn once (the Do not list of the evidence).

**What is not decided here and stays as a known limit.** Forced colors and right-to-left, as in
every piece. Moving the value by the swipe gesture of a mobile screen reader depends on the
browser sending the arrow keys to an ARIA `slider`. A unit or a custom format for the number, a
vertical length of its own and a width of its own for the field are not in v1.

**Points for review.**
- **The thumbs as ARIA sliders, not native ranges**, so the balloon can follow the value (item
  2).
- **`mode` and `text`**, and not `type` and a second meaning for `label` (item 1).
- **Two entries under the same name in `range`** (item 3).
- **The balloon repeats the value in the description**, already given by `aria-valuetext`
  (item 5).
- **The inner field and buttons inert, not disabled, when the slider is disabled** (item 7).
- **D1 to D5** were defaults of this implementation, provisional until Indiane answered them: the
  order of the side parts, the thumb that minus and plus move in `range`, the vertical length,
  one mark per step and the width of the field. DSA-39 D2 was answered on 23/11/2026 (accepted: the
  thumb used or focused last) and D1, D3, D4 and D5 on 26/11/2026, all as recommended.

**Source.** Board `nph-slider` (`1636:46`), frame `Documentação` (`1925:642`) and set `1636:44`
of the Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 15/10/2026, with the Figma UX QA and
the textual audit approved. The names, the ARIA thumbs, the form entries, the events, the
precedence of the name, the inert inner parts and the invalid input rules are a technical
proposal of this implementation, approved with the plan by Elvys on 23/10/2026.

**Out of scope.** A progress bar, which is not operated. A size property. A tooltip of its own.
More than two thumbs. The Usage section of the page (P70, DSA-35), the page lists read from the
Metadata (P71, DSA-34) and the accessibility gate (P72, DSA-32).

**Status.** Anatomy and behavior accepted by Indiane on 15/10/2026. API and semantics are reviewed
in the pull request that brings them; the merge is the approval.

---

## P92 — `nph-dropdown-menu`: API and semantics

**Technical conflict.** The accepted board (`1365:118`) gives the menu, the item and its parts,
with their tokens, and leaves "opening, closing and keyboard" to code. The item, the group label,
the separator and the profile header are parts of one Figma component; the package takes one
custom element definition per folder (`vite.config.lib.ts`, `scripts/test-package.mjs`, P91).

**Decision.**

1. **One tag; the item is data.** The menu is the only element. Its items, group labels and
   separators are entries of `items`, and the profile header is `header`; everything is drawn in
   the shadow root of the menu, so every ARIA reference stays in one root. Unlike `nph-option`,
   which three lists share (P91), the item is used only by this menu (evidence, Relations), so it
   gets no folder, no package entry and no tag of its own.
2. **API: six properties, one event.**

   | Property | Role |
   |---|---|
   | `for` | String, reflected. The `id` of the element that opens the menu, looked up in the **same root**, as `nph-tooltip` (P77). The menu writes `aria-haspopup="menu"` (only when absent) and `aria-expanded` on it |
   | `open` | Boolean, reflected. The state; the menu turns it on and off, and the consumer may set it |
   | `items` | Property only. The entries: an item (`value`, `text`, and optionally `description`, `icon`, `avatar`, `severity`, `selection`, `switch`, `checked`, `shortcut`, `count`, `tag`, `submenu`, `disabled`, `loading`), a `label` and a `separator` |
   | `header` | Property only. `{ name, status, src }` or `null` (the Figma `cabeçalho`) |
   | `size` | `default` or `compact`, reflected. The Figma `tamanho` of the item, set on the whole menu: a dense list is dense as a whole, and the evidence has no case of mixed sizes |
   | `label` | The accessible name of the menu; empty, the trigger names it |

   The event `nph-item-select` bubbles and is not composed, with `detail: { value, checked }`:
   `checked` is the new state of a single choice, a multiple choice or a switch, and `null` on a
   common item. It fires only when the person activates an item, also on a single choice that was
   already checked. After an activation, the menu replaces `items` with a new list carrying the new
   `checked`; the objects of the consumer are never changed.
3. **Groups.** A `label` opens a group and names it; a `separator` closes it; items before the first
   label, or after a separator with no label, form a group with no name. A group with no item is
   dropped and its separator goes to the next group. Single choice is exclusive inside its group.
4. **Semantics.** The panel is a `popover="manual"` (top layer, as P77 and P91). Inside, a
   `role="menu"`; every group is a `role="group"`, labelled by its label when it has one (the
   `nph-separator` is hidden from the accessibility tree, so the group carries the split); the profile header sits
   outside the menu, as informative text. A common item is `menuitem`, a single choice
   `menuitemradio`, a multiple choice and a switch `menuitemcheckbox`, with `aria-checked`. The name
   of an item is its text (`aria-labelledby`); `aria-describedby` lists the description, the tag,
   the counter and the shortcut, in that order. The inner `nph-checkbox` and `nph-switch` are
   `inert`: the item carries role, state and focus, so there is no interactive element inside
   another, and a press on the box or the track activates the item. They never take `disabled`:
   the item already paints `state/disabled-opacity` on the row.
5. **Keyboard and pointer.** The menu button pattern of the APG. On the trigger, a click toggles;
   Enter and Space (as its click) and ↓ open on the first item, ↑ on the last. In the menu, the
   focus moves between the items (each `tabindex="-1"`): ↓ and ↑ with wrap, Home, End, and a typed
   character to the next item that starts with it. Enter and Space activate, Space also right after a
   typed character. A common item and a
   single choice close the menu and give the focus back to the trigger; a multiple choice and a
   switch keep it open. A disabled or loading item takes the focus and does not activate (APG). Esc,
   listened to on the document in the capture phase only while open, closes, gives the focus back
   when it was in the menu and stops the key, so a dialog around does not close with it (P77 item
   4). Tab and Shift+Tab close the menu and move on from the trigger, wherever the menu sits in the DOM:
   the focus goes back to the trigger before the default action. A press outside the menu and its trigger closes it
   without moving the focus; a press on the trigger while open closes it, and does not open it again.
   Hover only paints (D-6). A trigger that is disabled, `aria-disabled` or an `nph-button` in `loading`
   opens nothing, by click or by key; a press on it still closes an open menu, except on an `nph-button`
   that went into `loading` while the menu was open (see the known limits).
6. **Placement and motion.** `space/inline-tight` below the trigger (D-1, as the list of
   `nph-select`), aligned to its start edge (or to its end edge, by `align`, DSA-111); it turns up when it does not fit below and fits above,
   never leaves the window and follows the trigger on scroll and resize, also a trigger set by `for` while
   open, and its own size: content that changes while open places it again. `layout/input-width` is the
   preferred width: a narrower window, or a larger font, holds the panel inside it. Only a menu taller
   than the room scrolls inside. `open` set before the trigger exists waits for the lookup. Opening fades in and slides `space/inline-tight` on `motion/enter-*`,
   closing on `motion/exit-*`, as the list of `nph-select` (D-2); under reduced motion, opacity only
   on `motion/reduced-duration`.
7. **Solid icon on hover.** On the hover of a `default` item, the start icon and the submenu arrow
   swap to their solid twin in `dropdown/item-hover-icon-foreground` (rule of 21/10/2026); two
   `nph-icon` per place, the CSS shows one, as P88. The destructive item keeps its light icon in
   `color/destructive-on-surface`.
8. **Loading.** The `nph-spinner` sm takes the end of the item, in place of shortcut, counter, tag,
   switch, arrow and check; the item is `aria-busy`.
9. **Invalid input** follows P21: `for` empty or matching no element in the same root after one
   frame, no valid item, and a `size` outside the two draw nothing and emit `console.error` in
   development. An invalid entry (no `value`, no `text`, an unknown `severity` or `selection`, a
   switch with a selection, a submenu with a switch or a selection) is left out, one error per cause.

**Amendment (DSA-111, 26/11/2026): the `align` of the panel.** The `nph-split-button` (DSA-109) opens its
menu on the end edge of the group, which is the end edge of its arrow, and item 9 of its approval (Indiane,
23/11/2026) asked the menu for an end alignment, as the `align` of `nph-popover` (P111). The menu gains a
seventh property, `align`: `start` (default) or `end`, reflected, naming the edge of the trigger the panel
lines up with. The edges are logical: in a right-to-left page the start is the right and the end is the
left. Only the horizontal edge changes; the rest of item 6 holds (4 px below, turning up when it does not
fit below and fits above, held inside the window, following the trigger on scroll and resize). Unlike the
popover, `center` is not offered: no accepted drawing centers a menu under its trigger, and an alignment
without a use is not added (the code owner's choice, left open by the task). A value outside the two draws
nothing and emits `console.error` in development, one per cause (item 9). Every menu that does not set it
stays as it was. No token is created.

**Known limits.**

- **The inner box and track and the hover of the item** *(D-3 of DSA-45, answered by Indiane on
  23/11/2026 and applied in DSA-115)*. `nph-checkbox` and `nph-switch` hover only through `:hover`
  in their own shadow root, and the item draws them `inert`, so without a way the box border would
  lose contrast on the item background (WCAG 1.4.11 asks 3:1 for the parts that show the state of a
  control). Both pieces gain `hover`, a reflected Boolean that draws the same look as their own
  `:hover` from outside: the box border in `color/input-hover` and `state/hover-opacity` when
  checked or indeterminate; the track fill in `color/input-hover` off and `color/primary-hover`
  on. It reads the tokens each piece already reads, creates none, moves no state and fires nothing,
  and `disabled`, focus and `invalid` still win over it. The menu turns it on in the piece of the
  item under the pointer, on `pointermove`, and off on `pointerout` and when it closes; a disabled
  or loading item and a touch pointer never turn it on.
- **`aria-haspopup` and `aria-expanded` on an `nph-button`** sit on its host and do not reach its
  inner `<button>`, which has the focus. With a native `<button>` as the trigger they work.
- **A trigger that changes its `id`, or moves, after the lookup** is not followed; setting `for`
  again looks it up.
- **The focus halo is cut by 1 px on the sides when the panel scrolls**: the border and the halo
  reach 5 px outside the row and the panel padding is 4. The halo is decorative.
- **Opened by a mouse click, the first item has the focus but does not show it.** That is the
  `:focus-visible` behavior of Chromium, which the tests prove; other engines may differ.
- **Forced colors and right-to-left** are not treated yet, as in P80.
- **An `nph-button` that goes into `loading` while the menu is open** does not close it by a press:
  the button blocks its own click before the menu hears it. Esc, Tab and a press outside still close
  it. Follow-up: close on the `pointerdown` of an inactive trigger (last Copilot round of PR #118).
- **A trigger clipped by a scrolling ancestor**, while its box is still inside the window, keeps the
  menu drawn next to it: the visibility check reads the window only. Follow-up: hide or close the
  panel when the trigger has no visible intersection with its clipping ancestors (last Copilot round
  of PR #118).
- **The accessibility gate (P72) leaves out `label-content-name-mismatch`** in the stories that show
  a shortcut, a counter, a description or a tag: axe wants the visible text of the item inside its
  name, and Understanding WCAG 2.5.3 counts those four as supplementary text, outside the label.
  The exception is recorded in `nph-dropdown-menu.demo.ts`; decided by Elvys on 27/10/2026
  (DSA-32).

**Points for review.**

- **The item as data**, not as a tag.
- **`size` on the menu**, not on the item.
- **The event `nph-item-select`**, and that it fires again on a checked single choice.
- **`inert` on the inner pieces.**

**Source.** Board `nph-dropdown-menu` (`1365:118`), documentation `2365:3685`, menu `1365:63`, item
set `1365:57` and parts `1365:58`, `1365:60` and `2359:47364` of the Figma file `DS-IA-NEPHOS 5.0`,
accepted by Indiane on 21/10/2026 with the Figma UX QA and the textual audit approved, and the solid
icon rule of the same day. The names, the data model, the event, the keyboard, the placement and the
invalid input rules are a technical proposal of this implementation, approved with the plan by Elvys
on 23/10/2026.

**Out of scope.** A nested menu (the submenu item draws the arrow and activates as a common item). An
item with a link. A context menu. The Usage section of the page (P70, DSA-35), the page lists read
from the Metadata (P71, DSA-34) and the accessibility gate (P72, DSA-32).

**Status.** Anatomy and behavior accepted by Indiane on 21/10/2026. API and semantics are reviewed in
the pull request that brings them; the merge is the approval.

---

## P97 — `nph-table`: API and semantics

**Decision.** `nph-table` is a Web Component with **open Shadow DOM** (P01), CSS in its own file
imported `?inline`. Its data comes by property and it draws a native `<table>` in its own shadow
root. It has no `::part` and no color property. Anatomy only through semantic tokens. Invalid
input renders nothing, or leaves out the part that is invalid, and emits `console.error` only in
development, one per cause — the rule of P21, adopted here by its own decision, as in P66, P74
and P90. The names follow P64.

1. **One tag, data by property.** The Figma parts — header, cell, composite cell, footer, empty
   body, chevron, tree cell and expanded item — are inner parts, not tags. The build, the
   manifest and `test:package` take one definition per component folder (P91, item 1), and a
   tag per part would make each one a public piece. So the table takes `columns`, `rows` and
   `footer` as properties (`attribute: false`) and draws `thead`, `tbody` and `tfoot` with `th`
   and `scope` in its shadow root: the native table semantics, and every reference between parts
   (`aria-labelledby`, `aria-describedby`, `aria-controls`, the `for` of the tooltip) in one
   root. In plain HTML the consumer fills them by JavaScript, as `.value` on many controls; Lit,
   Vue, Angular and React 19 pass properties. The alternatives were a table of the consumer in
   the light DOM, styled from outside — a second exception to P01, which P62.1 says is not a
   precedent — and child tags per part, which change `test:package` and the list of pieces.

2. **Properties.** The Figma properties of the set are `size`, `moldura`, `cabeçalho fixo` and
   `foco`; of the cell, `conteúdo`, `estado`, `grade` and `alinhamento`; and the caption options
   `legenda`, `descrição` and `total`.

   | Figma | API |
   |---|---|
   | `size` | `size`: `default` (default) or `large`, reflected |
   | `moldura` | `framed`, boolean, reflected |
   | `cabeçalho fixo` | `sticky-header` (`stickyHeader`), boolean, reflected |
   | `foco` | not a property: the `:focus-visible` of the scroll area |
   | `estado` `faixa` | `striped`, boolean, reflected, on the table |
   | `estado` `hover` | not a property: the `:hover` of the row |
   | `grade` | `grid`, boolean, reflected, on the table |
   | `alinhamento` | `align` of the column: `start` (default) or `end` |
   | `legenda`, `texto da legenda` | `caption` |
   | `descrição`, `texto da descrição` | `description` |
   | `total` | `total` |
   | `conteúdo` | the `type` of a composite cell (item 4) |
   | the name of a table without a caption | `label` |
   | what the dash is read as | `no-value-label` (`noValueLabel`) |
   | the empty body | `empty-heading` and `empty-description`, passed to the `nph-empty` |
   | the main action of the caption | the slot `action`, at `table/caption-action-gap` |

   The stripe and the grid are of the whole table: in Figma they are states of the cell, but a
   table with the stripe on some rows only, or the grid on some cells only, has no case in the
   evidence. The stripe counts only the rows of data, by a class the render sets; an expanded item
   does not shift it. `align` takes the logical `start` and `end`, which match `text-align` and the
   reading direction, and not `left` and `right`.

3. **Columns and the two-level header.** A column is `{ key, header, align?, group?, width? }`.
   `key` is unique and finds the cell in each row and the value in `footer`. `end` aligns the
   column, its header and its footer to the end, with tabular figures (`design.md`: a number in a
   table is `tnum`). Neighbor columns with the same `group` get the group title above them, a
   `th` with `scope="colgroup"` over a `colgroup` of those columns, in the same header piece; the
   other columns take both header rows. `width` is the content width of the column, a CSS length
   given in use (the evidence: the column width is set in use).

4. **Cells.** A row is `{ key, cells, detail?, children?, open?, loading?, toggleLabel? }`, and
   `cells` maps a column key to a cell. A string or a number is text. `null`, `undefined` or an
   empty string is the no-value dash, `—`, hidden from the screen reader, with `no-value-label`
   read in its place: the piece never leaves a cell empty. An object with `type` is a composite
   cell:

   | `conteúdo` | `type` | Piece |
   |---|---|---|
   | `duas linhas` | `text` with `secondary` | the second line in `table/muted-foreground` |
   | `pessoa` | `person` | `nph-avatar` md, decorative, with the name beside it |
   | `selo` | `badge` | `nph-badge` light, with `severity` |
   | `ícone e texto` | `icon-text` | `nph-icon` of the core |
   | `miniatura` | `thumbnail` | `nph-image` sm |
   | `link` | `link` | `<a>` underlined in `table/link-foreground`; only an `http`, `https`, `mailto` or `tel` address, a path or a fragment |
   | `texto cortado` | `truncated` | the focusable cell and an `nph-tooltip` (below) |
   | `status` | `status` | `circle-check` or `circle-xmark` in `table/status-*-icon`, with the name |
   | `botão` | `button` | `nph-button` secondary solid compact |
   | `ações` | `actions` | Edit (`pen-to-square`) and more (`ellipsis-vertical`), icon-only `nph-button` secondary ghost default |
   | `ações mistas` | `mixed-actions` | written Edit and more, `nph-button` secondary solid compact |
   | `avaliação` | `rating` | one solid `star` in `table/rating-foreground` and the score |
   | `carregando` | `loading` | `nph-skeleton` line; the cell carries `aria-busy="true"` while it loads |

   The names of the icon-only buttons and of the chevron come per row from the data
   (`editLabel`, `moreLabel`, `toggleLabel`), already localized: the piece does not know the
   language. The icons of the cell take `table/icon-size`, bridged to the `icon/size-sm` that
   `nph-icon` reads. The thumbnail and the photo of the expanded item take
   `table/thumbnail-size`, `table/thumbnail-size-large`, `table/thumbnail-radius` and
   `table/muted-background` **through** `nph-image` `sm` and `lg`: their tokens are the same
   aliases (`image/size-sm`, `image/size-lg`, `radius/inner`, `color/muted`), so the table does
   not consume those four directly, and the border of the photo is a rule of `nph-image` itself
   (P90). The truncated text is cut with an ellipsis at the column `width`; the cell takes
   `tabindex="0"` and an `nph-tooltip` with the whole text and `relation="name"` (P77). The text in
   the DOM is already the whole text, so the name does not change and is read once. The `secondary`
   of the icon-only actions is a reading of the evidence, which says only ghost and light compact.

5. **Expanding row and tree.** A row with `detail` (`name`, `description`, `src`, `alt`,
   `values` with `label` and `value`, `badge`) opens the expanded item in a row under it, a cell
   that spans the table: the photo `nph-image` lg, the name, the description, each value with its
   label on top (`dl`), and an `nph-badge` light. When any row has a `detail`, a first column holds
   the chevron (the part `corpo`); its header is an empty cell (the part `cabeçalho`) and a row
   without detail keeps it empty (the part `recuo`). A row with `children` opens the next level of
   a tree, up to three levels; its chevron sits in the first cell, each level indents by
   `table/expand-indent` plus `table/cell-gap`, and a row without children keeps the space of the
   chevron, so the text aligns. The chevron is the icon-only `nph-button` secondary ghost compact,
   `chevron-right` when closed and `chevron-down` when open, named by `toggleLabel`; `loading` on
   the row makes it the `loading` button, whose click does not reach the table. `open` on the row
   is the state. A click on the chevron replaces `rows` with a new list in which only that row has
   the new `open` — the object of the consumer is not changed — and fires `nph-row-toggle`, so
   `rows` is always the state, as the `items` of `nph-dropdown-menu` (P92).
   The rows are drawn keyed by `key`, and the cells by the column `key`, so a row or a cell keeps
   its elements, and the focus on its buttons, when rows or columns come in or leave before it, as
   when the children of a level arrive.

6. **Name, focus and scroll.** The caption, when there is one, sits above the table at
   `table/stack-gap`, with the title, the description up to `table/caption-max-width`, the total
   as an `nph-badge` secondary and the slot `action`. The caption title names the table
   (`aria-labelledby`) and the description describes it (`aria-describedby`): "the caption is the
   title of the table". A native `<caption>` was discarded: it would sit inside the scroll area and
   the frame, and the name would add the description and the total. Without a caption, `label` is
   `aria-label`; with neither, the table renders and warns once in development, as P80 does for a
   name that can arrive later. The table sits in a scroll area that scrolls both ways, up to
   `table/max-width`; with `sticky-header` it stops at `table/body-max-height`. While it overflows,
   measured with a `ResizeObserver`, the area takes `tabindex="0"`, `role="region"` and the name
   of the table, so the keyboard can scroll it; when it fits, it is not a stop of the Tab order. The
   scroll area and the truncated text take the ring `focus/border` in `table/focus-ring-width`
   (the evidence); the chevron, the buttons and the more keep the focus of their own piece. The
   scrollbar takes `table/scrollbar-*` through `::-webkit-scrollbar`, and only the colors where
   that is not supported, as `src/styles/scrollbar.css`.

7. **Fixed header and borders.** The table uses `border-collapse: separate` with no spacing, and
   draws the row divider on the cells: with collapsed borders the line of a sticky header does not
   stay. With `sticky-header`, the `thead` sticks to the top of the scroll area over the body
   (`z-index: 1`), and its cells draw the line `table/sticky-divider-*` as a `box-shadow` in place
   of their divider. A cell boundary at a fractional pixel leaves a seam between two cell
   backgrounds; every cell after the first casts its own background a hairline
   (`table/border-width`) to its inline start, so a row reads as one band in both schemes.

8. **Events.** `nph-row-action` (`{ row, action }`) when the person activates a button of a cell:
   `action` is the one of a `button` cell, or `edit` and `more` of the actions. `nph-row-toggle`
   (`{ row, open }`) when the person opens or closes a row. Both bubble, are not composed, are
   declared in `HTMLElementEventMap` with keys of their own (no other piece declares them), and
   code never fires them. The link navigates as a link. The more fires `nph-row-action` with `more`;
   wiring the `nph-dropdown-menu` (P92), merged while this decision was in review, is a follow-up.

9. **Invalid input.** A `size` outside the two, no column, a column without `key` or `header`, a
   repeated `key` or an `align` outside the two renders nothing, takes no space, leaves
   `data-nph-rendered` out and emits one `console.error` per cause. A row without `key` or with a
   repeated one, with both `detail` and `children`, with children at the third level, a row that
   opens without `toggleLabel`, a detail without `name` or with a badge severity outside the list
   is left out, with its descendants, and shapes nothing: the chevron column and the tree come
   from the valid rows only, closed levels included. A cell with a `type` outside the list or without the fields it needs (text, `href`,
   `action`, the button names), with a badge severity, a status or an icon outside the lists, or a
   link whose `href`, parsed as the browser parses it, takes another protocol (`javascript:`,
   `data:`), is drawn blank. No row and no `empty-heading` draws the body blank. Each cause is reported once per
   instance. A no-value cell without `no-value-label` and a truncated cell in a column without
   `width` render and warn once in development.

**Known limits.**

- **The open state of the chevron is on the host of its `nph-button`.** `aria-expanded` and
  `aria-controls` are written on the `nph-button` element, but the focus is on its inner native
  button, which `nph-button` does not let carry them (the same limit as the trigger of
  `nph-dropdown-menu`, P92). A screen reader may not announce open or closed until `nph-button`
  passes them on; the chevron icon and the row that appears carry the change. Follow-up in
  `nph-button`.
- **`aria-level` on a row outside a `treegrid`.** ARIA 1.2 gives `aria-level` to a row inside a
  `treegrid`; the table is not an interactive grid (the evidence: it reads, it does not operate),
  so the level is written on the `<tr>` and its support by screen readers varies. The
  accessibility gate (P72) flags it; the stories that draw a tree carry an exception decided by
  Elvys on 27/10/2026 (DSA-32), and the move to `role="treegrid"` with the APG keyboard is
  DSA-56. *Annotation of 28/10/2026:* P101 (DSA-56) makes the table that draws a tree a
  `treegrid`, so `aria-level` is on a row of a `treegrid`, and the exception is gone from the
  stories. In the tree, the row also carries `aria-expanded`; the next limit stays for the
  expanding row of a flat table.
- **The category content** of the cell is listed in the evidence but not described (D1 of
  DSA-49): there is no `category` type yet. The required example of items grouped by category
  shows the groups as the first level of the tree, open, with the total in the footer.
- **Typography the evidence does not name** (D2): the caption title takes `text/heading-sm`, the
  description `text/body-md` in `table/caption-foreground`, the second line and the labels of the
  expanded item `text/body-sm`. The header and the footer are `text/heading-xs` (the evidence) and
  the cell `text/body-md` (`design.md`).
- **The thumbnail without a photo** shows the empty frame of `nph-image`, not the `image` icon,
  which is not in the core (D3).
- **Glyphs and emphasis** chosen until the design owner answers: `pen-to-square` for Edit (D4),
  `circle-check` and `circle-xmark` for the status (D5), one solid star (D6), the total in the
  default `solid` emphasis (D7).
- **`design.md` has no usage entry for the `table/*` tokens** (D8); the component consumes them
  either way.
- **The fixed header** stops the scroll area, header included, at `table/body-max-height`.
- **A truncated cell in the first column of a number tree.** In a tree whose first column has
  `align: 'end'`, a `truncated` cell keeps its text next to the chevron when the cell has room
  to spare: the rule that sends the value to the end takes the last child of the tree cell,
  which there is the tooltip and not the text. Found in the sixth Copilot review of the pull
  request; the fix (the margin on the second child) is a follow-up.
- **Forced colors and right-to-left** are not treated yet, as in P80.

**Points for review.**

- **Data by property and one tag**, forced by the packaging.
- **`striped` and `grid` on the table**, not per cell.
- **`start` and `end`** in place of the Figma `esquerda` and `direita`.
- **`secondary` as the severity** of the ghost and solid buttons of the actions and of the chevron.
- **The slot `action`**, the first slot of the wave, justified by `table/caption-action-gap`.
- **The scroll area as a region only while it overflows.**
- **`aria-level` on a row outside a `treegrid`**, and `aria-expanded` on the host of the chevron.
  *Annotation of 28/10/2026:* the level is now on a row of a `treegrid` (P101).
- **`rows` replaced on open**, so the state lives in the data.
- **The hairline cover against the seam between cell backgrounds.**

**Source.** Board `nph-table` (`1370:113`), frame `Documentação` (`2584:66651`) and the parts
`1370:19`, `1370:20`, `2425:1032`, `2425:1033`, `2425:1046`, `2571:66334`, `2571:66335` and
`2571:66336` of the Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 23/10/2026, with the
Figma UX QA and the textual audit approved; the fixed-header line on `color/border` decided on
25/10/2026. The data by property, the names, the cell types, the events, the caption as the name,
the scroll region, the open state in `rows` and the invalid input rules are a technical proposal
of this implementation, approved with the plan by Elvys on 26/10/2026.

**Out of scope.** Sorting, selection, filtering and pagination (`nph-data-table`). The menu of the
more (a follow-up with the `nph-dropdown-menu`, P92). The category content (D1). An interactive grid (`treegrid` with
arrow keys) — *annotation of 28/10/2026:* P101 brings it for the tree only. Virtual scrolling. A free slot in the cell. The Usage section of the page (P70,
DSA-35), the page lists read from the Metadata (P71, DSA-34) and the accessibility gate (P72,
DSA-32).

**Status.** Anatomy and behavior accepted by Indiane on 23/10/2026. API and semantics are reviewed
in the pull request that brings them; the merge is the approval.

---

## P95 — `nph-combobox`: API and semantics

**Technical conflict.** The accepted board (`1359:142`) gives the field, the clear button, the
divider, the arrow area, the seven states of the list and the shortcuts footer, and leaves
filtering, keyboard, form value, events, the positioning of the list and the text of the clear
button to code. Two points of it cannot be met with the option model of P91, where the options are
`nph-option` children of the owner in the light DOM:

- the `busca` list draws the typed stretch of each option in `text/highlight-weight` and the rest
  in `color/muted-foreground`. The label of `nph-option` is the text of its slot, owned by the
  consumer; a substring of it can only be styled by changing the consumer's DOM or the option, and
  the CSS Custom Highlight API does not take `font-weight`;
- the `carregando`, `criar` and `vazio` lists and the groups are states of a search the consumer
  usually answers from a server, as a list it replaces.

**Decision.** `nph-combobox` is a Web Component with **open Shadow DOM** (P01), CSS in its own
file imported `?inline`, form-associated in the pattern of `nph-input` (P80) and a control of the
field contract (P83). It has no `::part` and no color property. Anatomy only through semantic
tokens. Invalid input renders nothing and emits `console.error` only in development, one per
cause — the rule of P21, as in P80. The names follow P64.

1. **The options are data; each is drawn as an `nph-option`.** `options` takes the entries, as
   the `items` of `nph-dropdown-menu` (P92): an option `{ value, text, secondary, start, icon, src,
   status, disabled }`, a group label `{ type: 'label', text }` and a separator
   `{ type: 'separator' }`. The combobox draws each option as an `nph-option` in its own shadow
   root, with the typed stretch in a `match` span and the rest in `rest` spans as the slotted label;
   both spans live in the combobox's tree, so its CSS reaches them. The option is reused, not
   copied: start, dot, secondary text, the selected and the active looks are its own. An invalid
   entry is left out, with one error per cause; its `start`, `icon` and `status` follow
   `nph-option`.

2. **The list is a module another field takes.** `nph-combobox.list.ts` (with
   `nph-combobox.list.css`) exports the entry types, the search, the groups, the highlight, the
   drawing of an option, a group and the create row, and the style of the list, in the precedent
   of `nph-icon.icons.ts`. `nph-multi-combobox` (DSA-31, D2) imports it; the library build puts
   the shared code in `dist/shared/`. It is not a tag: the field that owns the list draws it.

3. **Properties.**

   | Figma | API |
   |---|---|
   | `size` | `size`: `default` (default) or `large`, reflected |
   | `state` `erro` | `invalid`, boolean, reflected (P83) |
   | `state` `disabled` | `disabled`, boolean, reflected; a disabled `<fieldset>` disables it too |
   | `state` `hover`, `foco`, `aberto`, `erro-foco`, `foco-limpar` | not properties: CSS and `open` |
   | `aberto` | `open`, boolean, reflected |
   | `início` | `start`: `search` (default, the magnifying glass), `icon` or `avatar` |
   | `ícone início` | `icon`: a core name of `nph-icon`, default `globe` |
   | `conteúdo` | not a property: the placeholder, the chosen option or the typed text (`query`) |
   | `valor` | the text of the chosen option; `value` is its value (P80, P91) |
   | `limpar` | `clearable`, with `clear-label` as the accessible name of the button |
   | list `resultados`, `busca`, `status`, `grupos` | `options` and the typed text |
   | list `carregando` | `loading`, with `loading-label` as the name of the `nph-spinner` |
   | list `criar` | `creatable`, with `create-label`, the words before the typed text |
   | list `vazio` | `empty-heading` and `empty-description`, the texts of the `nph-empty` |
   | list `atalhos` | the `shortcuts` slot |
   | the search | `filter`: `contains` (default) or `none`, the consumer filters |
   | the form | `name` (reflected), `required`, `placeholder`, `label` and `description` |

   `query` is the typed text; setting it from code writes it in the field and filters the list,
   and fires nothing. `clearable` without `clear-label`, `creatable` without `create-label` and
   `loading` without `loading-label` each emit one error, and the button and the row are not
   drawn.

4. **The value.** As P91: the `value` attribute is the default and the value of `form.reset()`,
   the property is the current value, and a dirty flag stops the attribute from applying. The
   chosen option is the first option with that value; the value is kept until such an option
   arrives. The text of the field is the text of the chosen option; the typed text is never the
   value — leaving the field without choosing gives it the chosen text again — except through the
   create row. With `filter="none"`, `options` holds the results of a search: when they leave
   the chosen option out, the choice stays in the form and in the field, without entering the
   results. The clear button leaves no choice, also when the list has an option of empty value;
   clearing that option fires `input` and `change`, because the choice went away. `required` with no choice is `valueMissing`, with the message of a disconnected
   native select (P91). Enter with the list closed submits the form, as `nph-input` (P80); with
   the list open, it chooses.

5. **The search.** `contains` keeps the options whose text contains the typed text with no
   difference of case or accent (the canonical decomposition without its marks, lower case); the
   first match is the highlighted stretch, mapped back to the original text. A group with no match
   goes away with its label; its line goes to the next group drawn. `none` keeps every option, so
   the consumer that searches a server filters `options` itself; the highlight shows in both.

6. **Events.** The host fires `input` (`bubbles`, `composed`) and then `change` (`bubbles`) only
   when the person changes the value: a choice of a different option, the clear button or the
   create row (P83, item 1). Typing does not change the value, so the native `input` of the inner
   field stops in the shadow root, and `nph-search` (`bubbles`, `composed`, `detail: { query }`)
   says the typed text changed, also when leaving the field clears it. `nph-create`
   (`bubbles`, `composed`, `detail: { text }`) fires when the person chooses the create row,
   before `input` and `change`; the value becomes the text, and the consumer adds the option.
   Setting `value`, `query` or `open` from code fires nothing; opening and closing fire nothing.
   Both keys are new in `HTMLElementEventMap` and collide with none (P76).

7. **The field and the keyboard.** The inner field is an `<input type="text" role="combobox">`
   with `aria-autocomplete="list"`, `aria-expanded` and `aria-controls`: the editable combobox
   with list autocomplete of the APG, with `delegatesFocus`. The focus never leaves it; the
   active option is pointed to by `aria-activedescendant` with an id, because the options live
   in the same shadow root. Typing opens the list, filters it and makes the first match active
   (D-5). Closed: ArrowDown and ArrowUp open on the chosen option, or on the first or the last;
   Alt+ArrowDown opens without moving; Escape clears the typed text (D-4). Open: the arrows move
   without wrapping; PageUp and PageDown move ten; Enter and Alt+ArrowUp choose and close; Escape
   closes and stops there, so a dialog around stays open; Tab closes without choosing (P91). Home
   and End stay in the text. A click on the field opens; on the arrow area, it opens and closes.

8. **The list.** The layer of P91 §7: a `popover="manual"` in the shadow root, `space/inline-tight`
   below the field, with its width, turned up when it does not fit below and fits above, following
   the field on scroll and resize, with the motion of P91. The maximum height
   `layout/max-list-height` is on the inner box that scrolls. The group label takes the look of the
   `nph-dropdown-menu` group label and the separator is the `nph-separator`, as in P92. The waiting
   and the empty lists sit in a `role="status"` region, so the person hears that the search found
   nothing (the announcement P84 leaves to the piece that receives the `nph-empty`). With nothing to
   show — no option, no spinner and no `empty-heading` — the list does not open.

9. **Name and description.** As P80 and P91: the labels associated with the host name the field and
   the listbox; without one, `label`; with no name at all, the combobox renders and warns once in
   development. `description` sits in a clipped element referenced by `aria-describedby`.
   `static nphFieldRole` is absent: a single control (P83).

**Pending decisions (Indiane), with the default the code follows.** D-1 the create row: an
`nph-option` with the `plus` icon, `create-label` and the typed text in quotes, highlighted. D-2 the
shortcuts footer: a slot the consumer fills, a `color/border` line above and `space/inline` around.
D-3 the rest of the text on the active option keeps `color/muted-foreground`. D-4 Escape with the list
closed clears the typed text. D-5 the first match is active while the person types.

**Known limits.**

- **The list does not shrink**, as in P91.
- **A label written decomposed**, a base letter followed by a combining mark (`Cafe` and U+0301
  instead of `Café`), can leave the mark outside the highlight: the match ends at the base letter,
  so the base and its accent take different weight and color. The precomposed form, the one
  applications usually send, is not affected. Follow-up: extend the end of the match over the
  combining marks that follow it, with a regression on decomposed text (Copilot, round 6 of
  PR #120).
- **The waiting and the empty boxes** take `space/inline` around the `nph-spinner` and the
  `nph-empty`; the evidence does not draw them.
- **Forced colors and right-to-left** are not treated yet, as in P80.
- **A long empty or waiting message scrolls inside `layout/max-list-height`** beside the listbox,
  not in it (DSA-32): only options go in a listbox. The keyboard reaches that scroll where the browser
  makes a scroll box with nothing focusable a Tab stop (Chromium and Firefox); Safari does not, and
  the field does not move it with the arrows. The same holds in `nph-multi-combobox`, which shares the
  list (P96).

**Points for review.**

- **The options as data**, against the light-DOM options of P91. The combobox does **not** implement
  `NPH_OPTION_CHANGED`: it owns the data, and the parent of each option is its own listbox, so the
  symbol P91 left "for `nph-combobox` to take" has no use here.
- **The list as a module**, not as a tag.
- **The events `nph-search` and `nph-create`**, and the native `input` stopped in the shadow root.
- **`query` settable from code.**
- **Enter submits the form with the list closed**, as `nph-input`, unlike `nph-select`.

**Source.** Board `nph-combobox` (`1359:142`), documentation `1766:2400`, set `1359:115`, list
`1359:141` and option `1357:136` of the Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on
14/10/2026, with the Figma UX QA and the textual audit approved. The data model, the list module, the
names, the search, the events, the keyboard and the invalid input rules are a technical proposal of
this implementation, approved with the plan by Elvys on 23/10/2026.

**Out of scope.** Several options (`nph-multi-combobox`, DSA-31). A width property: the width is
`layout/input-width`. A new token. The Usage section of the page (P70, DSA-35), the page lists read
from the Metadata (P71, DSA-34) and the accessibility gate (P72, DSA-32).

**Status.** Anatomy and behavior accepted by Indiane on 14/10/2026. API and semantics are reviewed in
the pull request that brings them; the merge is the approval.

---

## P96 — `nph-multi-combobox`: API and semantics

**Technical conflict.** The accepted board (`1467:25660`) gives the field, the chip with its states,
the counter and the list, and leaves keyboard, form value, events and the text read by the remove
button to code. Three points need a decision of their own:

- the value is a list, and the form patterns of P80, P91 and P95 hold a single value, with the
  `value` attribute as the default;
- the list is the `nph-combobox` list (D2), with each option in `marcador=checkbox`, which P91 left
  to this task: `nph-option` has only the check;
- the remove buttons come before the text field in the shadow root, so the focus delegate of the
  host is the first remove button, not the text.

**Decision.** `nph-multi-combobox` is a Web Component with **open Shadow DOM** (P01), CSS in its
own file imported `?inline`, form-associated in the pattern of `nph-input` (P80) and a control of
the field contract (P83). It has no `::part`, no slot and no color property. Anatomy only through
semantic tokens. Invalid input renders nothing and emits `console.error` only in development — the
rule of P21, as in P80. The names follow P64.

1. **The list is the `nph-combobox` list (P95, D2).** The field takes `nph-combobox.list.ts` and
   its style: the entries of `options`, the search, the groups, the highlight and the empty state.
   It does not take `filter`, `loading`, `creatable` or the `shortcuts` slot: the board draws the
   `resultados`, `grupos` and `vazio` lists only, and the field accepts no text outside the list.

2. **The `checkbox` marker (amends P91).** `nph-option` gets `marker`, reflected: `check` (default,
   nothing changes for `nph-select` and `nph-combobox`) or `checkbox`. With `checkbox`, an
   `nph-checkbox` sits at the start of the option, before its own start (D-1, as the multiple choice
   of `nph-dropdown-menu`, P92), checked while the option is selected; the option takes no selected
   background and no check (evidence, Relations). The box is `inert` and hidden from the screen
   reader, named by the label text so that it renders (P81): the option keeps the role and
   `aria-selected`. A `marker` outside the two is invalid input of the option. The list module
   passes an optional `marker` per row.

3. **The chip is internal.** Each chosen option is a chip drawn in the shadow root of the field,
   not a tag and not a piece (evidence: "not a public piece"): a pill in `color/primary-surface`,
   the label in `text/label-sm` on one line with an ellipsis and a maximum width of the field (D3),
   and a native `<button>` that removes the option, a 24 × 24 target named by `remove-label` and
   the text of the option ("Remove Brazil"). With `chip-icon`, the chip shows the icon of its option
   (an option with `start: 'icon'`, its icon or `globe`, as the list draws it), or `tag` for an
   option with no icon (D-3). The chips follow the order of the choice and wrap; the field grows.

4. **Properties.**

   | Figma | API |
   |---|---|
   | `size` | `size`: `default` (default) or `large`, reflected; only the minimum height changes |
   | `state` `erro` | `invalid`, boolean, reflected (P83) |
   | `state` `disabled` | `disabled`, boolean, reflected; a disabled `<fieldset>` disables it too |
   | `state` `hover`, `foco`, `erro-foco` | not properties: CSS and `open` |
   | `conteúdo` `placeholder`, `itens`, `digitando`, `várias linhas` | not properties: derived from the value and the typed text (`query`) |
   | `conteúdo` `contador` | `counter`, boolean, reflected, with `subject`, the subject of the field (D1) |
   | chip `ícone início` and `⮑ ícone` | `chip-icon`, boolean, on the field |
   | the text read by the remove button | `remove-label`, the word before the option |
   | list `vazio` | `empty-heading` and `empty-description`, the texts of the `nph-empty` |
   | the form | `name` (reflected), `required`, `placeholder`, `label` and `description` |

   Chips without `remove-label` draw no remove button, and `counter` without `subject` draws the
   counter alone, each with one error. A `size` outside the two draws nothing.

5. **The value is a list.** `value` is a property only: the chosen values, strings, each once, in
   the order the person chose them; reading it gives a copy. `defaultValue` is a property only and
   takes the role of the `value` attribute of P80: while the person has not changed the choice and
   code has not set `value`, setting it moves `value` too; after that, only `form.reset()` goes back
   to it. This is the first piece with a list as its value, and a list has no good attribute form
   (a separator would forbid values that contain it). A value with no option is kept until its
   option arrives (P91), with no chip and out of the form data.

6. **The form.** The form value is a `FormData` with one entry `name=value` per chosen option that
   has an option, as `<select multiple>`. A `FormData` form value is submitted with its own keys, not
   with the `name` of the host, so each entry takes the current `name`, and a change of `name` writes
   the value again; with no `name`, nothing is submitted. The saved state is the whole list of values,
   restored without events. `required` with nothing chosen is `valueMissing`, with the message of a
   disconnected native select (P91). Enter with the list closed submits the form (P80).

7. **Events.** The host fires `input` (`bubbles`, `composed`) and then `change` (`bubbles`) only when
   the person changes the choice: an option checked or unchecked in the list, or a chip removed (P83,
   item 1). Typing does not change the value, so the native `input` of the inner field stops in the
   shadow root. No `nph-*` event: with no search answered by the consumer, `nph-search` has no use.
   Setting `value`, `defaultValue`, `query` or `open` from code fires nothing.

8. **The field and the keyboard.** The inner field is an `<input type="text" role="combobox">` with
   `aria-autocomplete="list"`, `aria-expanded` and `aria-controls`; the listbox has
   `aria-multiselectable="true"`. Typing opens the list, filters it and makes the first match
   active. Closed: ArrowDown and ArrowUp open on the first or the last option; Alt+ArrowDown opens
   without moving; Escape clears the typed text. Open: the arrows move without wrapping; PageUp and
   PageDown move ten; **Enter checks or unchecks the active option and keeps the list open**, the
   typed text is cleared and the option stays active; Alt+ArrowUp and Escape close; Tab closes
   without choosing. A click on an option checks or unchecks it and keeps the list open. The remove
   buttons are native buttons in the Tab order, before the text; pressed from the keyboard (a click
   with no pointer count, `detail` 0), the focus goes to the remove button now in its place, or to
   the text after the last; pressed by the pointer, the focus goes to the text. With the list open,
   the active option is brought into view once the rows have drawn.

9. **The focus of the host goes to the text.** With `delegatesFocus`, the focus delegate of the
   shadow root is its first focusable element, the first remove button. `focus()` is overridden to
   focus the text, which is what `nph-field` calls on a click of its label, and a click on a label
   associated with the host is sent to the text by a listener on that label (the activation of a
   label runs the focusing steps, not `focus()`). A click inside the field, in a label that wraps
   it, keeps its own target, and so does a click on a link or another control inside the label, as
   on a native label. The listener is released when the field leaves the page or the label stops
   being associated, and set again when the field comes back. `autofocus` on the text would make it the focus delegate, but it also
   takes the focus of the page on load: not used.

10. **The list and the layer** are those of P95: a `popover="manual"` in the shadow root,
    `space/inline-tight` below the field, with its width, turned up when it does not fit below,
    following the field on scroll, on resize and when the chips make it grow. The inner box that
    scrolls takes `tabindex="-1"`, so a long list is not a Tab stop of its own (a scroller with no
    focusable child is keyboard-focusable in Chromium).

11. **Name and description.** As P80 and P95: the labels associated with the host name the text and
    the listbox; without one, `label`; with no name at all, the field renders and warns once in
    development. `description` sits in a clipped element referenced by `aria-describedby`.
    `static nphFieldRole` is absent: a single control (P83).

**Pending decisions (Indiane), with the default the code follows.** D-1 the checkbox at the start
of the option, before its own start. D-2 the counter mode with nothing chosen shows the
placeholder *(accepted by Indiane on 23/11/2026; D-1, D-3 and D-4 were answered on 26/11/2026, see DSA-31)*. D-3 a chip for an option with no icon shows `tag`. D-4 in the counter mode, the text
field sits after the counter, on the same line.

**Known limits.**

- **The list does not shrink**, as in P91.
- **The remove buttons are Tab stops**, one per chip, before the text: a field with many chips
  takes many presses of Tab to cross. The evidence asks for the button to take the focus.
- **In the counter mode the chips are not drawn**: an option is removed by unchecking it in the
  list.
- **The text cursor** takes the native caret in `color/foreground`; its width and height in the
  evidence (`border/width` by `icon/size-sm`) are not styleable.
- **Forced colors and right-to-left** are not treated yet, as in P80.

**Points for review.**

- **`value` and `defaultValue` as lists**, properties only, against the `value` attribute of P80.
- **The `checkbox` marker** as an amendment of P91, and the optional `marker` of the list module.
- **The chip as markup**, not a tag.
- **Enter keeps the list open**, unlike `nph-combobox`, where it chooses and closes.
- **`focus()` overridden and the label listener**, to keep the focus delegate on the text.
- **No Backspace that removes the last chip**: the evidence says the remove button is the way to
  remove an option without opening the list.

**Source.** Board `nph-multi-combobox` (`1467:25660`), set `1467:25652`, chip `1467:24879`, the
`nph-combobox` list `1359:141` and option `1357:136` of the Figma file `DS-IA-NEPHOS 5.0`,
accepted by Indiane on 15/10/2026, with the Figma UX QA and the textual audit approved; D1 to D3
answered by Indiane. The list value, the marker of the option, the names, the events, the keyboard,
the focus of the host and the invalid input rules are a technical proposal of this implementation,
with the plan approved by Elvys on 23/10/2026.

**Out of scope.** Free text and a create row (`nph-input`). A search answered by the consumer
(`filter`, `loading`). A width property: the width is `layout/multi-combobox-width`. An avatar in
the chip. A new token. The Usage section of the page (P70, DSA-35), the page lists read from the
Metadata (P71, DSA-34) and the accessibility gate (P72, DSA-32).

**Status.** Anatomy and behavior accepted by Indiane on 15/10/2026. API and semantics are reviewed in
the pull request that brings them; the merge is the approval.

---

## P98 — `nph-sidebar-item`, `nph-sidebar-subitem` and `nph-sidebar-rail-button`: API and semantics

**Technical conflict.** The accepted board (`1366:2`, documentation `2723:460`) gives three sets —
the first-level item (`2251:51271`), the second-level subitem (`2251:51312`) and the rail button
(`2251:51328`) — and leaves destination, current page and group opening to code. Four points need
a decision of their own:

- the task places the three pieces in `src/components/nph-sidebar-item/`, but the build
  (`vite.config.lib.ts`), the manifest and `test:package` take one definition per folder, and P03
  makes the tag the folder name (P91, item 1; P97, item 1);
- the Figma `type` mixes what the line is (a link or a group) with an optional part (the counter);
- more actions opens a menu from a button that lives in the shadow root of the item, which a menu
  outside it cannot reference by `for` (P77, "How it attaches");
- the item contains a link and a button that are siblings, and the clicks of the button, of its
  menu and of the balloon reach the host as composed clicks.

**Decision.** The three pieces are Web Components with **open Shadow DOM** (P01) and
`delegatesFocus`, CSS in their own file imported `?inline`. They have no `::part`, no slot and no
color property. Anatomy only through semantic tokens. Invalid input renders nothing and emits
`console.error` only in development, one per cause — the rule of P21, as in P68. A piece with no
label (and, on the rail button, no icon) is a mount: nothing, no error (P66). The names follow
P64.

1. **Three tags, three folders.** `nph-sidebar-item`, `nph-sidebar-subitem` and
   `nph-sidebar-rail-button` each have their folder, package entry and sheet, as `nph-option`
   (P91, item 1). The location the task gives is superseded by that packaging; the task text stays
   as recorded. The reading page and the Validation stories of the three live in the folder of
   `nph-sidebar-item`, as the `Option` story lives in `nph-select`.

2. **The item.** `type` is `link` (default) or `group`, reflected. A link is an `<a href>`; the
   current page is `active`, reflected, with `aria-current="page"`. `counter` is a whole number
   from zero up, in a pill after the label and read inside the name of the link; it exists only on
   a link, so the Figma `counter` type is a link with `counter`. A group is a native
   `<button type="button">` with `aria-expanded`, following `expanded`, reflected; the Figma
   `group-closed` and `group-open` are `group` with `expanded` off and on. A group has no `href`, no
   `counter` and is never `active` (evidence, Properties): each of those is invalid input. `icon`
   is a core name of `nph-icon` at `icon/size-md`, `light` at rest and `solid` when active or in an
   open group (AGENTS.md, Font Awesome rule); `label` is the visible text and the name.

3. **The event `nph-toggle`.** A click, Enter or Space on a group toggles `expanded` and fires
   `nph-toggle` on the host, bubbling, crossing the shadow root (`composed`), not cancelable, with
   `detail: { expanded }`. Setting `expanded` from code fires nothing, as `nph-change` of P73 and
   `nph-row-toggle` of P97. `nph-sidebar` shows or hides the subitems; the item does not own them.
   A link fires nothing of its own: the click is the native `click`.

4. **More actions.** `actions` (property only) takes the entries of `nph-dropdown-menu` (P92) and
   `actions-label` names the button; `actions` without `actions-label` is invalid input. The
   button is the icon-only `nph-button` ghost and compact with `ellipsis-vertical` (P86), with the
   default severity of `nph-button` (D-3), a sibling of the link, never inside it, at the end of
   the line. It is hidden by opacity at rest and shown on hover and on focus within the item, so
   Tab and Shift+Tab reach it; under `hover: none` it is not drawn (evidence: mouse and keyboard
   only). The `nph-dropdown-menu` lives in the shadow root of the item, `for` the button; its
   `nph-item-select`, which does not leave the shadow root, is fired again on the host with the same
   `detail`, bubbling. A disabled item has no more actions.

5. **Clicks that are not a click on the line.** A click whose path holds the more actions button,
   its menu or the balloon stops at the host in the bubble phase (`stopImmediatePropagation`), after
   their own handlers, as the balloon of `nph-button` (P86). A disabled piece lets no click through,
   `click()` on the host included, in the capture phase.

6. **Disabled.** The line at `state/disabled-opacity`, out of the Tab order, with no balloon. A
   disabled link is an `<a>` without `href`, with `role="link"` and `aria-disabled="true"`, so the
   screen reader still finds a link; a disabled group is the native disabled button. A disabled
   link needs no `href`.

7. **The balloon.** On the item and the subitem, `tooltip` is the text of an `nph-tooltip`
   `for` the line, with `relation="description"`: the name stays the label, and the balloon text
   does not follow it (evidence, Properties). On the rail button the balloon is always on, with the
   `label`, `relation="name"` and the `aria-label` as a fallback, as the icon-only `nph-button`
   (P86); there is no property to turn it off (evidence, Do not). Its counter is the description of
   the link, through `aria-describedby` (amended on 27/10/2026, below: the counter is in the name).

8. **The subitem.** A link with `label`, `href`, `active`, `disabled` and `tooltip`, and
   `options`, reflected, which draws `chevron-right` at `icon/size-sm`. The arrow is visual only and
   the subitem stays a link (D-4). No icon, no counter and no more actions.

9. **The rail button.** A link with `label`, `icon`, `href`, `active`, `disabled` and `counter`, a
   square of `sidebar/rail-button-size` in `radius/container`. The counter sits on the top end
   corner, inside the button (D-1); active, it gains an outline `border/width` in
   the color of the panel it sits on, `sidebar/panel-background` or `sidebar/panel-background-brand` (D-2).

10. **Tokens.** The tokens of the evidence, each in its part: the item in `sidebar/item-height`,
    `sidebar/item-padding`, `space/control-padding` and `sidebar/item-radius`; the subitem in
    `control/height-default`, `space/inline` and `sidebar/item-padding`; the color of rest, hover
    and the rail button at rest in `sidebar/item-foreground` (the evidence measures the contrast of
    that color against the hover backgrounds). The focus is border `border/width` in
    `color/primary` and halo `focus/ring-width` in `focus/halo`, outside the box, as `nph-button`,
    in `focus/border-radius-sidebar-item` and `focus/radius-sidebar-item`, or
    `focus/border-radius-container` and `focus/radius-container` on the rail button. The pieces do
    not use `sidebar/item-background-active`, `sidebar/rail-radius`, `focus/border` or
    `focus-ring/sidebar`: the evidence gives the active item no background, the rail button
    `radius/container`, and the focus border and halo.

**Source.** Board `nph-sidebar-item` (`1366:2`), documentation `2723:460`, sets `2251:51271`,
`2251:51312` and `2251:51328` of the Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on
26/10/2026, with the Figma UX QA and the textual audit approved. The three folders, the split of
`type` and `counter`, the event, the more actions menu, the click rule, the disabled link and the
invalid input rules are a technical proposal of this implementation, with the plan approved by
Elvys on 23/10/2026.

**Out of scope.** `nph-sidebar`: the panel, the expanded and collapsed modes, the indent of the
subitems, the flyout and the keyboard between lines. What the list of options of a subitem opens
(D-4). A new token. The Usage section of the page (P70, DSA-35), the page lists read from the
Metadata (P71, DSA-34) and the accessibility gate (P72, DSA-32).

**Amended on 27/10/2026 (DSA-32).** Item 7: the counter of the rail button is no longer the
description. The accessibility gate (P72) found the visible number outside the name
(`label-content-name-mismatch`, WCAG 2.5.3), and Elvys decided that the counter goes in the name.
`aria-labelledby` reads the balloon, whose `id` is fixed, and then the counter; the balloon finds
its own `id` already there and adds nothing, so the label is still announced once. Disabled, with
no balloon, the `aria-label` holds the label and the counter. Reviewed in the pull request that
brings it; the merge is the approval.

**Status.** Anatomy and behavior accepted by Indiane on 26/10/2026. D-1 to D-4 of DSA-53 are answered: D-4 on 23/11/2026
(confirmed: a subitem with options is a disclosure button) and D-1 to D-3 on 26/11/2026.
API and semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P99 — `nph-pagination`: API and semantics

**Technical conflict.** The accepted documentation (`1640:196`, set `1640:194`) gives six types,
three positions in the list, the page, ellipsis and go to page pieces, and leaves the page
number, the position text and the list total to code. Five points need a decision of their own:

- the evidence calls the numbers and the arrows `nph-button` and `nph-icon-button`, secondary and
  outline, and it also gives them their own paint tokens — `pagination/arrow-background` on
  `color/background`, `pagination/arrow-border` on `color/input`,
  `pagination/item-background-hover` on `color/accent` and `pagination/text-foreground` on
  `color/foreground` — that no severity and emphasis of `nph-button` paints (its secondary outline
  is `color/muted` with a `secondary-foreground` border), and `nph-button` has no color property
  and no `::part` (P68). The two statements cannot both be followed;
- the Figma `posição` is the result of the current page and the count, not a choice;
- the position text and the names carry numbers that change when the person moves, in the
  language of the consuming application;
- above a few pages, the numbers must hide some pages without the bar changing width;
- the arrow the person used may lose its destination and be disabled while it has the focus.

**Decision.** `nph-pagination` is a Web Component with **open Shadow DOM** (P01) and
`delegatesFocus`, CSS in its own file imported `?inline`. It has no `::part`, no slot and no color
property. Anatomy only through semantic tokens. Invalid input renders nothing and emits
`console.error` only in development, one per cause — the rule of P21, as in P68. A count of zero
is a mount: nothing, no error (P66). The names follow P64.

1. **One tag.** The Figma page, ellipsis and go to page pieces are inner parts, not tags (P91,
   item 1; P97, item 1). The host draws a `nav` named by `label`.

2. **Native buttons painted with the pagination tokens (D-1).** Each number and each arrow is a
   native `<button type="button">` drawn by the piece with the `pagination/*` tokens, so every
   token created for this piece is consumed. They copy from `nph-button` what does not depend on
   color: the focus of the secondary severity (border `border/width` in `focus/border`, halo
   `focus/ring-width` in `focus/halo`, outside the box, keyboard only), the icon light at rest and
   solid in hover-active (P88), and, on the icon-only arrows, the `nph-tooltip` next to the button
   in the shadow root with `relation="name"` and the `aria-label` as a fallback (P86). Indiane
   decides D-1; if the numbers and arrows become `nph-button`, `nph-button` needs a paint hook
   first, which is a change of P68.

3. **Type and position.** `type` is `numbered` (default), `simple`, `edges`, `range`, `compact` or
   `table`, reflected. `page` is the current page, a whole number from 1, reflected. The count is
   `page-count`, or comes from `total-items` and `page-size`; `range` and `table` show the range of
   items, so they require both, and the derived count wins over a different `page-count`, with one
   warning. The position is not a property: at the first page, first and previous are disabled; at
   the last, next and last. A disabled arrow stays in place (evidence, Do). `page` above the count
   draws the last page and warns once, so a filter that shrinks the list does not take the bar away
   (as the transient value of `nph-select`, P91); it fires nothing.

4. **The window of numbers.** Up to seven pages, every number. Above that, always seven slots: the
   first and the last page, the current page with one neighbor on each side, and an ellipsis for
   each run of hidden pages — `1 2 3 4 5 … 10`, `1 … 4 5 6 … 10`, `1 … 6 7 8 9 10`. Every number
   and every ellipsis reserves the width of the widest number, the count, through a hidden copy
   stacked under it, with tabular figures, so the bar keeps its width at any page of any list. The ellipsis is the `ellipsis` icon in a box of `pagination/item-size`,
   `aria-hidden`, with no click.

5. **Text by template.** Every text comes already localized: `label`, `page-label`, `first-label`,
   `previous-label`, `next-label`, `last-label`, `position-text`, `page-size-label` and
   `go-to-label`. `page-label` and `position-text` are templates with the markers `{page}`,
   `{count}`, `{start}`, `{end}` and `{total}`, the convention of the Storybook dictionaries
   (`.storybook/i18n/index.js`, `format`); the piece fills them with the numbers written by
   `Intl.NumberFormat` in the language of the nearest `lang`, as `nph-slider` (P94), looked up
   across the shadow roots the bar lives in. In `page-label`, the markers describe the page each
   number leads to, not the current one. So the consumer gives the text once and the piece
   rewrites it when the person moves. A missing arrow
   label, position text, field label or `page-sizes` is invalid input; a missing `label` or
   `page-label` renders and warns once. In `numbered`, `previous-label` and `next-label` are the
   written text of the arrows, with the chevron (D-3), and there is no balloon.

6. **The event `nph-page-change`.** A number, an arrow, go to page or items per page sets `page`
   (and `page-size`) and fires `nph-page-change` on the host, bubbling, crossing the shadow root
   (`composed`), not cancelable, with `detail: { page, pageSize }` (`pageSize` is `null` when the
   count comes from `page-count` alone). Setting `page` from code fires nothing, as `nph-toggle`
   of P98. The composed `input` of the inner `nph-select` and `nph-input` stops at their element,
   and their `change` does not leave the shadow root: the bar has one event.

7. **Focus stays in the bar.** When the arrow that had the focus loses its destination and is
   disabled, the focus moves to the current page, or to the opposite arrow where there are no
   numbers, so the keyboard does not fall back to the start of the document.

8. **Items per page and go to page.** In `table`, `page-sizes` lists the options of an
   `nph-select` in `pagination/page-size-width`, with a native `<label for>` from
   `page-size-label`; it must hold `page-size`. Changing it keeps the first item on screen
   (item 101 at 25 per page is on page 3 at 50). In `edges`, `go-to-page` turns on an `nph-input`
   in `pagination/page-input-width` beside the bar, with a native `<label for>` from
   `go-to-label` (evidence: "beside the bar with first and last"). Its `change` (Enter or blur)
   takes a whole number, limited to the count; text that is not a number is ignored, and the field
   empties after it, with no error state, which would need the sentence of `nph-field`.

9. **Layout (D-4, D-5).** The outline of the bar wraps the arrows and the numbers, or the position
   text between the arrows in `simple`, `range` and `compact`. In `table`, items per page and the
   range sit before the bar; go to page sits after it; the groups at `pagination/group-gap`, a
   label and its field at `pagination/control-gap`. The last arrow is the first one with only its
   icon turned half a turn, not the button, its focus or its balloon.

   **Revision (DSA-118, 24/11/2026):** D-5 is answered: the bar has no outline. The text above stays as history.
10. **Tokens.** The tokens of the evidence, each in its part: the bar in `pagination/border`,
    `pagination/border-width`, `pagination/radius`, `pagination/padding-x`, `pagination/padding-y`
    and `pagination/item-gap`; numbers and arrows in `pagination/item-size` and
    `pagination/item-radius`; the text in `pagination/text-foreground` and `text/label-md` (D-2);
    hover in `pagination/item-background-hover`; the current page in
    `pagination/item-background-active` and `text/label-md-strong`; the arrow in
    `pagination/arrow-background` with an inner stroke `pagination/arrow-border-width` in
    `pagination/arrow-border`; disabled in `pagination/disabled-opacity`. The written arrows of
    `numbered` take `space/control-padding` and `space/inline-tight` from `nph-button` with text.

**Source.** Documentation `1640:196`, set `1640:194`, page `2888:87682`, ellipsis `2888:87798` and
go to page `2888:87805` of the Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 27/10/2026,
with the Figma UX QA and the textual audit approved. The native buttons, the templates, the window
of numbers, the event, the focus rule, the fields and the invalid input rules are a technical
proposal of this implementation, with the plan approved by Elvys on 23/10/2026.

**Out of scope.** `nph-data-table`, which places the bar below the table. Load more and infinite
scroll. A size, forced colors and right-to-left. A new token. The Usage section of the page (P70,
DSA-35), the page lists read from the Metadata (P71, DSA-34) and the accessibility gate (P72,
DSA-32).

**Status.** Anatomy and behavior accepted by Indiane on 27/10/2026. D-1 of DSA-54 was answered on 23/11/2026, D-5 on 24/11/2026 (DSA-118) and D-2 to D-4 on 26/11/2026; none waits for Indiane.
API and semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P100 — `nph-chip`: API and semantics

**Technical conflict.** The accepted documentation (frame `3077:2240`, set `3076:1439`, board
`3077:807`) gives one set with the Figma properties `tipo`, `cor`, `conteúdo`, `tamanho` and `estado`,
and leaves the code API to the code. Six points need a decision of their own:

- the evidence draws the counter as an `nph-badge`, `secondary` and `light`, and it also gives the
  counter its own paint and space tokens — `chip/counter-background`,
  `chip/counter-background-hover`, `chip/counter-background-disabled`, `chip/counter-foreground`,
  `chip/counter-padding-y` and `chip/counter-padding-x` — that `nph-badge` does not paint: it has no
  color property and no `::part` (P68). The two statements cannot both be followed;
- the evidence says a cut label shows the whole text in a tooltip on hover and on focus, but the body
  of a removable chip has no action, and `nph-tooltip` draws only on an element that takes focus
  (P77);
- the evidence says the X has an `aria-label` with the action and the label, but the word of the
  action is text in the language of the consuming application;
- the Figma `conteúdo` and `estado` are not independent: the set has the combinations it draws and no
  others, and the code has to say what happens to the rest;
- the piece has two events of the person, one for each type, and `nph-change` is already typed by
  `nph-togglebutton` with another detail;
- the evidence leaves four details open: the size of the avatar, the order of the counter and the X on
  the selected chip, the hover and focus of the X of the invalid chip, and the target of the tooltip
  on a removable chip.

**Decision.** `nph-chip` is a Web Component with **open Shadow DOM** (P01) and `delegatesFocus`,
CSS in its own file imported `?inline`. It has no slot, no `::part`, no color property and no form
association. Anatomy only through semantic tokens. Invalid input renders nothing and emits
`console.error` only in development, one per cause — the rule of P21, as in P68. A chip with no text is
a mount: nothing, no error (P68). The names follow P64.

1. **One tag, the Figma properties as attributes.** `type` is `removable` (default) or
   `selectable`, the Figma `tipo`; `severity` is `default`, `success`, `warning`, `error`, `info` or
   `help`, the Figma `cor`; `size` is `compact` (default) or `default`, the Figma `tamanho`. All three
   reflect, because the internal CSS selects on them. The name is `severity`, not `color` or `status`:
   every status color of the library is a `severity` (`nph-badge`, `nph-button`). Each exported list
   (`NPH_CHIP_TYPES`, `NPH_CHIP_SEVERITIES`, `NPH_CHIP_SIZES`) is the closed list of the check.

2. **The content is not a property.** The Figma `conteúdo` becomes `icon` (a core name of
   `nph-icon`), `avatar` with `avatar-src` (the photo; without it, the avatar draws the person icon)
   and `counter` (a whole number from zero up), at most one of them. Icon and avatar are decorative,
   in `icon/size-sm` and `avatar/size-sm`. The avatar is removable only and the counter selectable
   only, as the set. `text` is the label, already localized, in one line, with an ellipsis at
   `chip/max-width`.

3. **The counter is a pill of its own (D-1).** The chip draws the counter itself, a pill with
   `chip/counter-background` (`chip/counter-background-hover` on hover and active of the chip,
   `chip/counter-background-disabled` when disabled), the number in `chip/counter-foreground` and the
   text role `text/label-sm` of the badge text, `chip/counter-padding-y` and `chip/counter-padding-x`
   inside and `radius/full`, so every token created for this piece is consumed. It is the precedent of
   P99, which painted its numbers and arrows with its own tokens, and of P98, which drew the counter
   of `nph-sidebar-item`. Indiane decides D-1; if the counter becomes an `nph-badge`, `nph-badge` needs
   a paint hook first, which is a change of P68.

4. **The avatar is `sm` (D-2).** The evidence does not give the size of the `nph-avatar` before the
   text. `sm` fits the compact height and is the one the code uses in both sizes.

5. **Removable: the X.** The body of a removable chip has no action. The X is a native
   `<button type="button">` with a target of `chip/remove-size` in both sizes and an `aria-label` made
   of `remove-label` and the text, so it reads "Remove filter Status: Waiting", the same word before the
   text as `nph-multi-combobox` (P96, "Remove Brazil"). `remove-label` is required while the X shows;
   without it the piece draws nothing and says so once. `readonly` shows the value with no X and needs
   no `remove-label`. The chip does not remove itself: the X fires `nph-remove` and the consumer takes
   the value away.

6. **Selectable: the whole chip is the toggle.** A selectable chip is one native `<button>` with
   `aria-pressed`, named by its text and, with a counter, the number ("Pending 12"; a space separates
   them). `selected` reflects and the selected chip shows the X as a mark only, an icon with no button
   of its own: the click belongs to the whole chip, and a nested button would be an interactive element
   inside another. The order is icon, text, counter and X (D-5), and the end padding is the one of the
   X, `chip/padding-end-remove` or `chip/padding-end-remove-default`.

7. **Events, named for what changed.** `nph-remove` fires on the host (`bubbles`, `composed`) when the
   person presses the X, with `detail: { text }`. `nph-selected-change` fires on the host (`bubbles`,
   `composed`) when the person toggles a selectable chip, after `selected` changed, with
   `detail: { selected }`. Neither is `nph-change`: `HTMLElementEventMap['nph-change']` is already typed
   with `{ pressed }` by `nph-togglebutton` (P73), and one name cannot carry two types — the same
   reason as `nph-value-change` of P76. Both fire only for the person: setting `selected`, or any
   other property, from code fires nothing (as `nph-toggle` of P98). The click on the X is stopped
   there, so it is not a click on the chip.

8. **The cut label has a balloon (D-3).** The piece measures the label (`ResizeObserver` and the load
   of the font) and, only when its text is wider than its box, shows the whole text in an
   `nph-tooltip` on hover and on keyboard focus (P77). In the removable chip the label itself takes
   `tabindex="0"`, as the truncated cell of `nph-table` (P97), so the balloon has a target, and the
   focus draws the ring around the whole chip; in the selectable chip the balloon points at the chip
   button. A label that is not cut takes no focus and has no balloon, and a disabled chip has none.
   On the selectable chip the balloon is the name, with `relation="name"` as the truncated cell of
   `nph-table`, and the button is named by the balloon and then the counter, so the text is not read
   a second time as a description. The cut label of a removable chip is a generic element, which
   ARIA does not let be named, so there the balloon stays its description.

9. **States are attributes, one at a time.** `marked` (the last chip of a field, ready to leave),
   `readonly` and `invalid` belong to a removable chip in the default severity and exclude each other;
   `selected` and `counter` belong to a selectable chip, which has the default severity only. A status
   severity exists only on a removable chip with text, with no icon and no avatar. The invalid X takes
   the error pair, `chip/error-remove-background-hover` for hover and active and `chip/error-focus-border`
   with `chip/error-focus-halo` for the focus ring (D-4), to match the red border. Hover, focus and
   active are interaction states, not attributes.

10. **A combination the set does not have does not render (P21).** The chip draws only what the
    Figma set draws. A type, severity or size outside the lists, an icon outside the core, more than
    one content, `avatar-src` without `avatar`, a counter that is not a whole number from zero up, a
    counter or `selected` on a removable chip, an avatar, a status severity or a state on a selectable
    chip, more than one state, a status severity with a state, an icon or an avatar, and a removable
    chip with an X and no `remove-label` each draw nothing and emit one `console.error` in development.

11. **`disabled` wins over the rest (P73).** The whole chip takes `state/disabled-opacity`, with
    `chip/background-disabled` and no border; the native button is disabled, so the chip leaves the
    Tab order, and a click on the host, on `click()` or on the X fires nothing and shows no balloon.
    The selected chip keeps its full background. It is no error to combine it with another state.

12. **Tokens.** The tokens of the evidence, each in its part: the container in `chip/background`,
    `chip/radius`, `chip/height-compact`, `chip/height-default`, `chip/max-width`, `chip/gap` and
    `chip/border-width` in `chip/border`, drawn inside so it never makes the chip wider or taller; the
    padding in `chip/padding-x`, `chip/padding-start-icon`, `chip/padding-start-avatar`,
    `chip/padding-end-remove`, `chip/padding-end-remove-default` and `chip/padding-end-counter`; the
    label in `text/label-md` and `chip/foreground`; each status in `chip/<status>-background`,
    `chip/<status>-border`, `chip/<status>-foreground`, `chip/<status>-remove-background-hover`,
    `chip/<status>-focus-border` and `chip/<status>-focus-halo`; `marked` in
    `chip/background-hover`; the selected chip in `chip/background-selected`,
    `chip/background-selected-hover` and `chip/foreground-selected`; the X in `chip/remove-size`,
    `chip/remove-radius` and `chip/remove-background-hover`. Focus is the border `border/width` and the
    halo `focus/ring-width`, round as `chip/radius`, around the X or the whole chip.

**Source.** Documentation `3077:2240`, set `3076:1439`, board `3077:807` and page `1626:40` of the
Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 28/10/2026, with the Figma UX QA and the textual
audit approved. The attributes, the names of the events, the cut label, the combinations that do not
render and the invalid input rules are a technical proposal of this implementation.

**Out of scope.** The field that holds chips: the chips of `nph-multi-combobox` stay internal (P96).
`nph-toolbar` and its line of applied filters (DSA-55). A horizontal scroll of the line, which the
evidence forbids. A size, forced colors and right-to-left. A new token.

**Status.** Anatomy and behavior accepted by Indiane on 28/10/2026. D-1 to D-5 of DSA-57 are answered: D-1 and D-3 on
23/11/2026 (accepted) and D-2, D-4 and D-5 on 26/11/2026. API
and semantics are reviewed in the pull request that brings them; the merge is the approval.
---
## P101 — `nph-table`: the tree as a treegrid

**Technical conflict.** P97 writes `aria-level` on the rows of a tree, and ARIA 1.2 gives
`aria-level` to a row only inside a `treegrid`. The table is a native `table`, so the
accessibility gate (P72) flags the rule `aria-conditional-attr`, and the stories that draw a
tree carried the exception `TREE_LEVEL_EXCEPTION`, decided by Elvys on 27/10/2026 (DSA-32)
until this task. P97 left an interactive grid out of scope; this decision brings it for the
tree only, and the flat table does not change.

**Decision.**

1. **When.** The table is a `treegrid` when it draws a tree: when one valid row, open or
   closed, has `children`. The other tables — with or without an expanding row — stay a native
   `table`, as P97 describes them.

2. **Roles and states.** `role="treegrid"` goes on the `<table>` of the shadow root; the rows,
   the column headers and the cells take their roles from the table (`row`, `columnheader`,
   `gridcell`). Each row of data carries `aria-level`, `aria-posinset` and `aria-setsize`,
   counted among the valid rows of its level under the same parent (a row left out does not
   count), and a row that opens — by `children` or by `detail` — carries `aria-expanded` on
   the `<tr>`. The open expanded item is a row of the level under its row, the only one there.
   The row carries the open state of the tree, and the chevron does not: with `tabindex` on its
   host (item 3), the host of the `nph-button` is a focusable element with no role, where ARIA
   does not allow `aria-expanded`, and the gate (P72) flags it. The chevron keeps its name and,
   for an expanded item, `aria-controls`. The footer row, when there is one, is outside the
   levels: it carries no `aria-level`, and the arrows reach it after the last row. The rows keep
   one template in both tables, so a row that stays keeps its elements, and the focus on its
   buttons, when the table becomes a tree or stops being one.

3. **Focus.** One row of the body is the Tab stop (`tabindex="0"`): the last row the focus was
   in, while it is drawn — also while the table was flat, so a table that becomes a tree keeps
   the Tab stop on the row the focus is in — and the first row otherwise; the other rows and every cell take
   `tabindex="-1"`. The links, the buttons, the chevron and the truncated text of the row that
   is the Tab stop keep the Tab order, and those of the other rows take `tabindex="-1"` (on the
   host of an `nph-button`, which takes its inner button out of the Tab order). So Tab goes from
   the row to its own widgets and then leaves the table, as the APG treegrid says. The focused
   row and cell take the ring `focus/border` in `table/focus-ring-width`, drawn inside, as the
   truncated text does. A truncated cell reached by the arrows takes `tabindex="0"` in the
   capture phase of the focus, before its `nph-tooltip` hears it: the tooltip opens only on an
   element in the Tab order (P77), and the render then keeps the cell there, as its row is now
   the Tab stop.

4. **Keys** (the APG treegrid, rows first). On a row: Right Arrow opens a closed row, and on
   an open row or a leaf goes to its first cell; Left Arrow closes an open row, and on a closed
   row or a leaf goes to its parent row; Down Arrow and Up Arrow go to the next and the previous
   row, the footer last; Home and End, with or without Control, go to the first and the last row; Enter opens and
   closes the row. On a cell: Right Arrow and Left Arrow go to the next and the previous cell,
   and Left Arrow on the first cell goes back to the row; Down Arrow and Up Arrow go to the cell
   of the same column in the next and the previous row, or to that row when it has no such cell,
   as the expanded item; Home and End go to the first and the last cell of the row; Control+Home
   and Control+End go to the cell of the same column in the first and the last row. Control goes
   only with Home and End, and Alt, Shift and Meta with no key of the tree. A key pressed inside a
   button or a link stays with it. Opening and closing from the keyboard replace `rows`
   and fire `nph-row-toggle`, as the chevron does; a row that loads does not open, as its click
   does not.

5. **What the flat table keeps.** A table without a tree has no role besides the native ones,
   no roving Tab stop, no arrow key, no `aria-level` and no state on the row: every link and
   button stays in the Tab order, and the chevron of an expanding row carries the open state on
   the host of its `nph-button`, with the known limit of P97.

**Reason.** The level of a row is part of reading a hierarchy, and ARIA gives it to a row only
in a `treegrid`. A `treegrid` is an interactive grid, so it owes the person its keyboard: one
Tab stop and the arrows, so that a long tree is not a long run of Tab stops. The flat table has
no hierarchy to read, and a grid there would add a keyboard the evidence does not ask for.

**Known limits.**

- **The focus when the focused row leaves.** When the consumer replaces `rows` and the row
  that holds the focus is not drawn any more, the focus leaves with it, as with any element that
  leaves the page; the Tab stop goes to the first row.
- **The tooltip of a truncated cell opens on hover only in the row that is the Tab stop.** It is
  a regression of this decision: before it, every truncated cell of a tree had `tabindex="0"` and
  its tooltip opened on hover in any row. `nph-tooltip` opens only on an element in the Tab order
  (P77), and in the other rows the cell has `tabindex="-1"`, though the arrows reach it; there,
  a hover also warns in development that the element does not receive focus. The text stays whole
  in the name of the cell, and the arrows open the tooltip. Follow-up in `nph-tooltip` (P77): take
  a cell with `tabindex="-1"` inside a `grid` or a `treegrid` as an element that receives focus.
- **The expanded item under a row of the third level** is a row of `aria-level` 4: it is the
  detail of that row, not a fourth level of the tree, which still goes down to three.
- **No Page Up and Page Down** and no selection: the APG makes both optional, and selection is
  of `nph-data-table`.
- **Forced colors and right-to-left** are not treated yet, as in P97: Right Arrow opens in both
  reading directions.

**Points for review.**

- **The treegrid on the tree only**, so the flat table does not change.
- **Rows first**, the default of the APG treegrid.
- **`aria-posinset` and `aria-setsize`** written by the piece, counting the valid rows only.
- **The expanded item as a row of the level under its row** when it is inside a tree.

**Source.** The WAI-ARIA Authoring Practices treegrid pattern, ARIA 1.2 (`aria-level`,
`aria-posinset`, `aria-setsize` and `aria-expanded` on a row of a `treegrid`), P72 and P97. The
roles, the focus and the keys are a technical proposal of this implementation (DSA-56), from the
decision of Elvys on 27/10/2026 to move the tree to a treegrid.

**Out of scope.** The flat table, the look of the rows, the tokens, sorting, selection and
filtering (`nph-data-table`).

**Status.** API and semantics are reviewed in the pull request that brings them; the merge is the
approval.

---

## P102 — Vitest 5 for the browser tests

This decision **amends item 5 of P21**, "Vitest in browser mode as the validation base", in its
version only: the test runner, the browser mode and the two projects of `vitest.config.ts` stay.

**Technical conflict.** The browser tests fail now and then on the Azure agents with "Failed to
fetch dynamically imported module", and a run sometimes hangs until the 30-minute timeout. The
diagnosis of PR #142 shows that Vite answered the failing imports with `200 OK`: the failure is on
the Chromium side, below the top-level import. It matches vitest-dev/vitest#11745, where the
maintainer says that Vitest 4 gets no more fixes and points to Vitest 5, and the comment on
vitest-dev/vitest#10791 (`ERR_INSUFFICIENT_RESOURCES`). The two sequential shards of PR #142
(`7db2065`) made the failure rarer but did not end it: PR #143 failed three times on `3c9d51f` with
the shards on.

**Decision.**

- `vitest` and `@vitest/browser-playwright` move to `^5.0.5`.
- `storybook`, `@storybook/web-components-vite`, `@storybook/addon-a11y` and
  `@storybook/addon-vitest` move to `^10.6.5`, the first `@storybook/addon-vitest` that accepts
  Vitest 5.
- `vite` stays at `^8.2.2`, `playwright` at `^1.62.1` and `style-dictionary` at `^5.5.2`, with the
  same locked versions, so the Chromium build does not change.
- The test configuration does not change: no Vitest 5 option is set to bring back a Vitest 4
  behavior, and the request log of `NEPHOS_TEST_DIAGNOSTICS` stays.

**Reason.** The defect is upstream, in a version that no longer gets fixes. Moving only the runner
and the Storybook packages it requires keeps one variable at a time: the shards, the browser and
the server topology stay as they are.

**Impact.**

- `package-lock.json` is generated again from scratch. From the old lockfile, npm refuses the move
  (`ERESOLVE`): `storybook` 10.6.5 has the optional peer `vite-plus@^0.2`, which pins
  `@vitest/browser-playwright` to 4.1.10. Some 90 transitive dependencies move inside their semver
  ranges.
- Vitest 5 requires Node 22.12 or later. The validated Node 24.18, which the pipeline also uses,
  meets it.
- One test changes. The press outside of `nph-combobox` clicked at (600, 600) of `document.body`,
  outside the 414 × 896 viewport. Vitest 4 let that click through; under Vitest 5, Playwright
  refuses it ("`<html>` intercepts pointer events") until the test times out. The press moves to
  the bottom-left corner of the viewport, as in `nph-multi-combobox`. The behavior under test does
  not change.
- The version table of `AGENTS.md` follows.

**Out of scope.** Removing the sequential shards of the Azure pipeline, which waits for Vitest 5 to
be proven there. The agent pool and the load of its hosts. Any other dependency.

**Rite.** This decision touches the version that item 5 of P21 adopted, so it follows the section
"How to change one of these decisions": the technical conflict is above, the proposal is this
section, and the human review is the pull request. The text of P21 does not change; it only gets
the annotation.

**Status.** Decided by Elvys on 29/10/2026. Reviewed in the pull request that brings it; the merge
is the approval.

---

## P104 — `nph-toolbar`: API and semantics

**Technical conflict.** The accepted documentation (frame `2944:6528`, set `2105:426`, page
`1626:44`) gives one set with the Figma properties `tipo`, `tamanho`, `contagem`, `centro`,
`caixa de seleção`, `limpar em texto` and `limpar em ícone`, and leaves the code API to the code.
Five points need a decision of their own:

- the booleans and the zones are pieces the consumer puts in the bar, not states of the bar: the
  code has to say how the pieces go in and how the bar reaches them;
- the evidence says the height of each size comes from the pieces, not from a toolbar token, so
  the bar has to make every piece take its size;
- the evidence says that in the bulk bar the hover of the actions uses
  `toolbar/bulk-action-background-hover`, but `nph-button` has no color property and no `::part`
  (P68);
- the keyboard rule left Figma for this task: the W3C ARIA Authoring Practices toolbar pattern,
  which leaves the wrap at the ends and the text fields open, and the applied filters strip, whose
  filters "are not actions", has a focus rule of its own after a removal;
- the removal of a filter is announced in a status region, but the text and the removal itself
  belong to the consuming application (`nph-chip` does not remove itself, P100).

**Decision.** `nph-toolbar` is a Web Component with **open Shadow DOM** (P01), CSS in its own file
imported `?inline`. It has no own event, no `::part`, no color property and no form association.
Anatomy only through semantic tokens. Invalid input renders nothing and emits `console.error` only
in development, one per cause — the rule of P21. A problem in the composition renders anyway and
emits `console.warn` only in development, once while it lasts, as P76. The names follow P64.

1. **The Figma properties as attributes.** `type` is `bulk` (default, `em massa`), `page`
   (`página`), `tools` (`ferramentas`), `floating` (`flutuante`) or `applied-filters`
   (`filtros aplicados`); `size` is `compact`, `default` (default) or `large`. Both reflect, because the
   internal CSS selects on them. `count-text` is the Figma `contagem`, already localized, drawn by
   the bar in `text/label-md` with `toolbar/bulk-count-foreground` or
   `toolbar/floating-count-foreground`, the only text the bar draws, because the color token is the
   bar's; only in `bulk` and `floating`. `label` names the area and becomes the `aria-label` of the
   host; `aria-label` or `aria-labelledby` on the host also count, and a bar with no name does not
   render, as P76.

2. **The zones are slots, the booleans are composition.** The default slot is the start; `center`
   is the middle, shown only with content (the Figma `centro`); `end` holds the actions on the
   right; `checkbox` takes the `nph-checkbox` of the bulk bar, before the count (the Figma
   `caixa de seleção`). Clear in text or in icon is the button the consumer chooses. The start and
   the end share the free space, so the center sits in the middle; the bar does not wrap.

3. **The bar writes the size.** The bar writes `size` on every direct child that has one —
   `nph-button`, `nph-togglebutton`, `nph-toggle-group`, `nph-split-button` and `nph-input` — so they are 28, 36 or 44 px
   high, and a `size` set on such a child is written back, as `nph-toggle-group` writes on its
   buttons (P76). `nph-chip`, which has two sizes, takes `compact` in the compact bar and `default` in
   the other two, as the evidence says. Only direct children are reached: a wrapper hides a piece
   from the size and from the keyboard.

4. **The bulk hover is inherited (D-1).** In the bulk bar, the host points
   `--nph-button-secondary-ghost-background-hover` and
   `--nph-icon-button-secondary-ghost-background-hover` at `toolbar/bulk-action-background-hover`;
   the pieces inside inherit it, as `nph-dialog` points `--nph-color-secondary` for its buttons
   (P87). No token is created or changed. The danger ghost action keeps its own hover.

5. **Keyboard: the toolbar pattern (D-2).** The actions — `nph-button`, `nph-togglebutton`, also
   inside an `nph-toggle-group`, and `nph-checkbox` — are one Tab stop, by a roving tabindex on the
   host of each piece: `tabindex="-1"` on the hosts that do not hold the stop takes their shadow tree
   out of the Tab order, and `focus()` still reaches the inner control through `delegatesFocus`. The
   right and left arrows move between them, wrapping at the ends, and follow the reading direction in
   a right-to-left page; Home and End go to the first and the last; a key with a modifier is left
   alone. A disabled action is skipped and gives the stop away; a loading one is still an action.
   `nph-input` keeps its own Tab stop and its arrow keys, which edit its text. A key from the panel
   of `nph-dropdown-menu` or from a field does not move the bar. The bar gives the `tabindex` back to
   a piece that leaves it.
   *(Amended on 30/11/2026, DSA-112: an `nph-split-button` is two actions of the bar, the main part
   and then the arrow, found in its open shadow root (P01). The bar writes the roving `tabindex` on
   the two `nph-button` parts and writes `size` on the split, which passes it to both. It watches
   the shadow root of each split, because a part that becomes disabled or loading raises nothing in
   the light DOM. A disabled part is skipped, a loading main part is still an action, Down Arrow on
   the arrow opens the menu (the split and the `nph-dropdown-menu` already do it) and Esc gives the
   focus back to the arrow, which stays the current action. The caveat of the decision, Down Arrow
   competing with a vertical bar, does not apply: the bar has no vertical form.)*

6. **The applied filters strip (D-3, D-4).** `applied-filters` is a `role="group"` with no arrow
   keys: each X and the clear button are Tab stops of their own. Its children are removable
   `nph-chip` and one `nph-button` after the last chip; with no chip the strip is not shown and takes
   no height. The bar never removes a chip: the consumer takes the filter away on `nph-remove`. When
   the chip leaves, if the focus was in the strip and did not go somewhere else, the focus goes to the
   next chip, else to the previous one, else to `trigger`, the `id` of the button that opens the
   filters, looked up in the same root as the `for` of `nph-tooltip` (P77); after the clear button
   empties the strip, to `trigger`. A status region, clipped and never `display: none`, announces
   `removed-text` with the `{text}` marker filled with the text of the chip, and `cleared-text`
   after the clear button empties the strip, emptied first so the same sentence is announced again.
   The strip has to stay in the page while it is empty.

7. **The narrow bar is composition (D-5).** The bar does not collapse by itself: on a narrow screen
   the consumer drops the text of the buttons first, then sends the actions at the back to More,
   which opens `nph-dropdown-menu`. *(D-5 was kept for v1 by Indiane on 23/11/2026.)* **Exception (DSA-106):** a button whose text is a value (the current
   choice of a menu, such as the block style of the `nph-rich-text-editor`) keeps its text and goes whole
   to More, as its labeled group with the current value checked.

8. **Tokens.** The fourteen `toolbar/*` tokens of the evidence, each in its part: the bar in
   `toolbar/background`, `toolbar/border` in `toolbar/border-width`, `toolbar/radius` and
   `toolbar/padding`; the bulk bar in `toolbar/bulk-background`, `toolbar/bulk-padding-x`,
   `toolbar/bulk-count-foreground` and `toolbar/bulk-action-background-hover`; the floating bar in
   `toolbar/floating-background`, `toolbar/floating-border`, `toolbar/floating-radius`,
   `toolbar/floating-count-foreground` and `elevation/dropdown`; the space in `toolbar/gap`. The count
   is `text/label-md`. **Revision (DSA-118, 24/11/2026):** since then the bar and the floating bar have no outer border, so `toolbar/border`, `toolbar/border-width` and `toolbar/floating-border` stay in the source and no CSS reads them; the list above stays as history.

**Source.** Documentation `2944:6528`, set `2105:426` and page `1626:44` of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 27/10/2026 and again on 28/10/2026 with the applied
filters, with the Figma UX QA and the textual audit approved; the keyboard rule is the W3C ARIA
Authoring Practices toolbar pattern, by decision of Indiane. The attributes, the slots, the roving
tabindex, the focus rule's trigger and the announcements are a technical proposal of this
implementation.

**Out of scope.** A vertical bar, which the evidence forbids. A bar that collapses by itself. The
pagination, a sibling piece. `nph-data-table`, which places the bar above the table. A new token.

**Status.** Anatomy and behavior accepted by Indiane on 28/10/2026. D-1 to D-5 of DSA-55 are answered: D-2 to D-5 on
23/11/2026 (confirmed, and the narrow bar kept as composition) and D-1 on 26/11/2026. API
and semantics are reviewed in the pull request that brings them; the merge is the approval.
---
## P105 — `nph-data-table`: API and semantics

**Technical conflict.** The accepted documentation (frame `2875:17577`, set `2633:69628`, board
`1371:282`) gives one set with the Figma properties `estado`, `size`, `moldura`, `cabeçalho fixo`,
`foco`, `grade` and `expande`, five inner pieces (`cabeçalho`, `seleção`, `linha`, `ações` and
`ajuste`) and a footer that changes with the width of the table's space, and leaves the code API to
the code. Five points need a decision of their own:

- the table is the one of `nph-table` (P97, P101), which the task does not change, but the parts the
  contract puts inside it — the sortable header, the selection column, the selected row, the more of
  each row and the `ajuste` column — have no place in its API: the header is text, the cells have no
  such types, and its drawing methods were private;
- the toolbar and the bulk action bar are `nph-toolbar` (P104), which reaches only its direct
  children for the size and the keyboard, so it cannot be drawn by the table around content of the
  consumer;
- the evidence says the column order, the searched term and the selected total "come from the
  data": the table must not search, sort or page by itself;
- the footer switches at 850 and 420 px, and there is no breakpoint token;
- the descending sort needs a down arrow, and the `nph-icon` core has none.

**Decision.** `nph-data-table` is a Web Component with **open Shadow DOM** (P01) that **extends the
class of `nph-table`**: every attribute, property, cell, event and rule of `nph-table` holds, and the
style of `nph-table` comes first, with the CSS of the data table over it, imported `?inline`. It has
no `::part` and no color property. Anatomy only through semantic tokens. What `nph-table` rejects
renders nothing, as P97; a cause of its own leaves out only the part it names and emits
`console.error` only in development, once per cause — the rule of P21. The names follow P64.

1. **Extension points of `nph-table`.** `nph-table` gains protected members that, by default, draw
   exactly what it drew before: before and after the scroll area, the header cell of a column, the
   cells before and after the header and the row of data, more classes for a row, the leading and
   trailing columns counted in every span, the body, and the rows drawn. Its development errors and
   warnings carry the tag of the element that reports them. Its tests do not change. This is the one
   change to `nph-table`, which the task otherwise leaves alone; drawing a second table would copy
   its checks and its cells. The Custom Elements Manifest plugin
   (`custom-elements-manifest.config.mjs`) reads the module the analyzer writes for a superclass,
   `/src/components/nph-table/nph-table`, as the source file, so the inheritance points at
   `dist/nph-table/nph-table.js` in the published manifest.

2. **Controlled data.** `rows` arrive already searched, sorted and paged. The table keeps what the
   person chose — `sort-key` and `sort-direction`, `selected`, `page` and `page-size` — and says so
   in `nph-sort-change` (`{ key, direction }`), `nph-selection-change` (`{ selected }`) and
   `nph-page-change` (`{ page, pageSize }`); it never orders, filters or cuts a list. A row carries
   `name`, the record that fills `{name}` in the names of its controls, and `switched`.

3. **Sorting (D-2, D-3).** A column with `sortable` draws its header as a native button the size of
   the cell, with the ring `focus/border` in `table/focus-ring-width` inside it; the sorted header
   carries `aria-sort`. The arrow is `arrow-up-arrow-down` while not sorted, `arrow-up` ascending and
   `arrow-up` turned half a turn descending, as `nph-pagination` turns its last arrow. A click cycles
   a column: ascending, descending and back to unsorted *(D-3, answered by Indiane on 23/11/2026 and
   applied in DSA-115; the first version turned the sorted column around and never took the sort
   away)*. A click on another column sorts that one ascending. On the third click `nph-sort-change`
   carries `{ key: '', direction: '' }`, the pair that leaves `sort-key` and `sort-direction` empty, so
   a consumer that copies the detail into the table keeps both in step; no header is then drawn
   sorted and none carries `aria-sort`. MUI and AG Grid cycle this way, and Carbon has the unsorted
   state.

4. **Selection (D-4).** `selectable` adds a column of `nph-checkbox`, named by `select-all-label` in
   the header and `select-label` with `{name}` in each row. `selected` is the list of row keys; the
   header box checks or unchecks the rows drawn, keeps the ones of other pages, and is indeterminate
   when only part of the drawn rows is checked. The selected row takes
   `data-table/row-selected-background` and the mark `data-table/row-selected-indicator` in
   `data-table/row-selected-indicator-width` at the inline start. The table points the input border of
   its own boxes at `data-table/checkbox-border`, as `nph-dialog` points a color of its pieces (P87).

5. **The bars are slots.** The consumer puts an `nph-toolbar` of the page type in the slot `toolbar`
   and one of the bulk type in the slot `bulk`, as direct children of the table, so each bar keeps
   its own children. While a row is selected the bulk bar takes the place of the page bar, and the
   table writes its `count-text` from `selected-text` with `{count}` and `{total}`, filled in the
   language of the page. When the bulk bar leaves, or the footer, with the focus in it, the focus
   stays in the table: the header box, else a sortable header, the first piece of the page bar or
   the scroll area, which takes the focus from code, with `tabindex="-1"` while it holds it, even
   when it does not scroll.

6. **Row actions and `ajuste` (D-6).** `actions` holds the entries of an `nph-dropdown-menu` opened
   by the more of each row, an icon-only `nph-button` secondary ghost named `actions-label` with
   `{name}`; an entry fires `nph-row-action`, the event of `nph-table`, with the value of the entry.
   `switch-header` adds a column with an `nph-switch` per row, named `switch-label` with `{name}`,
   at the end of the row before the actions, and fires `nph-row-switch` (`{ row, checked }`).

7. **States (D-5).** `loading` draws an `nph-skeleton` in the cells of data — as many rows as the
   rows shown, or the page size — with the header visible. With no row, an `empty-heading` and a
   `clear-label`, the body holds the `nph-empty` and an `nph-button` that fires `nph-filter-clear`,
   `data-table/empty-gap` apart.

8. **The footer (D-1).** With `page-size` and more `total-items` than one page, the footer stays
   outside the scroll area, in `pagination-layout`: `wide` is the `nph-pagination` table type, with
   its own items per page; `middle` (the default, the master's case) is the label and the
   `nph-select` of items per page and the range type; `narrow` is the range type only. The consumer
   sets it for the width of the space until the breakpoint tokens exist.

9. **A row with `children`** is drawn without them, with an error: the tree is `nph-table`'s.

**Source.** Documentation `2875:17577`, set `2633:69628`, board `1371:282` and page `1371:2` of the
Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 28/10/2026 with the Figma UX QA and the textual
audit approved. The extension points, the controlled data, the slots, the names and the events are a
technical proposal of this implementation.

**Out of scope.** Load more and infinite scroll. A tree of records. A footer that switches by
itself before the breakpoint tokens. A new token.

**Status.** Anatomy and behavior accepted by Indiane on 28/10/2026. D-1 to D-6 of DSA-58 answered by
Indiane on 23/11/2026 and 26/11/2026; D-3 applied in DSA-115. API and semantics are reviewed in the pull request that brings them; the merge is the
approval.

---

## P106 — Up to two reruns of a browser test shard after a network change

**Technical conflict.** The browser tests fail now and then on the Azure agents with "Failed to
fetch dynamically imported module", in Vitest 4 and in Vitest 5 (P102). The Playwright provider,
with `VITEST_PW_DEBUG`, shows the cause: in build 612149, Vite served the test file with `200 OK`,
and 213 ms later Chromium failed 116 module requests with `net::ERR_NETWORK_CHANGED`. The agents
are not containers and share their host with other jobs. Chromium on Linux drops every request in
flight, localhost included, when an address or interface of the host changes
(`TransportClientSocketPool::OnIPAddressChanged` in `net/socket/transport_client_socket_pool.cc`).
At the Chromium of Playwright 1.62.1 (151.0.7922.34), no switch or feature turns that off on Linux,
and the Chromium bug 41144540 answers it as by design. Running one file at a time
(`--no-file-parallelism`) did not avoid it and made the run five times slower.

**Decision.**

- In the `Component tests (Chromium)` step of `azure-pipelines.yml`, a test shard that fails is run
  again, **up to twice**, each time only when the only failures of its last attempt come from the
  network change: each failed file failed to
  load and the cause of its own error in the log is "Failed to fetch dynamically imported module",
  for the file or for a module it loads first, such as the Storybook setup; no test failed; and
  every unhandled error is a Vitest tester that "did not become ready" while the log shows a module
  of the tester dropped with `net::ERR_NETWORK_CHANGED` (build 612881). `scripts/shard-rerun.mjs`
  decides it from the JSON report and the log of each attempt, holds the limit (`MAX_RERUNS`), and
  proves its own rules with probes (`--self-test`, in the repository checks of the pipeline).
- Any other failure fails the step at once, even next to a file that failed to load, and a shard
  that still fails after the second rerun fails the step.
- Each rerun, with its attempt number and its reason, is written to the log as an Azure warning.
- `VITEST_PW_DEBUG` stays on in that step, so the log shows whether `net::ERR_NETWORK_CHANGED` came
  with the failure. The infrastructure prints of the diagnosis leave.

**Reason.** The cause is outside the repository: the network of a shared host. A rerun limited to
that signature keeps every real failure as it is, and costs one shard, about two minutes, only when
the host changed its network. One rerun was not enough: in build 612908 the network of the host
changed twice, 1 min 40 s apart, the second time during the rerun.

**Impact.** Only the pipeline and the new `scripts/shard-rerun.mjs` change; the tests, the
configuration and `npm test` do not. Locally nothing changes.

**Out of scope.** `npm run test:package` in the Build stage, which can fail the same way (build
612025) and is not rerun. A dedicated agent or one whose network does not change during the job,
which removes the cause and is an infrastructure decision. Fewer module requests per import, such
as Font Awesome in one module, which changes `nph-icon` or the dependency configuration. A run that
hangs until the job timeout, which a rerun does not catch.

**Status.** Decided by Elvys on 29/10/2026 (rerun the shard, once) and changed by Elvys on
30/10/2026 (up to two reruns, with the same rule). Reviewed in the pull request that brings it; the merge
is the approval.

---

## P107 — `nph-progress`: API and semantics

**Technical conflict.** The accepted documentation (frame `4385:3186`, sets `4368:1532` and
`4368:1185`) gives one set with the Figma properties `tipo`, `tamanho`, `status`, `valor`,
`movimento`, `etapas`, `rótulo`, `valor em texto` and `ajuda`, and leaves the code API to the code.
Five points need a decision of their own:

- the bar must be read as a progress bar named by its label and described by its help text, and
  an id reference works only inside one shadow root, so a role on the host could not point at the
  texts the piece draws;
- the three types share one piece, and the status icon, the value text and the help text are
  optional texts whose words depend on the language of the page;
- in Figma `valor`, `movimento` and `etapas` are samples of continuous or open data, and success
  and error exist only at value 100 on the determinate type;
- the evidence says the indeterminate loop "runs only while there is no value and gives way to
  determinate at the first real value", without saying who switches;
- the minimum width of 48 px has no token, by decision of the accepted documentation.

**Decision.** `nph-progress` is a Web Component with **open Shadow DOM** (P01). It has no slot, no
event, no `::part` and no color property. Anatomy only through semantic tokens, the `progress/*`
ones. What it rejects renders nothing and emits `console.error` only in development, once per
cause — the rule of P66. The names follow P64.

1. **Properties.** `type` (`determinate`, the default, `indeterminate` or `steps`), `size` (`md`,
   the default, or `sm`) and `status` (`active`, the default, `success` or `error`), all three
   reflected because the internal CSS selects the parts by them. `value`, a number from 0 to 100,
   0 by default, read on `determinate`. `steps`, 3, 4 or 5, and `step`, the current one from 1 to
   `steps`, 1 by default, read on `steps`. `label`, `value-text` and `help`, the optional texts,
   already localized by the consumer: the piece writes no word of its own. The host `aria-label`
   names the bar when there is no `label`; it is read by a property whose attribute is
   `aria-label`, since a property called `ariaLabel` is the native ARIA reflection of the element.

2. **Semantics.** The `role="progressbar"` lives on the track, inside the shadow root, named by the
   label with `aria-labelledby` (or by the host `aria-label`) and described by the help text with
   `aria-describedby`. `aria-valuemin` is 0 and `aria-valuemax` 100. `determinate` gives
   `aria-valuenow` the value; `steps` gives it `round(100 * step / steps)`, 100 on success, so the
   current step counts, as it has the color of the done ones, and so does the errored one, since the
   text says which step it is; `indeterminate` omits it. `aria-valuetext` is `value-text`. The status
   icon, `circle-check` or `circle-xmark` in solid at `progress/icon-size`, is decorative.

3. **Invalid input.** A `type`, `size` or `status` outside the values; a `value` that is not a
   number from 0 to 100; success or error on `determinate` below 100, which the contract does not
   have, so `<nph-progress status="success">` alone, with its default 0, renders nothing; any status
   but `active` on `indeterminate`; a `steps` outside 3 to 5 or a `step` outside 1 to `steps`. An
   error without `help` renders and warns, because the contract requires the text and the text may
   arrive after the first render, as may the accessible name.

4. **Geometry.** The width is fluid: the host is 100% of the container with a minimum of `3rem`, the
   one literal measure of the CSS, written by decision of the accepted documentation and
   recorded in the header of `nph-progress.css`. Below 100 the indicator is `value%` minus
   `progress/track-gap`, never below zero, with the end stop, `progress/stop-size` on both sizes and
   never taller than the bar, at the end of the track; at 0 only the end stop remains; at 100 the
   indicator fills the track and the end stop goes.

5. **Motion.** The only motion is the indeterminate loop: one segment, a third of the track, one pass
   in `progress/loop-duration` with `progress/loop-easing`, from outside the left edge to outside the
   right edge, so it is never stopped in the middle, and back with no transition. It exists only on
   `type="indeterminate"`: the consumer switches `type` to `determinate` when the first real value
   arrives, which is how the loop "gives way". With reduced motion the loop stops and the segment
   rests at the start of the track, with the state word beside it (WCAG 2.3.3).

6. **Steps.** One equal segment per step, apart by `progress/segment-gap`, each as tall as the bar.
   On active the segments up to `step` are done and the rest pending; on error the done ones, the
   `step` one in error and the rest pending; on success all in success. The step counts are the
   three of the accepted Figma set; another count is a pending decision of Indiane (D-1 of DSA-65).

**Source.** Documentation `4385:3186`, sets `4368:1532` and `4368:1185` and page `1626:26` of the
Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 05/11/2026 with the Figma UX QA and the
textual audit approved. The property names, the semantics, the invalid-input rule and the choice of
who switches the type are a technical proposal of this implementation.

**Out of scope.** `nph-stepper`, a task list and a summary card, which the accepted documentation
leaves out of this piece. A width token. A free color. A new token.

**Status.** Anatomy and behavior accepted by Indiane on 05/11/2026. D-1 of DSA-65 waits for Indiane.
API and semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P108 — `nph-notification`: API and semantics

**Technical conflict.** The accepted documentation (frame `3442:10163`, set `3434:9035`, page
`1369:2`, close focus on solid `4207:1146`) gives one set with the Figma properties `placement`,
`severity`, `emphasis`, `layout`, `título`, `ações`, `ação secundária`, `fechar` and
`barra de tempo`, and leaves the code API to the code. Six points need a decision of their own:

- the booleans are texts and parts the consumer supplies, not states: the code has to say how the
  title, the actions, the close button and the time bar come in, and how the person's answer comes
  out;
- `nph-button` has no color property and no `::part` (P68), yet the contract asks for a ghost
  secondary action in the color of each severity, and a close button on solid with its own hover
  and a focus border without the halo;
- the toast that closes by itself has a time rule (WCAG 2.2.1), pause rules and exceptions
  (error, loading, an action), and the evidence does not say who runs the timer or who removes the
  element;
- single-line must reflow to stacked "once the text goes beyond one line", which the CSS alone
  cannot know;
- the evidence describes the announcement only for the toast, and the piece has an inline
  placement too;
- the toast region is described as a stack at the corner of the screen with its own gap, but it is
  not a piece of the set, and the minimum width of 320 px has no token.

**Decision.** `nph-notification` is a Web Component with **open Shadow DOM** (P01), CSS in its own
file imported `?inline`. It has no slot, no `::part`, no color property and no form association.
Anatomy only through semantic tokens, the `notification/*` ones. Invalid input renders nothing and
emits `console.error` only in development, one per cause while it lasts — the rule of P21 and
P66. The names follow P64.

1. **Properties.** `placement` (`inline`, the default, or `toast`), `severity` (`info`, the
   default, `success`, `warning`, `error`, `help`, `neutral` or `loading`), `emphasis` (`subtle`,
   the default, or `solid`) and `layout` (`stacked`, the default, or `single-line`), all four
   reflected because the internal CSS selects by them. `heading` is the Figma `título`, optional,
   and `description` is required; both are already localized by the consumer, and the piece writes
   no word of its own. The name is `heading`, not `title`, the global HTML attribute that the
   browser would show as a native tooltip. `action` and `secondary-action` are the text of the
   Figma `ações` and `ação secundária`; `hide-close` is the Figma `fechar` turned around, so that
   the default is the close button on; `close-label` is the accessible name of the close button,
   required while it is shown, as in `nph-dialog` (P87). `duration`, a number of milliseconds,
   6000 by default. `time-bar` is the Figma `barra de tempo`.

2. **Invalid input.** A value outside a list; an empty `description`; `loading` outside the subtle
   toast; a `duration` that is not 0 and is below 6000, negative or not a number; `secondary-action`
   without `action` where it would be drawn (not on single-line); `time-bar` outside a subtle toast, on error, on loading, with an action that is drawn or with
   `duration` 0; a visible close button with no `close-label`. What the Figma set says "has no
   effect" is not invalid, it is not drawn: the actions on solid and on loading, the secondary
   action on single-line and the close button on loading; and a valid `duration` on inline, on
   error, on loading or with an action is ignored.

3. **Events and who removes.** `nph-action` carries `detail.action`, `primary` or `secondary`, and
   `nph-close` carries `detail.source`, `close-button` or `timeout`, the vocabulary of
   `nph-dialog`. Both bubble and cross the shadow root; `nph-close` is cancelable. Without
   `preventDefault()` the notification hides itself with `hidden`; the consumer removes the element.
   The piece never removes itself and does not close after an action.

4. **Time.** A toast that closes by itself stays `duration` milliseconds, 6000 by default; 0 keeps
   it; below 6000 is invalid (WCAG 2.2.1). The piece runs the timer: it pauses while the pointer is
   over the toast and while focus is inside it, and goes on with what was left. Error, loading and a
   toast with an action never close by themselves, whatever `duration` says. When the consumer
   cancels `nph-close` after a timeout, the toast stays and the time does not restart.

5. **Announcement.** The host is `role="alert"` on error and warning and `role="status"` on the
   others, and never takes or moves focus. The evidence specifies this for the toast; applying the
   same rule to inline is an extension of this piece. The severity icon is decorative. The close
   button is an icon-only `nph-button`, named by `close-label`, with the tooltip of that piece.

6. **Reflow.** A single-line notification measures its text on a hidden twin that does not wrap,
   and takes the stacked layout while everything does not fit on one line, with the action below
   the text. The width of a toast stays the one of the layout it declared. The mark is internal, not
   API.

7. **Touch.** With `pointer: coarse` the actions take the size large of `nph-button`, and the touch
   area of the close grows to `control/height-large` with no change in its drawing.

8. **Composition: the public tokens of `nph-button`.** Nothing inside is reimplemented and no
   inner piece changes. `nph-button` has no color property and no `::part`, so the colors of the
   contract go through the public custom properties it already reads, set only on the element inside
   the notification, never on the page: the pattern of `nph-dialog` (P87) and `nph-toolbar` (P104).
   - The secondary action is a ghost `nph-button`, primary, and danger on error, and its
     `color/primary-on-surface` and `color/primary-surface` (or `color/destructive-on-surface` and
     `color/destructive-surface`) point at `notification/<severity>-action-foreground` and
     `notification/<severity>-action-background-hover`. This goes one step beyond the precedent: the
     dialog and the toolbar point component tokens of the button, but the ghost exists only in
     primary, secondary and danger and no component token of the button carries the color of the
     other severities, so a semantic token of the button is pointed.
   - The close on solid points `color/secondary-foreground` at the text color,
     `icon-button/secondary-ghost-background-hover` at the contract color mixed to the opacity of
     `notification/close-background-hover-opacity`, `focus/border` at
     `notification/close-focus-border`, `focus/halo` at transparent and `border/width` at
     `notification/close-focus-border-width`, which only the focus border of the button reads.
   - The main action is the `nph-button` of the type of the severity, solid, and primary on neutral;
     the spinner and the skeleton keep their own tokens. No token is created or changed.

9. **Geometry and elevation.** The inline notification takes the width of its area. The toast is
   `notification/toast-width` stacked and `notification/toast-width-max` single-line, never wider
   than its container, and uses `elevation/modal` directly, because an effect style is not a variable
   and the build does not accept a shadow alias; in dark mode `shadow/color` is transparent, so the
   toast has no shadow. The minimum of 320 px of the contract has no token: it holds by construction,
   since the width of the toast comes from its token.

10. **The toast region is not a piece.** It is the container of the consuming application, at the
    bottom-right corner, with `notification/stack-gap` between the toasts, at most three visible, the
    newest next to the corner and in front. The CSS of the piece does not read `notification/stack-gap`.
    The sheet teaches how to build the region. A loading toast turns into success or error in the same
    toast when the consumer changes `severity`. Whether the region becomes a piece is pending decision
    D-1 of DSA-63.

11. **The time bar.** An `nph-skeleton` line, stopped, decorative, as the Figma set shows it, until
    `nph-progress` (DSA-65) is wired in; that is left for later, as are `nph-link`, for an action
    that navigates, and `nph-alert-dialog`, for what needs an answer.

**Source.** Documentation `3442:10163`, set `3434:9035` and page `1369:2` of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 04/11/2026 with the Figma UX QA and the textual audit
approved, and the appendix points answered. The property names, the invalid-input rule, the events,
who runs the timer and who removes the element, the reflow by measurement, the announcement on inline
and the use of the public tokens of `nph-button` are a technical proposal of this implementation.

**Out of scope.** The toast region as a piece, a toast manager or a queue, `nph-alert-dialog`,
`nph-progress` in the time bar, `nph-link`, a width token for the minimum of 320 px, a free color and
a new token.

**Status.** Anatomy and behavior accepted by Indiane on 04/11/2026. D-1 of DSA-63 waits for Indiane
and does not block the piece. API and semantics are reviewed in the pull request that brings them;
the merge is the approval.

**Amendment of 25/11/2026 (P140, DSA-100).** D-1 was answered: the toast region is the `nph-toast-region`, a piece of its own, so
item 10 no longer holds ("the toast region is not a piece", the container of the consuming application, `notification/stack-gap`
between the toasts). The region places the toasts with `toast-region/gap`, `toast-region/inset` and `toast-region/inset-compact`.
Item 4 gains one pause condition: the `paused` property, which the region sets for the pointer on the region, the focus inside it and
an open modal dialog. Item 5 changes only for the toast inside the region, which has no role of its own because the region
announces it; the inline toast keeps it. Item 3 gains the source `escape`. This note is a supersession record; the items above stay
as the history of P108.
**Amendment of 26/11/2026 (DSA-103).** `notification/stack-gap` left the tokens: the region reads `toast-region/gap`, so the token had no
reader. The mentions of it above, in the amendment of 25/11/2026 and in P140 are the history of the decision. Nothing else of P108 changes.

---

## P109 — `nph-breadcrumb`: API and semantics

**Technical conflict.** The accepted documentation (frame `4512:4741`, sets `4490:2886`, `4490:2678`
and `4490:2697` and separator `1635:16`) gives the Figma properties `niveis`, `ícones`, `tipo`,
`state`, `rótulo` and `ícone`, and leaves the code API to the code. Six points need a decision of
their own:

- the path is a list of levels, each with a text, a destination and an optional icon, and the last
  one is not a link: the code has to say how that list goes in, since a slot could not enforce "every
  level above has an `href`, the current page has none";
- in Figma `niveis` is `2`, `3`, `4` or `recolhido`, a count of levels and a mode in one property,
  and the evidence says "use collapsed when the trail does not fit the width" without saying who
  decides;
- the ellipsis opens the hidden levels in an `nph-dropdown-menu`, which needs a trigger by `for`
  in the same root, writes `aria-haspopup` and `aria-expanded` on it, and fires `nph-item-select`,
  while the trail must behave as a list of links, where an activated level is a navigation;
- the menu width hugs the widest option between a floor and a ceiling, and `nph-dropdown-menu` keeps
  a fixed width of `layout/input-width` until a round of its own (accepted point 4 of the evidence);
- the contract says nothing about a trail with 5 or more levels that is not collapsed, nor about an
  icon in the menu of the hidden levels;
- the piece has no loading state, by decision of the accepted documentation, and a trail that does
  not fit is a layout decision of the page.

**Decision.** `nph-breadcrumb` is a Web Component with **open Shadow DOM** (P01). It has no slot, no
event, no `::part` and no color property. Anatomy only through semantic tokens, the `breadcrumb/*`
ones and the global focus ones. What it rejects renders nothing and emits `console.error` only in
development, once per cause — the rule of P66. The names follow P64.

1. **`levels` is a property.** The path is a list of `{ label, href?, icon? }`, from the first level
   to the current page, set by property only (no attribute, no slot): a list of objects does not
   serialize to an attribute, and a slot per level could not check the rule of the last level. The
   last level is the current page. The texts are already localized by the consuming application: the
   piece writes no word of its own. The first level reads "Home", as the evidence says.

2. **`collapsed` is a boolean chosen by the consumer.** It is the Figma `niveis=recolhido`, and it
   reflects, so the consumer can style and check the state. Off, the trail draws every level and
   accepts 2, 3 or 4, the counts of the accepted Figma set; more than 4 renders nothing (D-1).
   On, it draws the first level, the ellipsis and the last two levels, and the levels in between go
   to the menu; it needs 4 levels or more, since with 3 there would be nothing to hide. The
   consumer chooses it because the width is the page to know: the piece does not measure itself,
   so it never changes shape without the page asking, and the same `levels` renders the same trail.

3. **Icons: all or none.** `icon` on a level is the core name of an `nph-icon` and has the Figma
   rule `ícones=com`: every level has its own, in the light style on a link and the solid style on
   the current page, in the color of its label. A trail with an icon on only some of the levels, or
   with an icon outside the core, renders nothing. The menu of the hidden levels carries no icon,
   because the contract does not say it does (D-2).

4. **`href` above the current page, none on it.** Every level above the current page is a link and
   needs an `href`; the current page is text with `aria-current="page"` and has none. A level that
   breaks it renders nothing: a link with no destination is a dead end, and a current page that
   leads somewhere is the link to itself that the evidence forbids. The `href` is also parsed as the
   browser would (`new URL(href, document.baseURI)`) and only `http:`, `https:`, `mailto:` and `tel:`
   are taken, so `javascript:` and its obfuscated spellings, such as `java` plus a line break plus
   `script:`, render nothing: the path may come from untrusted data, and it reaches both the visible
   link and the anchor the menu clicks. It is the rule of the link cell of `nph-table`.

5. **The accessible name.** `label` names the navigation landmark; the host `aria-label` does it
   when there is no `label`, read by a property whose attribute is `aria-label` (as in P107), since
   a property called `ariaLabel` is the native ARIA reflection of the element. A trail with neither
   renders and warns once in development, because the name may arrive after the first render, as in
   P107. `ellipsis-label` is the accessible name of the ellipsis button, and it is required on the
   collapsed trail, since the icon has no text; without it the collapsed trail renders nothing.

6. **The ellipsis is a native button of the shadow root.** The `nph-dropdown-menu` beside it finds
   the button by `for` in the same root (P77, P92) and writes `aria-haspopup="menu"` and
   `aria-expanded` on it. The open state of the button is read from `aria-expanded` in CSS, so the
   hover look stays while the menu is open. It is a native `button` and not an `nph-button` because
   the `nph-button` does not pass `aria-haspopup` and `aria-expanded` to its inner button (a known
   limit of `nph-dropdown-menu`), and the open look of the ellipsis depends on them. Its target is
   `breadcrumb/ellipsis-target-size`.

7. **A hidden level activated is a native click.** The `nph-item-select` of the menu does not leave
   the trail: the piece stops it and clicks a hidden anchor of its own shadow root, set to the `href`
   of the chosen level. The result travels the way a visible link does, a native `click` that bubbles,
   is `composed` and cancelable, and a router that listens to the click on the document handles it
   as it handles a link. The piece fires no event of its own and adds no API to be told apart from a
   link. The limit is recorded in the sheet: `target` and the modifier keys do not apply to a click
   made by code.

8. **The width of the menu.** The `nph-dropdown-menu` panel reads its width from
   `--nph-layout-input-width`, the one custom property it already exposes for that, and P02 forbids
   reaching into its inside. The breadcrumb sets that property on its own menu element:
   `breadcrumb/menu-max-width` for every browser, so the menu never passes the ceiling and the text
   is cut by the ellipsis the menu already draws; and, under
   `@supports (inline-size: calc-size(fit-content, size))`,
   `calc-size(fit-content, clamp(breadcrumb/menu-min-width, size, breadcrumb/menu-max-width))`, which
   hugs the widest option between the floor and the ceiling. The floor and the ceiling are
   `breadcrumb/menu-min-width` and `breadcrumb/menu-max-width`. It holds only in the breadcrumb: the
   `nph-dropdown-menu` keeps its fixed `layout/input-width` until a round of its own, as the evidence
   says. Where `calc-size()` does not exist, the menu keeps the ceiling as a fixed width, as the
   `nph-dropdown-menu` does by itself: the hug and the floor do not hold, and the sheet records it.
   A `fit-content(<length>)` middle step was not kept: a browser that lacks `calc-size()` may lack it
   too, and an invalid width would leave the panel with no ceiling.

9. **One line.** The trail is `nowrap` and never shrinks. A trail that does not fit is a trail the
   page must collapse, and the sheet records that the choice is the consumer's. Collapsing by itself
   would need a measure the piece cannot read before it renders, and would change the shape of the
   trail with no one asking.

10. **Right-to-left.** The chevron of the separator mirrors by `:dir(rtl)`, as the evidence says;
    the order of the levels follows the reading direction of the page.

11. **Loading.** The piece has no loading state. During loading, a line of `nph-skeleton` takes the
    place of the trail, as a documentation rule that the consuming application applies.

12. **Invalid input.** A `levels` that is not a list or has fewer than 2 levels; more than 4 levels
    on a trail that is not collapsed; a collapsed trail with fewer than 4 levels; a level without
    `label`; a level above the current page without `href`, or the current page with one; an `icon`
    outside the core or on only some of the levels; a collapsed trail without `ellipsis-label` — each
    renders nothing and emits `console.error` only in development, once per cause: a re-render with
    the same input stays silent, and a fixed input draws again with no leftover. A trail without an
    accessible name renders and warns once.

**Source.** Documentation `4512:4741`, sets `4490:2886`, `4490:2678` and `4490:2697` and separator
`1635:16` of the Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 06/11/2026 with the Figma UX
QA and the textual audit approved, and the points of its approval page. The property names,
the shape of `levels`, the semantics, the invalid-input rule, the native click of a hidden level and
the way the menu width is applied are a technical proposal of this implementation.

**Out of scope.** An `nph-link`: the link stays an inner piece of the breadcrumb until it exists. An
icon in the menu of the hidden levels. The radius of the menu and the focus border of the menu item,
which a round of `nph-dropdown-menu` reviews. A trail of 5 or more levels without `collapsed`. A
collapse by width done by the piece. A loading state. A new token.

**Pending decisions for Indiane.**

- **D-1 — 5 or more levels without collapsing.** The accepted set draws 2, 3 or 4 levels, or the
  collapsed trail. The code refuses 5 or more levels on a trail that is not collapsed and asks for
  `collapsed`. If the product has paths that long and wants them drawn in full, the contract needs
  new counts; Figma does not have them.
- **D-2 — an icon in the menu of the hidden levels.** The contract says the menu has no header and
  no group label, and says nothing about the icon of each level. The code draws the hidden levels as
  text only, even when the trail has icons. If the menu should carry the icon of the level, Indiane
  decides, and it is a round of the breadcrumb and of the item of `nph-dropdown-menu`.

**Status.** Anatomy and behavior accepted by Indiane on 06/11/2026. D-1 and D-2 wait for Indiane.
API and semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P110 — `nph-navigation-menu`: API and semantics

**Technical conflict.** The accepted documentation (frame `3977:7913`, sets `3969:7897`, `3957:6662` and
`3957:6722`) gives the Figma properties `largura`, `aberto`, `tipo`, `state`, `rótulo`, `ícone`, `título`,
`descrição` and `mostrar descrição`, and leaves the code API to the code. Eight points need a decision of
their own:

- the bar is composition: how many top items, groups and links there are is not a property, and a slot
  could not enforce "a trigger has groups, a group has links, a link has a destination";
- `largura` is a mode of the piece (`larga` and `estreita`), and the evidence says "use narrow when the
  items do not fit on one line" without saying who decides;
- `aberto` is one Figma property, but it means the panel of one of several triggers when wide and the
  vertical list when narrow;
- the evidence has the state `atual` for the top item of both types, a trigger included, and does not say
  who turns it on for a trigger, which is a button that goes to no page;
- the Menu button is the `nph-icon-button`, and the evidence gives it `aria-expanded`, while `nph-button`
  does not pass `aria-expanded` to its inner native button (the limit P109 point 6 records for the
  ellipsis of the breadcrumb);
- the evidence closes the panel 0.5 s after the pointer leaves and opens it after 0.3 to 0.5 s, and asks
  for `motion/hover-delay`, which is 300 ms and has no semantic token for 500 ms;
- the evidence does not say how a trigger and its groups show in the narrow list;
- the evidence has no motion for the arrow or for the panel.

**Decision.** `nph-navigation-menu` is a Web Component with **open Shadow DOM** (P01). It has no slot, no
event, no `::part` and no color property. Anatomy only through semantic tokens, the `navigation-menu/*`
ones and the global ones the evidence names (focus, `state/disabled-opacity`, `elevation/dropdown`, the
text roles). What it rejects renders nothing and emits `console.error` only in development, once per
cause — the rule of P66. The names follow P64.

1. **`items` is a property.** The top items are a list: a link item is `{ label, href, current?,
   disabled? }` and a trigger item is `{ type: 'trigger', label, value?, groups, disabled? }`; a group is
   `{ label?, links }` and a link is `{ title, href, description?, icon?, current?, disabled? }`. Set by
   property only (no attribute, no slot): a list of objects does not serialize to an attribute, and a slot
   could not check the rule of each level. The texts are already localized by the consuming application:
   the piece writes no word of its own. `href` takes `http:`, `https:`, `mailto:`, `tel:` or a relative
   address, parsed as the browser would (`new URL(href, document.baseURI)`), so `javascript:` and its
   obfuscated spellings render nothing; it is the rule of `nph-breadcrumb` (P109 point 4) and of the link
   cell of `nph-table`. A disabled link needs no `href`.

2. **`narrow` is a boolean chosen by the consumer.** It is the Figma `largura=estreita`, and it reflects.
   The piece does not measure itself: the width is the page's to know, so it never changes shape without
   the page asking, and the same `items` renders the same bar. It is the rule of `collapsed` in P109
   point 2. A narrow bar needs `menu-label`, the accessible name of the Menu button, and renders nothing
   without it.

3. **`open` and `active`.** `open` is the Figma `aberto=sim`, a boolean that reflects: wide, it shows the
   panel of the active trigger; narrow, the list. The piece turns it on and off, and the consumer may set
   it. `active` is the `value` of the trigger whose panel `open` shows; a trigger without `value` has its
   index as text, and an empty or unknown `active` falls back to the first trigger that is not disabled.
   A click on a trigger writes both. The piece fires no event: the consumer needs none to draw the bar,
   and the evidence defines none. A bar that changes width while open closes.

4. **The current state.** `current` on a link, the top one or a panel one, marks the page. A menu has one
   current page, and more than one renders nothing. The state `atual` of a trigger is **derived**: a
   trigger shows as current when its panel holds the current link, so there is a single place that says
   where the person is (D-2). The link carries `aria-current="page"`; a trigger that holds the current
   link carries `aria-current="true"`, which is the section and not a page. The indicator is a part of its
   own, hidden from assistive technology, and always comes with the current text color (WCAG 1.4.1). A
   current item does not change on hover: the evidence has no hover state for it. The current panel link
   draws its icon solid, since solid marks the active item (AGENTS.md); the icon of the other links stays
   light, and it does not swap to solid on hover, as the item of `nph-dropdown-menu` does, because the
   evidence gives the icon a hover color and no swap.

5. **The accessible name.** `label` names the navigation landmark; the host `aria-label` does it when
   there is no `label`, read by a property whose attribute is `aria-label` (as in P107 and P109 point 5).
   A bar with neither renders and warns once in development, because the name may arrive after the first
   render. A trigger is named by its label, and a panel link by its content: the title and, when it has
   one, the description. A link is not given `aria-labelledby` on its title, because the visible
   description would then be outside its name (the axe rule `label-content-name-mismatch`).

6. **Disclosure navigation.** A `nav` with a name; each trigger is a native `button` with `aria-expanded`
   and `aria-controls` pointing to its panel, in the same shadow root. The panel comes right after its
   trigger in the DOM, so it is in the Tab order right after it, and a closed panel is out of it. Enter
   and Space open and close it; Esc closes it and gives the focus back to the trigger; a click outside, and
   the focus leaving the bar, close it; following a link closes it. There are no arrow keys: it is not a
   menubar, as the evidence says.

7. **The layer.** The panel is a `popover="manual"`, so it lives in the top layer, as the balloon of
   `nph-tooltip` (P77) and the panel of `nph-dropdown-menu` (P92): no `z-index` and no clipping by an
   ancestor. It opens `navigation-menu/panel-offset` below its control, aligned to its start edge (the
   right one in right-to-left writing), and never leaves the window sideways. It follows the trigger on
   scroll and resize. It never turns up: the bar is always at the top of the page, which the evidence
   says. The wide panel hugs its content; the narrow panel and the panel link take
   `navigation-menu/panel-width`, as the evidence says. In a window narrower than its content the groups
   shrink to fit it. It does not depend on the `nph-popover` (DSA-67).

8. **The pointer.** A trigger opens when the mouse rests on it for `motion/hover-delay`, and the panel
   closes the same time after the pointer leaves the trigger and the panel, and stays open while the
   pointer is over either. The evidence asks for 0.5 s to close and has no semantic token for it:
   `motion/hover-delay` is 300 ms and `core/duration-delay-long` is 600 ms, and a component never reads
   `core/*`. The piece reads `motion/hover-delay` for both, read the way `nph-tooltip` reads it, and the
   difference is the pending decision D-4. A click on a trigger the pointer opened keeps it open until
   another click, so the click that follows a hover does not close what it just meant to open. Touch and
   pen open by click only.

9. **The Menu button.** It is a native `button` in the shadow root, with `aria-label` from `menu-label`,
   `aria-expanded` and `aria-controls`, drawn with the tokens of the secondary ghost `nph-icon-button`
   (`icon-button/secondary-ghost-background-hover`, `color/secondary-foreground`),
   `control/height-default` square, `radius/control` and the global focus tokens, with the `bars` icon and
   an `nph-tooltip` with `relation="name"` and the same text, as every icon-only button carries (P86). It
   is a native `button` and not an `nph-button` for the reason of P109 point 6: the `nph-button` does not
   pass `aria-expanded` to its inner button, and the evidence gives the Menu button `aria-expanded`. The
   look of the open button is read from `aria-expanded` in CSS.

10. **The narrow list.** It opens the same items as a vertical list in a panel `panel-width` wide. Each
    trigger shows as a group: its label is the label of the group (drawn as the group label of
    `nph-dropdown-menu`, by a CSS replica, since `nph-dropdown-menu` is one tag, P92, and its label cannot
    be imported), followed by its groups and links; the top links come together in one section; the
    sections are separated by a horizontal `nph-separator`, `group-gap` apart. The current link is marked.
    The evidence does not say how a trigger shows here (D-1).

11. **Motion.** The evidence has no motion for the arrow or the panel, so the arrow does not turn and the
    panel enters and leaves with no transition (D-3).

12. **Invalid input.** An `items` that is not a list or is empty; an item with a `type` other than `link`
    and `trigger`; a link or a panel link without `label` or `title`; a link without `href` that is not
    disabled, or with a protocol other than the four; a trigger without `groups` or a group without
    `links`; an `icon` outside the core; two triggers with the same `value`; more than one current link;
    a narrow bar without `menu-label` — each renders nothing and emits `console.error` only in
    development, once per cause: a re-render with the same input stays silent, and a fixed input draws
    again with no leftover. A bar without an accessible name renders and warns once. A missing
    `motion/hover-delay` opens and closes on hover with no wait and reports it once.

**Source.** Documentation `3977:7913` and sets `3969:7897`, `3957:6662` and `3957:6722` of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 03/11/2026 with the Figma UX QA and the textual audit approved,
and the twelve points of its appendix answered as recommended. The property names, the shape of `items`,
the semantics, the invalid-input rule, the derived current state of the trigger, the use of
`motion/hover-delay` for closing and the narrow list are a technical proposal of this implementation.

**Out of scope.** A featured card inside the panel, a menubar pattern and more than one level of panels,
as the task says. A new token. A change in `nph-dropdown-menu`, `nph-icon-button`, `nph-separator` or
`nph-icon`. A collapse by width done by the piece. A motion for the arrow or the panel.

**Pending decisions for Indiane.**

- **D-1 — a trigger in the narrow list.** The evidence says the Menu button opens "the same items as a
  vertical list" and does not say how a trigger and its groups show. The code shows each trigger as a
  group, with its label as the group label, and its links below. If the list should fold the groups of a
  trigger, Indiane decides.
- **D-2 — who turns on the current state of a trigger.** The evidence has the state `atual` for the top
  item of both types. The code derives it from the current link in the panel. If a trigger should be
  marked current on its own, a new field would be needed. **Confirmed by Indiane on 23/11/2026
  (DSA-62, D-2):** a trigger is current when its panel holds the current link, with no field of its own; only the
  page carries `aria-current`.
- **D-3 — motion.** The evidence has no motion for the arrow or the panel. The code has none: the arrow
  does not turn and the panel enters and leaves with no transition.
- **D-4 — the closing wait.** The evidence says 0.5 s to close and the token `motion/hover-delay` is
  300 ms, with no semantic token for 500 ms. The code uses `motion/hover-delay` for opening and closing.
  If the closing wait must be 500 ms, a token is needed, and tokens come from Figma. **Answered on
  2026-11-09; see P114 (item 7).**
- **D-5 — the contrast of the current text in dark mode.** `navigation-menu/current-foreground` is
  `color/primary-hover`, which in the dark scheme resolves to a dark shade in four brands, over the dark
  bar (1.49:1 to 2.16:1). The `Brands` story carried `BRAND_CONTRAST_EXCEPTION`, as the sidebar item and
  the dropdown menu did for the same token (DSA-36, D2). **Answered on 2026-11-09:** the token is
  `color/primary-text` and the exception left the story (P114).

**Status.** Anatomy and behavior accepted by Indiane on 03/11/2026. D-1 to D-5 of DSA-62 are answered: D-4 and D-5 and D-1 and
D-3 on 09/11/2026 (P114) and D-2 on 23/11/2026. API and
semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P111 — `nph-popover`: API and semantics

**Technical conflict.** The accepted documentation (frame `4749:5857`, set `4727:1544`) gives the
Figma properties `lado`, `alinhamento`, `seta`, `tamanho`, `descrição`, `corpo`, `fechar` and
`rodapé`, and leaves the code API to the code. Seven points need a decision of their own:

- the popover is anchored to a trigger that stays outside it, and the evidence asks the trigger to
  carry `aria-haspopup`, `aria-expanded` and `aria-controls`: the code has to say how the two find
  each other, and where an id reference can point, since the surface lives in a shadow root;
- the trigger in the open state takes the `hover-active` look with no new `nph-button` variant
  (accepted point 18), and `nph-button` paints that state only inside its own shadow root, from its
  own `:hover`, and does not pass `aria-haspopup` and `aria-expanded` to the native button (a known
  limit of the `nph-dropdown-menu` sheet);
- the evidence says the popover closes with Esc, a press outside, the close button or the footer
  action and that the focus returns to the trigger, and says nothing about the focus on open, about
  Tab, about what a footer action is, or about the event;
- the offset is 4 and the arrow is 8 tall and 16 wide, with no word on where they meet;
- the footer buttons are compact and go back to the default size on a touch screen, and the buttons
  are the consumer's, so the size attribute cannot be set by the popover;
- the title and the description are bound in Figma to core typography, and the popover consumes no
  core token;
- a surface that does not fit on the side asked for, or in the window, needs a rule, and the
  contract is silent.

**Decision.** `nph-popover` is a Web Component with **open Shadow DOM** (P01). Anatomy only through
semantic tokens: the `popover/*` ones, `elevation/dropdown`, the motion roles and the text roles. It
has no `::part` and no color property. What it rejects renders nothing and emits `console.error`
only in development, once per cause: the rule of P21. The names follow P64.

1. **The trigger is found by `for`, in the same root.** The popover looks the element up by id with
   `getRootNode()`, like `nph-tooltip` (P77) and `nph-dropdown-menu` (P92), one frame later when it
   was rendered right after. The trigger stays outside the component. The popover writes
   `aria-haspopup="dialog"` (unless the trigger already has one), `aria-expanded` and
   `aria-controls` on it and removes what it wrote when it leaves. `aria-controls` points to the id
   of the popover **host**, which the popover generates when the consumer gave none: the surface is
   in the shadow root, and an id reference does not cross it (D-3). A disabled, `aria-disabled` or
   loading trigger opens nothing.

2. **The open trigger is a state of `nph-button`, not a variant (Q1, option A; amends P68).** An
   `nph-button` that carries `aria-haspopup="dialog"` and `aria-expanded="true"` on the host draws
   the `hover-active` state, icons included, through an internal `data-nph-open` marker, and hands
   `aria-haspopup` and `aria-expanded` to its native button, which is the element with a role. It is
   a state read from the attributes, so the API of `nph-button` does not change: the two attributes
   are observed with `observedAttributes`, not declared as properties. The scope is deliberately the
   value `dialog`: the trigger of an `nph-dropdown-menu` carries `menu` and keeps its look and the
   limit its sheet records (D-2). `aria-controls` stays on the host: it cannot cross the shadow root
   of the button either. The task does not list `nph-button` among the pieces it does not change.

3. **`open`, `heading` and `description`.** `open` reflects; the trigger toggles it and the consumer
   may set it. `heading` is required, already localized, always visible: the `<h2>` of the surface
   and its accessible name by `aria-labelledby`. `description` is optional and is the
   `aria-describedby`. The surface is a **non-modal `dialog`**: no `aria-modal`, no inert page, no Tab
   trap. The piece writes no word of its own.

4. **`side`, `align`, `arrow` and `size` reflect.** The consumer states what it asks for and the
   internal CSS selects by it. The side the surface **resolved to** is `data-side` on the surface, not
   on the host, so a turn does not rewrite what the consumer set. `side` is `bottom` (default), `top`,
   `right` or `left`; `align` is `start`, `center` (default) or `end`; `size` is `sm`, `md` (default)
   or `lg` and changes only the width. A value outside a list renders nothing.

5. **Placement and the turn.** The surface is a `popover="manual"`, so it lives in the top layer: no
   `z-index`, no clipping by an ancestor, as the `nph-dropdown-menu` panel (P92). JavaScript sets its
   `top` and `left` from the trigger. The distance is `popover/offset` as a margin on the edge that
   faces the trigger. The surface turns to the **opposite side when the one asked for does not fit and
   the opposite has more room**, never leaves the window, follows the trigger on scroll and resize,
   and is hidden while the trigger is out of the window. The sides are physical; `start` and `end`
   follow the writing direction on the top and bottom sides, and are the top and the bottom on the
   others. The height follows the content and is not constrained.

6. **The arrow.** Off by default and decorative (`aria-hidden`). It is an inline SVG whose view box
   carries the direction, so no rotation is written and no literal enters the CSS; it is
   `popover/arrow-width` by `popover/arrow-height`, filled in `popover/background`, outlined in
   `popover/border` on its two slanted edges only (`vector-effect: non-scaling-stroke`), and its base
   overlaps the border by one border width so the fill covers the border under it. It keeps
   `popover/arrow-inset` from the corner with `start` and `end` and sits in the middle with `center`.
   When the window pushes the surface sideways, the arrow slides back by the same amount, never
   closer to a corner than the inset, so the tip still points to the trigger. **With the arrow, the
   tip keeps `popover/offset` from the trigger and the surface sits one arrow height further**: the
   only reading that does not overlap the two measures (D-1).

7. **Close and focus.** It closes with Esc, a press outside the surface and the trigger, the close
   button, the footer action, or the focus leaving the popover for the page. The `nph-close` event
   (`bubbles`, `composed`, `cancelable`, `detail: { source }` with `escape`, `outside`, `close-button`
   or `focus-out`) is fired before the close when the person asks, and `preventDefault()` keeps it
   open: the shape of `nph-dialog` (P87). The trigger, a footer action and `open` set from code never
   fire it; **a footer action closes the popover because the consumer sets `open` to `false` in the
   handler of its button**, so no attribute is invented on the button. The focus returns to the
   trigger on any close in which it was inside the popover, which covers Esc, the close button and
   the footer action; a press outside and the focus leaving leave it where the person put it. Esc
   runs in the bubbling phase, after the controls of the body, so a control that used the key (an open
   `nph-select` list) keeps it; with more than one popover open it belongs to the last one shown; it stops
   at the popover and does not reach a dialog around it (P77, item 4). While the surface leaves, it is
   `inert`: it is still in the top layer, but takes no focus and no click. Closing on the focus
   leaving is an addition of this decision: the contract lists four closes, and a non-modal surface
   that stays open over the content after Tab would cover it.

8. **Focus on open: the rule of P87.** The first element with `autofocus` in the body or the footer;
   otherwise the first focusable element of the body, then of the footer, then the close button, then
   the surface itself (`tabindex="-1"`), looking into open shadow roots and slots. The rule runs again
   once the pieces have drawn, only for the same opening and only if the focus is still where it put
   it. The helpers are copied from `nph-dialog`: there is no shared helper.

9. **Parts.** The default slot is the body (`nph-field`) and the `footer` slot takes the actions; both
   are shown only when they have content, and **the divider comes with the footer**: with no footer
   there is none. `closable` draws the close button, a compact ghost secondary `nph-button` with the
   `xmark` icon (the `nph-icon-button` of the contract is the icon-only `nph-button` since DSA-43),
   and `close-label` is its accessible name, required while it is shown: without it the popover draws
   with no button and says why, as `nph-dialog` does.

10. **Compact footer buttons go back to the default size on a touch screen.** Under
    `@media (pointer: coarse)` the footer redefines `--nph-control-height-compact` as
    `--nph-control-height-default`, with no new value: the slotted buttons inherit it. It is the
    precedent of P87, which redefines tokens in scope. It holds because the compact rule of
    `nph-button` changes only its internal height variable.

11. **Typography: semantic roles.** The title is `text/label-lg` (16, 24, medium) and the description
    `text/body-sm` (12, 16, regular): the semantic roles whose composition equals the core values
    bound in Figma (`core/size/300`, `core/line-height/300` and `core/weight/medium`; `core/size/100`,
    `core/line-height/100` and `core/weight/regular`), since a component consumes no core token. The
    `use` of `text/label-lg` in `design.md` says it is not for titles (D-4).

12. **Not clipped, not nested.** The surface has `overflow: visible`, so the focus ring of an inner
    piece is not cut. Its parts are its own: there is no `nph-card` inside, as the evidence says. A
    popover inside a dialog is out of scope.

13. **Invalid input.** A `for` that is empty or matches no element in the same root, an empty
    `heading`, and a `side`, an `align` or a `size` outside the lists — each renders nothing and emits
    `console.error` only in development, once per cause while it lasts. A `closable` with no
    `close-label` draws without the button and emits an error.

**Source.** Documentation `4749:5857` and set `4727:1544` of the Figma file `DS-IA-NEPHOS 5.0`,
accepted by Indiane on 06/11/2026 with the Figma UX QA and the textual audit approved, and the points
of its approval page. The property names, the way the trigger is bound, the close rules the evidence
leaves open, the focus rule, the placement and the arrow geometry are a technical proposal of this
implementation.

**Effects on other pieces.** The accepted tokens move three things the task asked to check, and none
needed a new token. `nph-field` draws its error message in `status/error-text` instead of
`status/error`: light is unchanged, dark goes from 3.37:1 to 4.69:1 over the popover, and its test and
sheet read the new token. `nph-dialog` takes `space/inline-loose` at 12 with no code change: its tests
read the token, so the footer actions are 12 apart. The indent of the group selection demo of
`nph-checkbox` reads the same token and goes from 16 to 12: no test asserts the 16, and the indent is a
demonstration frame that is not a precedent for component CSS, so it is accepted at 12 with no token of
its own. `nph-label` keeps `status/error` on the required asterisk, as `design.md` says, and
`nph-dropdown-menu` is not changed.

**Out of scope.** A popover inside a dialog. A new variant of `nph-button`. A change of
`nph-dropdown-menu`. A token. A constrained height or a scroll of the surface. Any color property.

**Pending decisions for Indiane.**

- **D-1 — the distance with the arrow.** The contract gives the offset as 4 and the arrow as 16 by
  8, and does not say where they meet. The code keeps the tip 4 from the trigger and puts the surface
  one arrow height further. If she wants the surface 4 from the trigger, with the arrow overlapping
  the gap, it is her measure.
- **D-2 — the open look on the dropdown trigger.** The open look and the ARIA of the native button
  are scoped to `aria-haspopup="dialog"`. If the trigger of `nph-dropdown-menu` should look open
  too, she decides, and it belongs to a round of that piece.
- **D-3 — `aria-controls`.** It points to the popover host, because an id reference does not cross a
  shadow root. It does not block the pull request. **Noted by Indiane on 23/11/2026 (DSA-67, D-3):** it stays
  so, to be reviewed when the browsers ship a way for a reference to cross a shadow root.
- **D-4 — the title role.** The title is drawn in `text/label-lg`, which matches the accepted values
  exactly, while `design.md` says that role is not for titles. A role or tokens for the popover title
  is hers to give.

**Status.** Anatomy and behavior accepted by Indiane on 06/11/2026. D-1 to D-4 of DSA-67 are answered: D-1, D-2 and D-4 on
09/11/2026 (P114) and D-3 on 23/11/2026. API
and semantics are reviewed in the pull request that brings them; the merge is the approval.
---
## P112 — `nph-hover-card`: API and semantics

**Technical conflict.** The accepted documentation (frame `4422:2418`, component set `4406:1105`) gives the
Figma properties `abertura`, `seta`, `lado`, `texto do gatilho`, `título`, `descrição`, `meta`, `mostrar meta`
and `ícone da meta`, and leaves the code API to the code. Eleven points need a decision of their own:

- the trigger is a text link that the contract draws in every variant, with its own color, underline,
  typography and focus tokens (`hover-card/focus-border`, `hover-card/focus-halo`), and the content property
  is called `texto do gatilho`: the code has to say whether the piece wraps a link of the consumer, points to
  one by `for` as `nph-tooltip` does (P77), or renders the link itself;
- `título` could be the `title` attribute, which is the native tooltip of every element, and `mostrar meta`
  is a boolean that the code could take as a property of its own;
- the contract gives the wait to open (600 ms) and to close (300 ms), the pointer onto the card (WCAG 1.4.13),
  keyboard focus and Esc, and says nothing about what happens when the focus leaves, when a click follows the
  pointer, or when the card is closed from code;
- the contract fixes the distance of 4 from the link and the arrow of 16 by 8 at 16 from the corner, and says
  nothing about the side that does not fit, nor about the alignment of the card to the link when there is no
  arrow;
- the arrow overlaps the card by the width of its border, so the distance of the card is not the distance of
  the arrow;
- the card must not clip inside an ancestor with `overflow`, and the contract says nothing about a layer;
- the contract says the card is read only and that a screen reader user reaches the same content through the
  link, which the semantics of a dialog, a tooltip or a described link would contradict;
- the three required examples (profile, summary with an image, item with a status) need an avatar, an image
  and a badge in the card, and the Figma set has no slot for them: they are "by instance";
- the contract does not say what the piece does with an input it cannot draw;
- the contract has no event, and the evidence says the preview can be turned off;
- the contrast of the link in the dark scheme: point 9 of the contract names the Gerencial brand (2.71:1) and
  says the fix belongs to `color/primary` of that brand; the `Brands` story measured the same failure in other
  brands (up to 3.81:1).

**Decision.** `nph-hover-card` is a Web Component with **open Shadow DOM** (P01). It has no event and no
`::part`. Anatomy only through semantic tokens: the `hover-card/*` ones, the text roles, `elevation/dropdown`
and the global focus ones. What it rejects draws no card and emits `console.error` only in development, once
per cause — the rule of P66. The names follow P64.

1. **The default slot is the text of the link, and `href` is a property.** The piece renders the link itself,
   a native `a` of its shadow root, whose content is the default slot. It does not wrap a link of the consumer
   and does not point to one by `for`, as `nph-tooltip` (P77) and `nph-popover` do: the contract hands the
   piece the visual of the link (color, underline, typography, focus) and names the content property
   `texto do gatilho`, and a link outside, in another root, would not receive `hover-card/focus-border` and
   `hover-card/focus-halo`, which the contract draws in each variant. The cost is recorded in the sheet: the
   link of the piece is not the link of the consumer, so it has no `target`, `rel` or `download`, and a click
   on it reaches the document as a composed event whose `target` is the host: a router must find the anchor
   in `event.composedPath()`, and no compatibility with every router is promised. `href` takes `http:`, `https:` or a relative address,
   parsed as the browser would (`new URL(href, document.baseURI)`), so `javascript:` and its obfuscated
   spellings draw no card and give the link no destination; `mailto:` and `tel:` are not taken, since a
   preview of those destinations has nothing to show. It is the rule of the breadcrumb (P109 point 4)
   narrowed to the protocols a preview can describe.

2. **`heading`, not `title`; `description`; `meta`; `meta-icon`; `meta-title`.** `heading` is the Figma
   `título`; it is not called `title` because `title` is the native tooltip attribute of the host and would
   show a second balloon over the card. `description` is the Figma `descrição`. `meta` is the Figma `meta`,
   and an empty `meta` is the Figma `mostrar meta` turned off: one property instead of a text and a boolean
   that could disagree. `meta-icon` is the Figma `ícone da meta`, a core name of `nph-icon` in the light
   style, `clock` by default (the preferred values are `clock` and `calendar`); a name outside the core, while
   the line shows, draws no card, and while the line is off it is not read. `meta-title` is the full date: it
   becomes the `title` of the meta text, which is the contract rule "relative time up to 30 days, then the full
   date, the full date always in `title`". The consumer calculates and writes the time: the piece writes no
   word and computes no time, so the texts stay localized by the application, as in P109 point 1. This is a
   decision of the code, not an item for Indiane.

3. **Opening and closing.** The two waits are read from `hover-card/open-delay` and `hover-card/close-delay`
   with `getComputedStyle`, so a brand or an application that changes the token changes the wait. The pointer
   resting on the link opens the card after the first; leaving before it ends opens nothing; a press on the
   link cancels it (a click follows the link and nothing opens). Keyboard focus on the link opens the card
   with no wait, only when the link matches `:focus-visible`, so a mouse click that focuses the link opens
   nothing. A pointer that leaves the link and the card closes it after the second; coming back to the link
   or to the card during that wait keeps it open, with no new wait, as the tooltip does (P77). Losing focus
   closes it with no wait: there is no card to cross by keyboard, so the 300 ms would only leave a card on
   screen over a link the person has left. While any of the three holds (pointer on the link, pointer on the
   card, focus on the link) is on, the card stays open. Esc closes it with no wait, only while it is open, in
   the capture phase with `stopPropagation`, so a dialog around it does not close with the same key (P77 point
   4); the card then stays closed until the pointer and the focus are both gone. Touch is ignored in both
   directions: there is no hover, the tap follows the link, and a touch event never closes a card the keyboard
   opened. A delay token that is not defined (the tokens are not loaded) gives no wait and is reported once in
   development.

4. **`side`, flip and alignment.** `side` is the Figma `lado` (`bottom` by default, `top`, `left`, `right`) and
   is the preferred side: the card flips to the opposite side when it does not fit, takes the side with the most
   room when neither fits, and is kept inside the window. The placement is measured in JavaScript, as in
   P77 and P92, with no dependence on CSS anchor positioning. **Alignment (D-2).** The contract defines only
   the arrow, which starts at `hover-card/arrow-inset` from the corner of the card. The code uses one rule with
   and without the arrow: the center of the link sits at the arrow inset plus half the arrow base from the
   start corner of the card, so the arrow tip, when there is an arrow, is on the center of the link, and the
   card does not move when the arrow is turned on. In right-to-left writing the rule is mirrored and the card
   starts at the right. On the left and right sides the same rule runs along the height.

5. **The arrow.** `arrow` reflects. It is an SVG, `aria-hidden`, of `hover-card/arrow-width` by
   `hover-card/arrow-height`, with the fill of the card and the outline of its border, drawn for the resolved
   side after the flip. It overlaps the card by `hover-card/border-width`, so its base covers the border of
   the card. The distance from the link to the tip is `hover-card/offset`, with and without the arrow, as the
   contract says, and so the card sits at the offset plus the arrow height minus the border width, which is
   11 with the tokens of the contract. When the window pushes the card, the tip keeps following the center of
   the link, inside the rounded corners.

6. **The layer.** The card is a `popover="manual"`, so it lives in the top layer, as the balloon of
   `nph-tooltip` (P77) and the panel of `nph-dropdown-menu` (P92): no `z-index` and no clipping by an
   ancestor with `overflow`. `manual` because the browser's light dismiss would close it on a click elsewhere,
   which is not in the contract. The card follows the link on scroll and resize, and is not drawn while the
   link is outside the window.

7. **No role, no `aria-describedby`.** The card is a plain container: no `role="tooltip"`, no dialog, no
   `aria-describedby` or `aria-labelledby` on the link, and it never takes focus. The contract says the card
   repeats the destination, and that a screen reader user reaches the same content through the link; a
   description on the link would read the preview before the destination and make the link longer on every
   visit. The arrow and the meta icon are `aria-hidden`. A closed card is not displayed, so assistive
   technology does not reach it.

8. **The slot `media`, for the required examples only (D-1).** The contract has three required examples,
   profile with an avatar, summary with an image and a date, item with a status and a time, built with
   `nph-avatar`, `nph-image` and `nph-badge` "by instance", and the Figma set has no slot. In code, an instance
   is a child, so the piece offers one optional slot, `media`, at the start of the card, which takes no room
   while it is empty. It is not a place for actions: the card stays read only. Whether the slot should exist
   and where it sits in the card is a decision of Indiane.

9. **Invalid input.** An empty or unsafe `href`, an empty `heading`, a `side` outside the list, and a
   `meta-icon` outside the core while the meta line shows: each draws no card, keeps the link (with no
   destination when the `href` is the cause) and emits `console.error` only in development, once per cause: a
   re-render with the same input stays silent, and a fixed input draws again with no leftover. A card that
   cannot be drawn never opens, from the pointer, the focus or `open`.

10. **No event.** The piece fires nothing: the card opens and closes by itself, the consumer may read `open`
    (it reflects) and may set it to show the card open, under the same closing rules, and the contract defines
    no event. The preview "can be turned off" by the application by not rendering the piece and leaving the
    plain link.

11. **The focus of the link.** Two pseudo-element layers outside the box of the link, as `nph-button`: a border
    of `hover-card/border-width` in `hover-card/focus-border`, with the radius `focus/border-radius-inner`, and
    a halo of `focus/ring-width` in `hover-card/focus-halo`, with the radius
    `focus/radius-inner-with-border`. The link is `inline-block` so the box of the layers is the box of its
    text; a link that breaks across lines draws the ring around the whole box, a known limit recorded in the
    sheet. The link takes `color/primary`, underlined, `text/label-md` and `radius/inner`.

12. **Motion.** The card enters on `hover-card/enter-duration` with `motion/enter-easing` and leaves on
    `hover-card/exit-duration` with `motion/exit-easing`, animating only opacity; it leaves the top layer when
    the exit ends. With reduced motion the duration is `motion/reduced-duration`, as in `nph-tooltip`: the card
    still appears and still leaves.

**Inherited limit.** The contrast of the link in the dark scheme is 2.71:1 in the Gerencial brand, as point 9
of the accepted contract says, and the `Brands` story measured it below 4.5:1 in other brands too (up to
3.81:1). It comes from `color/primary` of each brand; point 9 says the fix belongs to that token, that the
underline stays and that this task does not change it. The `Brands` story carries the contrast exception of
`src/shared/docs/brands.ts` (the same one as `nph-sidebar-item`, `nph-dropdown-menu` and
`nph-navigation-menu`), which leaves when the token is fixed. The sheet records it. D-3 asks Indiane to
confirm the extent.

**Source.** Documentation `4422:2418` and component set `4406:1105` of the Figma file `DS-IA-NEPHOS 5.0`,
accepted by Indiane on 06/11/2026 with the Figma UX QA and the textual audit approved, and the ten points of
its approval page. The property names, the link rendered by the piece, the `href` protocols, the reading of the
two waits from the tokens, the closing on blur, the capture of Esc, the flip, the alignment, the layer, the
absence of role, the invalid-input rule and the slot `media` are a technical proposal of this implementation.

**Out of scope.** Loading remote content into the card, which the contract leaves out of the first version
(reopen it with real remote content, weighing `nph-spinner` before `nph-skeleton`). An action, a link or a
field in the card, which belong to `nph-popover`. A `for` that attaches the card to a link outside the piece.
An `nph-link`. A `target`, `rel` or `download` on the link. A width other than `hover-card/width`. An event.
A new token, and a change in `color/primary` of any brand.

**Pending decisions for Indiane.**

- **D-1 — the slot `media`.** The Figma set has no slot, and the three required examples (profile with an
  avatar, summary with an image and a date, item with a status and a time) are built "by instance". For the
  code to reproduce them, the piece has an optional slot `media`, at the start of the card. Indiane decides
  whether the slot exists and where it sits in the card; if it does not, the examples need another route, such
  as a fixed set of properties for the avatar, the image and the badge.
- **D-2 — the alignment of the card to the link.** The contract defines the arrow at 16 from the corner and
  nothing about the alignment of the card when there is no arrow. The code uses the same rule with and without
  the arrow, so the card does not move when the arrow is turned on: the center of the link sits at the arrow
  inset plus half the arrow base from the start corner of the card, mirrored in right-to-left writing.
  Indiane decides whether the card without the arrow aligns another way, such as centered on the link.
- **D-3 — the contrast of the link in dark, beyond Gerencial.** Point 9 of the contract names only the
  Gerencial brand (2.71:1). The `Brands` story measured the link in `color/primary` below 4.5:1 in the dark
  scheme of other brands (up to 3.81:1). The fix belongs to `color/primary` of each brand, which Indiane
  owns; the piece does not change it and the story carries the contrast exception.
- **D-4 — a window too short for the card.** The contract says nothing about a window shorter than the card
  and its link, and says the description wraps with no scrolling. When no side fits, the code keeps the card
  beside the link, never over it, so the link stays reachable by pointer and keyboard, and the window cuts
  what does not fit; the card does not scroll. Indiane decides whether the card needs another fallback for
  such a window, such as a maximum height with scrolling, which the contract rules out today.

**Status.** Anatomy and behavior accepted by Indiane on 06/11/2026. D-1 to D-4 wait for Indiane. API and
semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P113 — `nph-context-menu`: API and semantics

**Technical conflict.** The accepted documentation (frame `4838:27591`, set `4819:15828`) gives the
Figma properties `submenu`, `tamanho` and `foco`, the behavior and the accessibility, and leaves the
code API to the code. Seven points need a decision of their own:

- the evidence leaves open whether the context menu is a piece of its own or a directive over
  `nph-dropdown-menu`; that menu opens from a visible trigger, below it, in one level, as one tag
  (P92), and the context menu opens at a point and unfolds a submenu;
- the menu opens at the point of a right click on an object that is not a button: the code has to say
  how the object is found, what the menu writes on it, and how the keyboard and touch gestures that
  the browser may or may not turn into a `contextmenu` event are handled;
- the submenu is a second panel, and the evidence gives its side and its line but not how it is
  opened, closed and named, nor what Esc closes;
- the evidence asks every action to also exist on the screen, and says a menu in a table "acts only on
  the row", so the code has to tell the consumer which element was under the pointer;
- the shortcut goes in `aria-keyshortcuts`, whose syntax is not the one of the visible text;
- the icon at rest is `color/muted-foreground` in the DSA-69 evidence and "the color of the label" in
  the DSA-45 evidence of the item the two menus share;
- there is no event, no state and no limit for opening, closing, the long press and the scroll.

**Decision.** `nph-context-menu` is a Web Component with **open Shadow DOM** (P01). Anatomy only
through semantic tokens: the `dropdown/*` ones, `elevation/dropdown`, the motion roles and the text
roles; **no `context-menu/*` token**, as the approval page decided. It has no `::part` and no color
property. What it rejects renders nothing and emits `console.error` only in development, once per
cause: the rule of P21. The names follow P64.

1. **A piece of its own, with the look of the dropdown item (Q1).** It is one tag, with the item, the
   group label and the separator drawn in its own shadow root, so every ARIA reference stays in one
   root (P91). The CSS of the item is a replica of `nph-dropdown-menu` with the same `dropdown/*`
   tokens, as the group label of `nph-navigation-menu` is (P110); the helper `groupsOf` is not shared,
   because the `submenu` of the context menu is a list of entries and the one of the dropdown is a
   boolean. Opening at a point and unfolding a submenu would need a new API on the dropdown, which the
   task does not authorize.

2. **`for` names the object, and the menu writes nothing on it (Q2).** The id is looked up with
   `getRootNode()`, one frame later when it was rendered right after, like `nph-popover` (P111). The
   object is not a button, so there is no `aria-haspopup` or `aria-expanded` to write. An object that
   holds several targets, such as the rows of an `nph-data-table`, is one object. The menu listens to
   `contextmenu`, `keydown`, `pointerdown`, `pointermove`, `pointerup` and `pointercancel` there.

3. **Opening: pointer, keyboard and touch (Q3).** `contextmenu` opens the menu at `clientX` and
   `clientY` and cancels the menu of the browser. Shift+F10 and the Menu key are handled on `keydown`
   and open the menu below the object, at its start edge, on the first item: the browser's own
   `contextmenu` for the same key is not read as a pointer event (browsers fill its coordinates and
   `button` differently), so a `contextmenu` within one second of that key, or of a long press, is the
   same gesture and opens nothing twice. On touch, a `pointerdown` of a primary touch starts a timer of
   700 ms, the evidence's "about 700 ms", and the press opens the menu at its point unless it ends,
   is cancelled or moves farther than 10 px first. The `contextmenu` that Android sends for a held
   touch is cancelled, so it does not open the menu at the browser's own delay. These two numbers had
   no token (D-3); **superseded by P114 (item 10):** they are the tokens `context-menu/long-press-delay` and
   `context-menu/long-press-tolerance`. A right click on the menu itself, when it sits inside the object, opens nothing.

4. **Placement (Q4).** The panel is a `popover="manual"`, so it lives in the top layer: no `z-index`,
   no clipping by an ancestor. JavaScript sets `top` and `left`: the start top corner at the point;
   when the panel does not fit to the right it turns to the left of the point, when it does not fit
   below it turns above, and it never leaves the window. Only a menu taller than the window scrolls
   inside. In right-to-left writing the corner of the point is the top end one. A menu opened from
   code (`open`) sits at the start top corner of the object, takes no focus and follows the object on
   scroll; a menu the person opened closes on a scroll of the page or of a container around the
   object, as the evidence says.

5. **The submenu is a second panel (Q9).** One level, in the same shadow root, a `popover="manual"` of
   its own, `role="menu"` named by the item that opened it (`aria-labelledby`), with the item
   carrying `aria-haspopup="menu"`, `aria-expanded` and, while open, `aria-controls`. It sits flush
   with the first panel, to the right, with its first item on the line of the parent item (past its
   border and padding); when there is no room on the right it turns to the left. The item that opened
   it keeps the hover background, with the icon and the arrow solid. The right arrow (the left one in
   right-to-left writing), Enter, Space and a click open it; the right arrow, Enter and Space move
   the focus to its first item; the opposite arrow closes it and gives the focus back to the item. A
   pointer over an item with a submenu opens it after `motion/hover-delay`, read from the token as
   `nph-navigation-menu` does (P110); a pointer over an item with none closes it after the same wait;
   the pointer inside the submenu keeps it open. `open-submenu`, a reflecting string, is the `value`
   of the open item: the menu writes it, the consumer may set it to show the submenu open, and a
   value that names no enabled item with a submenu is reported in development.

6. **Items (Q6).** `items` is property only: entries of `item`, `label` and `separator`, grouped as in
   `nph-dropdown-menu`. An item has `value` and `text`, and optionally `icon`, `severity`,
   `selection`, `checked`, `shortcut`, `submenu` and `disabled`. `description`, `avatar`, `tag`,
   `count`, `switch`, `loading` and the header are not in the accepted contract, so they are not in
   the API. An item with a `submenu` takes no `selection` and no `shortcut` (the arrow takes the end
   of the item) and its list has at least one valid item and no `submenu` of its own; any of those
   leaves the item out, with one error per cause.

7. **The event carries the object (Q7).** `nph-item-select` bubbles, with
   `detail: { value, checked, origin }`: `checked` is the new state of a single or multiple choice
   and `null` on a common item; `origin` is the element that was under the pointer when the menu
   opened (`composedPath()[0]`), or `null` when the menu was opened from code. It is what lets a row of
   a table act only on itself (D-1). The menu then replaces
   `items` with a new list, also inside a submenu, and never changes the objects of the consumer.
   *(Opening and closing fired no event in the first version; D-2, answered by Indiane on 23/11/2026,
   asks for them, and they are applied in DSA-115: see item 13.)*

8. **Choices and closing (Q5, Q8).** Single choice is `menuitemradio` with the check, exclusive inside
   its group; multiple choice is `menuitemcheckbox` with an inert `nph-checkbox`. A common item and a
   single choice close the whole menu and give the focus back to the object; a multiple choice keeps
   it open. Esc closes **one level at a time**: the submenu first, giving the focus back to its item,
   then the menu, giving it back to the object (APG; the evidence says "Esc closes the menu", D-5);
   it stops at the menu and does not reach a dialog around it (P77, item 4). A press outside, Tab,
   the focus leaving and a scroll close it. When the object is not focusable, such as a table row,
   giving the focus back is a no-op, and the sheet records it as a limit.

9. **Focus.** Opened by keyboard, the first item takes the focus and shows it; opened by the mouse or
   by touch, it takes the focus without showing it, as `nph-dropdown-menu` does; opened from code, no
   focus moves. The arrows move with wrap, Home and End go to the ends, a typed character goes to the
   next item that starts with it, Enter and Space activate.

10. **The shortcut in `aria-keyshortcuts`.** The visible text (`Ctrl+C`, `⌘D`, `Del`) is written in the
    syntax of the attribute (`Control+C`, `Meta+D`, `Delete`) by `keyShortcutsOf`; it is not in the
    name or in `aria-describedby`. The stories that show a shortcut carry the gate exception of
    `label-content-name-mismatch` that `nph-dropdown-menu` carries (P72, decided by Elvys on
    27-10-2026); its extension to this piece is for him to confirm in the pull request.

11. **The icon at rest keeps the color of the item (D-4).** The DSA-69 evidence lists the icon with the
    shortcut in `color/muted-foreground`; the DSA-45 evidence of the same item says the start icon is
    "in the color of the label". The code keeps the label color in both menus, as the dropdown
    already shipped, so the two menus stay equal.

12. **Invalid input.** A `for` that is empty or matches no element in the same root, a `size` outside
    the two, no valid item, and the invalid items above each render nothing (or leave the item out)
    and emit `console.error` only in development, once per cause while it lasts.

13. **The events of opening and closing (D-2, DSA-115).** *(Added on 23/11/2026.)* The menu fires
    `nph-open` when it goes from closed to open and `nph-close` when it goes from open to closed, as
    Radix (`onOpenChange`) and AG Grid (`contextMenuVisibleChanged`) give a signal. The names follow
    `nph-close` of `nph-dialog` and `nph-popover` and the `nph-toggle` of the pieces that open and
    close content; there is no `open` in the detail because the name already says it. Both bubble,
    are not composed and **cannot be cancelled**: the menu owns its `open` and has already closed
    when `nph-close` fires (the dialog and the popover only ask to close, and the consumer decides).
    `nph-open` carries `detail: { origin }`, the element under the pointer, or the object when the
    menu opened by keyboard, the same `origin` as `nph-item-select` (D-1), so a consumer that
    prepares the items for the row under the pointer sets `items` in it, before the first draw.
    `nph-close` carries `detail: { source }`: `escape`, `outside`, `focus-out`, `tab`, `select` or
    `scroll`, the six ways the menu closes by itself. An item that closes the menu fires
    `nph-item-select` first. Both fire only for what the person or the page does: setting `open`
    from code, in either direction, fires nothing, as for every property of the piece, and a menu
    that is already open and moves to a new point fires no second `nph-open`. Nothing enters
    `HTMLElementEventMap`, as `nph-item-select`, because `nph-close` is typed by the dialog.
**Source.** Documentation `4838:27591` and set `4819:15828` of the Figma file `DS-IA-NEPHOS 5.0`,
accepted by Indiane on 06/11/2026 with the Figma UX QA and the textual audit approved, and the 18
points of its approval page. The property names, the way the object is bound, the gestures, the
placement, the submenu mechanics, the event and the close rules the evidence leaves open are a
technical proposal of this implementation.

**Effects on other pieces.** The accepted changes land in `nph-dropdown-menu` in the same task and
amend the look P92 records, not its API: the panel and the item take `dropdown/panel-radius` (12) and
`dropdown/item-radius` (8), the focus ring `dropdown/item-focus-border-radius` and
`dropdown/item-focus-halo-radius`, the separator `dropdown/separator`, the destructive item
`dropdown/item-destructive-foreground` (and `dropdown/item-destructive-hover-*` on hover), and the
start icon turns solid on hover and on visible focus in every type, selection and size, light at rest
and disabled; the compact destructive item follows from the same rules. `nph-icon` takes
`arrow-pointer`, light and solid, which the example of the opening point uses; a test ties the closed
core of `nph-icon` to the icon list of `design.md`, so the name was added to that list, with no token,
as DSA-54 did for `arrow-left-to-line`. Elvys authorized that edit on 08/11/2026, limited to the `icones_nucleo` list (`direcao_e_revelacao`) and with no token; Indiane approved the icon in point 8 of the DSA-69 evidence. `color/dropdown-border`
now resolves to `color/border-subtle`, so the outline of the `nph-navigation-menu` panel and of the
loading `nph-notification` changes color with no code change.

**Out of scope.** A second level of submenu. A description, an avatar, a tag, a counter, a switch, a
loading state or a header on an item. A token. A directive over
`nph-dropdown-menu`. A forced-colors mode.

**Pending decisions for Indiane.**

- **D-1 — the object of a table menu.** The evidence says the menu in a table "opens over the clicked
  row and acts only on it" and does not say how the code knows the row. The code names one object with
  `for` and reports the element under the pointer in `detail.origin`. If the menu should instead be
  one per row, or `origin` should be the row itself, it is her call.
- **D-2 — an event of opening and closing.** *(Answered by Indiane on 23/11/2026, as recommended, and
  applied in DSA-115: the menu fires them, item 13. The first text said the contract had none.)*
- **D-3 — the long press.** The evidence says about 700 ms. The code uses 700 ms and a movement limit of
  10 px, which have no token, and cancels the touch `contextmenu` of the browser.
- **D-4 — the icon color at rest.** `color/muted-foreground` (DSA-69) or the color of the label
  (DSA-45). The code keeps the label color in both menus.
- **D-5 — Esc in the submenu.** The code closes the submenu first and the menu on the second press; the
  evidence says Esc closes the menu.

**Status.** Anatomy and behavior accepted by Indiane on 06/11/2026. D-1 to D-5 answered by Indiane
(D-4 and D-5 on 09/11/2026, D-1 and D-2 on 23/11/2026; D-3 is the long press, with its tokens since
the lot of 09/11/2026). API and semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P114 — The answers of 2026-11-09 applied in the code: the technical choices

**Technical conflict.** Indiane answered the pending decisions of lots 1 and 2 on 2026-11-09 (Figma
frames `5374:10420` and `5404:10452`). Each answer says what the piece does, and leaves to the code
how: the name of the size of the switch, how the pointer and the keyboard share one focus, how the
narrow navigation list is a disclosure, how an exit transition ends, where a token is read, and which
piece paints the open look of a menu trigger. Eleven points needed a choice of their own, recorded here
so the next reader does not have to rebuild them from the diffs. No token is created or changed: the
code reads tokens that already exist.

**Decision.** Pieces and rows are in `docs/operacao/tarefas/DSA-70.md`.

1. **The size of `nph-switch` is `size`, `default` or `small` (DSA-45 D-4).** The property is reflected
   and the constant is `NPH_SWITCH_SIZES`. An invalid value follows the rule of `nph-button`: nothing is
   rendered and one development error says so. The measures of the track and the knob are internal
   variables, overridden in `:host([size='small'])` by `switch/track-width-sm`, `switch/track-height-sm`,
   `switch/thumb-size-sm` and `switch/track-padding-sm`; the knob travel keeps its formula. The small
   track gets a block margin of `(icon/size-md - track height) / 2`, so the piece is 20 high and the
   track is centered on the first line of a label. The item of `nph-dropdown-menu` draws the small switch
   with `label` as its accessible name, hidden by `inert`, and no visible text.
2. **The pointer moves the focus of the dropdown item on `pointermove` (DSA-45 D-6).** It is not
   `pointerenter` or `mouseover`: a menu that opens under a still pointer must not take the focus from its
   first item (the Radix approach). The focus uses `preventScroll`. Touch pointers, disabled items and
   loading items are skipped, and leaving the panel does not blur. The arrows already read the focused
   item, so they continue from the hovered one. Known side effect: after keyboard navigation the ring
   follows the pointer, because the browser keeps `:focus-visible` on a scripted focus.
3. **`nph-button` paints the open look for `aria-haspopup="menu"` as for `dialog` (DSA-67 D-2).** The
   open trigger of the dropdown is an `nph-button` and the button painted the look only for `dialog`.
   The getter returns `dialog`, `menu` or none, other values are ignored, and the inner native button
   receives the same `aria-haspopup` and `aria-expanded` as the host. The rule and the token
   (`button/secondary-solid-background-hover`) do not change. This amends the limit written in P111,
   that the button knew only the dialog.
4. **The secondary solid of `nph-dialog` is not redefined (DSA-64 D-1).** The window keeps only
   `color/border` for its own separator. In dark `color/secondary` equals `color/dialog`, so the solid
   secondary blends into the window; the label identifies the button, as Indiane decided. The tokens
   `color/secondary-on-dialog` and its hover stay in the source and nothing reads them. This amends
   item 7 of P87.
5. **`nph-progress` steps: any integer from 2 (DSA-65 D-1).** `NPH_PROGRESS_MIN_STEPS` (2) replaces the
   exported list `NPH_PROGRESS_STEP_COUNTS`. A non-integer is invalid. There is no maximum and no
   warning: the guidance to avoid more than 7 steps is in the sheet and in the Docs page.
6. **The title of `nph-popover` reads the five `text/heading-sm` roles (DSA-67 D-4).**
7. **`nph-navigation-menu` waits `navigation-menu/close-delay` to close and `motion/hover-delay` to open
   (DSA-62 D-4).** Both are read from the computed style by one helper, with no literal fallback; a
   token that does not resolve closes at once and logs one error for that token. A pointer that comes
   back within the close delay keeps the panel open.
8. **The narrow list is a disclosure (DSA-62 D-1).** Each trigger is a `button` row with the arrow,
   `aria-expanded` and `aria-controls` pointing to a `role="group"` region named by the row; the region
   is `hidden` while collapsed. The rows open and close independently (APG does not ask for exclusivity)
   and they collapse again each time the list opens. The state is a private set, not an attribute, so
   the public API is unchanged. A disabled trigger is a disabled row that never opens.
9. **The arrow turns `0.5turn` and the panel fades on `motion/enter-*` and `motion/exit-*` (DSA-62
   D-3).** The panel follows the exit technique of `nph-dropdown-menu`: `data-open` is the open style,
   the panel stays `inert` and in the top layer until the computed `transition-duration` ends and then
   `hidePopover()` runs; asking for it again during the exit cancels the timer. It is a fade with no
   slide. With reduced motion both the arrow and the panel use `transition: none` and the panel leaves
   the top layer at once.
10. **`nph-hover-card` centers on the link when it has no arrow (DSA-68 D-2), and its link reads
    `color/link` (DSA-68 D-3).** Without the arrow the corner of the card is half its length from the
    link center on the cross axis; with the arrow the rule of 16 px stays. Collision handling is
    unchanged. `nph-context-menu` reads `context-menu/long-press-delay` and
    `context-menu/long-press-tolerance` from the computed style of the host on each press, with no
    literal fallback: a token that does not resolve keeps the long press from arming and logs one error
    for that token. The delay accepts `s` and `ms`, the tolerance `px` and `rem`, and a move farther than
    the tolerance cancels (exactly the tolerance does not). This amends item 3 of P113, which said the
    two numbers had no token.
11. **`nph-select` disabled: the arrow area takes `color/muted`, the field's own background (DSA-29
    D-1).** The divider and the opacity stay.

The `Brands` stories of `nph-dropdown-menu`, `nph-sidebar-item`, `nph-navigation-menu` and
`nph-hover-card` no longer carry `BRAND_CONTRAST_EXCEPTION`: the gate passes without it in the seven
brands and both schemes. The story of `nph-context-menu` keeps it, because its checked item still reads
`color/primary-hover`.

**Left out.** The row of `nph-table` that points `table/link-foreground` in dark to `color/link`: it
changes a token value, and the code agent never creates or changes a token. It waits for Indiane, in
Figma, and DSA-70 stays open until it comes. DSA-62 D-2, DSA-67 D-3 and DSA-69 D-1 and D-2
stay open *(DSA-45 D-3 was answered on 23/11/2026 and is applied in DSA-115; DSA-69 D-2 is applied there too)*.

**Status.** The answers come from Indiane, recorded in the tasks. The technical choices above are
reviewed in the pull request that brings them; the merge is the approval.

---

## P115 — `nph-tabs`: API and semantics

**Technical conflict.** The accepted documentation (frame `3483:11200`, sets `3472:9192`, `3472:8748`
and `3472:8747`) gives the Figma properties `estilo`, `state`, `rótulo`, `ícone início`, `contador`,
`tag`, `abas`, `rolagem` and `tom`, the keyboard behavior of the APG Tabs pattern and the
accessibility, and leaves the code API to the code, with eight points open in the task. Ten points
need a decision of their own:

- the tabs are a list of items with a text, an optional icon, counter and tag, and a state of their
  own, and the panel of each one is content of the consumer: the code has to say how the list goes in
  and how the panels are bound to the tabs, since an ARIA reference (`aria-controls`,
  `aria-labelledby`) does not cross a shadow root;
- the evidence says there is always one active tab, and says the choice between automatic and manual
  activation is "a property of the code", without saying who owns the active tab: the consumer or the
  piece;
- the piece fires an event when the person chooses a tab, and `nph-value-change` is already typed
  with a list by `nph-toggle-group` (P76), as `nph-change` was for the chip (P100);
- the evidence says the counter number enters the accessible name "with hidden context text", without
  saying who writes that text, which is text in the language of the consuming application;
- the evidence says a cut label shows the whole text in `nph-tooltip` on hover and on focus, and the
  tooltip draws only on an element with `tabIndex` of 0 or more (P77), while an inactive tab has -1
  because the list is a single Tab stop;
- the scroll arrows are an icon-only `nph-button` (DSA-43), which needs an accessible name, and the
  Figma has no text for it;
- the evidence leaves open what the arrow does at an end of the list, what happens in the segmented
  and tab button styles when the tabs do not fit, what moves on a tab change, whether the whole list
  can be disabled, where the Tab stop goes when the active tab is disabled, and how a large counter
  shows;
- the evidence says nothing about input the contract does not accept, such as a repeated `value` or an
  icon on only some of the tabs;
- the panel with no focusable item takes the focus (APG), and the piece does not own the content of
  the panel;
- the label and the counter number use the text styles directly, with no token of their own.

**Decision.** `nph-tabs` is a Web Component with **open Shadow DOM** (P01), in one tag, with its CSS
in its own file imported `?inline`. It has no `::part`, no color property, no form association and no
vertical list. Anatomy only through semantic tokens, the `tabs/*` ones, the text roles and the global
focus ones. What it rejects renders nothing and emits `console.error` only in development, once per
cause: the rule of P21. An empty list is a mount: nothing, no error (P68). The names follow P64.

1. **One component, `tabs` is a property.** The tabs are a list of
   `{ value, text, icon?, counter?, counterLabel?, tag?, disabled? }`, set by property only (no
   attribute, no slot): a list of objects does not serialize to an attribute, and a slot per tab
   could not check the rules of the list. `value` names the tab and its panel and is unique. `text` is
   the label, one line, already localized: the piece writes no word of its own. `icon` is a core name
   of `nph-icon`, on every tab or on none. `tag` is one word and is drawn as an `nph-badge`, primary
   light, and primary solid on the active light and outline tab, as the Figma says. The order inside a
   tab is fixed: icon, label, counter, tag (DSA-57 D-5, as in P100). The counter is a pill of the piece
   itself, with the `tabs/counter-*` tokens, since the evidence calls it a piece of `nph-tabs`.

2. **`value` is the active tab, and the piece is the source of truth.** `value` reflects. The piece
   writes it when the person activates a tab, and without a `value` that names a tab, the first
   enabled tab is active and the piece writes `value`, so one tab is always active and the panel is
   never empty (the Do of the documentation). A `value` that names no tab warns in development and
   falls back to the first enabled tab. A `value` set from code changes the tab and fires nothing.
   An active tab that is disabled keeps the active look under `tabs/item-disabled-opacity`: the
   combined state T11 of the evidence.

3. **`variant` and `activation`.** `variant` is the Figma `estilo`: `segmented` (default),
   `underline`, `solid`, `light` or `outline`, the last three being the tab button. `activation` is
   `automatic` (default) or `manual`, as the APG says. Both reflect, because the internal CSS and the
   consumer read them. Outside its list, each one renders nothing and emits `console.error`.

4. **The panel is a slot named by the `value`.** The consumer writes `<div slot="pending">` and the
   piece draws a `role="tabpanel"` around the slot of each tab, with `aria-labelledby` pointing to the
   tab and `hidden` while inactive. The tab carries `aria-controls` pointing to its panel. Both live
   in the same shadow root, since an ARIA reference does not cross a root (P91). The piece does not
   own the content of the panel. A panel with no focusable item takes `tabindex="0"` (APG); the
   piece decides it by a selector list of the elements that already take the Tab key, kept only when
   they take part in the Tab order (not disabled, no negative `tabindex`, not hidden, not inert) and are
   searched inside the shadow roots of the components of the consumer (a shadow host with a negative
   `tabindex` takes its shadow tree out, as the browser does), so an `nph-chip` counts only for the X, the
   button or the cut label it draws, and
   measured when the active tab or the slot changes, after the components of the consumer have
   rendered. It is a heuristic: a focusable item the list does not know gets one more Tab stop, and a
   control the consumer enables later is seen on the next change.

5. **The event is `nph-tab-change`.** It bubbles and is `composed`, with `detail: { value }`, and is
   fired only when the person activates a tab, never when code changes `value`, and never on a click
   on the active tab. It is not `nph-value-change`: `nph-toggle-group` already types that name with a
   list (`string[]`, P76), the same reason P100 gives for not using `nph-change`.

6. **Invalid input.** The rule of P21: nothing is drawn and `console.error` is emitted in development,
   once per cause, for a `variant` or `activation` outside its list, a `tabs` that is not a list, a
   tab that is not an object, a tab without `value` or `text`, a repeated `value`, an `icon` outside
   the core of `nph-icon` or on only some of the tabs, a `counter` that is not a whole number from
   zero up, a `counter` without `counterLabel`, a `tag` with more than one word, and every tab
   disabled. A re-render with the same input stays silent, and a fixed input draws again with no
   leftover. A list with no accessible name renders and warns once, because the name may arrive
   after the first render, as in P107 and P109.

7. **Keyboard and activation (APG).** The list is one Tab stop, kept by a roving `tabindex`: 0 on
   the active tab and -1 on the others. When the active tab is disabled, the Tab stop goes to the
   first enabled tab, since a disabled tab takes no focus (it is a native disabled button). The left
   and right arrows move the focus with wrap and skip a disabled tab; in right-to-left writing the
   arrow that points to the end of the line goes to the next tab. Home and End go to the first and
   the last enabled tab. With `automatic` activation, the tab becomes active when the arrows put the
   focus on it; with `manual`, the arrows only move the focus and Enter, Space or a click activate. A
   click activates the tab and puts the focus on it, and a click on the active tab does nothing.
   Hover only paints. Esc and a click outside do nothing, and after a tab change the focus stays on
   the tab. The focus is reached by the native focus of the browser, which brings the tab into view.

8. **The accessible name.** The label is the name of the tab; the icon is `aria-hidden`. The counter
   number is `aria-hidden` and the hidden context text of the consumer, `counterLabel`, enters the
   name after the label, such as "Pending, 12 items": it is a property of the code, required with
   `counter`, because the piece writes no word. The tag enters the name by its content. `label` names
   the `tablist`, and the host `aria-label` does it when there is no `label`, read by a property whose
   attribute is `aria-label` since a property called `ariaLabel` is the native ARIA reflection (P107,
   P109).

9. **The cut label shows its balloon, with a limit.** The label is one line, cut by an ellipsis. It is
   measured (`ResizeObserver` and `document.fonts.ready`, as `nph-chip`), and only a cut label of an
   enabled tab gets an `nph-tooltip` with the whole text, as its description (the default
   relation), as the cut label of the removable chip (P100): the name of the tab stays its content,
   with the counter text and the tag, so a name built from the balloon would drop the visible text
   (axe `label-content-name-mismatch`). `nph-tooltip` opened only on an element with `tabIndex` of 0 or more
   (P77), and an inactive tab has -1, so the piece promoted the cut tab under the pointer to
   `tabindex="0"` while the pointer was on it. Amended on 17/11/2026 (DSA-82, D-1 of DSA-71, item 1 of P127):
   `nph-tooltip` also opens on an element with an explicit `tabindex`, `-1` included, so the cut tab keeps
   `tabindex="-1"`, the loan is gone and the list keeps one Tab stop; the balloon opens on the hover of the tab and
   on the focus the arrows give. A touch pointer does not open it.

10. **The scroll arrows.** Only the underline scrolls. When the tabs do not fit, each tab keeps its
    width (`minmax(max-content, 1fr)`) and the list scrolls, with an arrow at each end, measured by
    `ResizeObserver`. The arrow is an `nph-button` with severity `secondary`, emphasis `ghost`, size
    `compact` and shape `square` (the icon-only `nph-button` of DSA-43; there is no sheet for an
    `nph-icon-button`), with the icons `chevron-left` and `chevron-right`, mirrored in right-to-left
    writing. Its name comes from `scroll-previous-label` and `scroll-next-label`, which are text of
    the consumer (D-2); amended on 17/11/2026 (DSA-82, item 3 of P127): they override a default name that
    follows the `lang` nearest to the list, so the arrows are drawn without them and the warning is gone. At an end of
    the list the arrow is disabled, not hidden, so the list does not change width. The arrows have
    `tabindex="-1"`: out of the Tab order, because the arrow keys already scroll the list. The accepted
    documentation also asks them out of the screen reader, but `aria-hidden` on `nph-button`, which
    holds a focusable element in its shadow root, is an axe violation (`aria-hidden-focus`) that
    fails the gate, so they keep their name (D-5). A click scrolls by three quarters of the visible width, smooth
    unless reduced motion asks otherwise.

11. **Segmented and tab button cut instead of scrolling.** The evidence leaves the overflow of these
    styles to the code and the usage rule asks for few tabs and short labels. The tabs share the width
    (`minmax(0, 1fr)`), the list does not scroll and does not wrap, and a label that does not fit is
    cut with an ellipsis and the balloon of item 9 (D-4).

12. **Only color moves.** The change of the active tab and the hover run on `tabs/indicator-duration`
    and change color, background and the shadow of the card; the line of the underline is drawn inside
    each tab and does not slide. With reduced motion nothing moves (DSA-62 D-3), and the scroll
    arrows scroll with no animation.

13. **No disabled for the whole list.** `disabled` is per tab. A list with every tab disabled is
    invalid (item 6), since the person would have nothing to activate.

14. **A large counter.** The visible number above 99 shows `99+` (D-3). The accessible name keeps the
    whole `counterLabel` of the consumer and the API has no maximum.

15. **Tokens.** Only `--nph-tabs-*`, the text roles `--nph-text-label-md-*` (the label) and
    `--nph-text-label-sm-*` (the counter number), `--nph-elevation-subtle` (the card) and the motion
    easing. The label has no token of its own, as in `nph-badge`. No token was created or changed.

**Source.** Documentation `3483:11200` and sets `3472:9192`, `3472:8748` and `3472:8747` of the Figma
file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 09/11/2026 with the Figma UX QA and the textual audit
approved, and the points of its approval page. The property names, the shape of `tabs`, the binding of
the panel, the event, the invalid-input rule, the accessible name of the counter, the balloon of the
cut label and the scroll arrows are a technical proposal of this implementation.

**Out of scope.** A vertical list. A token, new or changed. (A change in `nph-tooltip`, so that it opens
on an element with `tabIndex` of -1, was out of scope here and came with DSA-82, P127 item 1.) Steps in sequence: that is `nph-stepper`. A disabled for the whole
list. Scrolling in the segmented and tab button styles. A form association.

**Pending decisions for Indiane.**

- **D-1 — the balloon of the cut tab.** The Figma asks for the balloon of the cut label on every tab,
  but `nph-tooltip` opens only on an element with `tabIndex` of 0 or more. The code promotes the cut tab
  under the pointer to `tabindex="0"` while the pointer is on it. She confirms it, or asks for a change
  in `nph-tooltip`, which is a task of its own. (Answered below: the change in `nph-tooltip` was the answer.)
- **D-2 — the names of the scroll arrows.** The icon-only `nph-button` needs a name and the Figma has
  no text for it, so the code takes `scroll-previous-label` and `scroll-next-label` from the consumer.
- **D-3 — `99+`.** The Figma cites "99+" only as an example. The code shows `99+` above 99 and keeps the
  whole `counterLabel` in the name.
- **D-4 — segmented and tab button.** With many tabs these styles cut the label, with a balloon,
  instead of scrolling. She confirms it, or asks for the scroll in these styles too.
- **D-5 — the scroll arrows and the screen reader.** The documentation asks the arrows out of the screen
  reader, but `aria-hidden` on a button that holds a focusable element fails the accessibility gate
  (`aria-hidden-focus`). The arrows are out of the Tab order and keep their name. She confirms it, or
  asks for another way to hide them, which needs a change in `nph-button`, another task.

**Answered on 16/11/2026 in the chat** (the task records the answers; each one is the date of Indiane's answer, and where she delegated the point, the answer is Claude's on market research with sources, by her delegation):

- **D-1 — the balloon of the cut tab.** Decided by Claude, by her delegation: not confirmed. The cut tab keeps
  `tabindex="-1"`; `nph-tooltip` opens on the hover of an element that is not a Tab stop and on the focus the arrows
  give, so the list keeps a single Tab stop (APG Tabs pattern, WCAG 1.4.13). In the code since 17/11/2026 (DSA-82,
  item 1 of P127): `nph-tooltip` and `nph-tabs` changed, and the tab no longer takes `tabindex="0"` under the pointer.
- **D-2 — the names of the scroll arrows.** Confirmed, with a default: the two properties stay and override a default
  name, so the arrows never vanish when the product forgets the text (Carbon Tabs does the same). In the code since
  17/11/2026 (DSA-82, item 3 of P127): the default is `Rolar para a esquerda` and `Rolar para a direita`, and follows
  the `lang` nearest to the list (English and Spanish too).
- **D-3 — `99+`.** Confirmed: `99+` above 99, with the full number in the hidden context text. Nothing changes.
- **D-5 — the scroll arrows and the screen reader.** Confirmed: the arrows stay out of the Tab order (`tabindex="-1"`)
  and keep their name; the axe rule `aria-hidden-focus` is not broken. Nothing changes.

**Answered on 16/11/2026 on the Figma previews** (frame `6753:17854`, page `988:6952`, light and dark; the task
records the other answers):

- **D-4 — segmented and tab button.** Confirmed: in the segmented and tab-button styles a long label is cut with an
  ellipsis and the whole text shows in the balloon, and the documentation keeps asking for few tabs in those styles
  (Carbon, content switcher). Nothing changes in the code.

**Status.** Anatomy and behavior accepted by Indiane on 09/11/2026. D-1 to D-5 are answered: D-2, D-3 and D-5 in the chat
(16/11/2026), D-1 decided by Claude by her delegation, D-4 on the previews. API
and semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P116 — `nph-sidebar`: API and semantics; the focus hook of `nph-button`; the disclosure of the subitem and of the rail button (amends P98)

**Technical conflict.** The accepted documentation (frame `4633:27036`, sets `4605:9647`, `4605:9612`,
`4605:9599`, `4605:9589` and `4605:9594`) gives the Figma properties `modo`, `estado`, `botão de recolher` and
`botão do canto`, the behavior of the APG Disclosure Navigation Menu and Dialog (Modal)
patterns, the accessibility and the tokens, and leaves the code API to the code, with ten points open in
the task. Eleven points need a decision of their own:

- the item turns into the rail button in the collapsed mode, the flyout panel needs the children of an
  item, and an ARIA reference (`aria-controls`) does not cross a shadow root: the code has to say how the
  list goes in and who draws the pieces;
- the rail button of DSA-53 is a link, and the collapsed menu needs a button that opens the flyout panel;
  the subitem of DSA-53 with `options` is a link with an arrow, and Figma answered D-4: it opens the third
  level, as a disclosure;
- the group, the subitem with options and the rail button of a group point to a panel that lives in the
  shadow root of the menu, outside their own;
- the evidence asks for `sidebar/search-background` and `sidebar/search-border` on the search, and
  `nph-input` has no hook for them and does not change;
- the evidence asks for `focus/border` on the collapse and close buttons, and `nph-button` fixes the focus
  border per severity (`color/primary` for primary), without a hook;
- the collapse button needs the `sidebar` icon, which is not in `nph-icon` (D-1), and `nph-button` has no
  slot, so it cannot hold a placeholder;
- the flyout panel is in the top layer and has its own order of Tab, closing rules and limits of width,
  which the evidence leaves to the code;
- the mobile menu needs the focus trapped, the scrim and the close paths, and the evidence says the
  scrim "is drawn by the screen";
- who keeps the mode, who passes the current item, what an empty or failed list says and whether the code
  offers a shortcut to collapse are open points of the task;
- the evidence answers DSA-53 D-1 to D-4 for the item, the subitem and the rail button, and the code of
  P98 differs in the counter position, the width of its outline, the severity of more actions and the
  subitem with options;
- the evidence says nothing about input the contract does not accept.

**Decision.** `nph-sidebar` is a Web Component with **open Shadow DOM** (P01), in one tag, with its CSS in
its own file imported `?inline`. It has no slot, no `::part` and no color property. Anatomy only through
semantic tokens, the `sidebar/*` ones and the global focus ones. What it rejects renders nothing and emits
`console.error` only in development, once per cause: the rule of P21. An empty list is a mount (P68). The
names follow P64.

1. **One tag; the entries are data.** `items` is a list, by property only, as `items` of
   `nph-dropdown-menu` (P92) and `tabs` of `nph-tabs` (P115). A `{ type: 'label', text }` entry names the
   group that follows it; a link has `label`, `icon`, `href` and optionally `active`, `counter`,
   `disabled`, `tooltip`, `actions`, `actionsLabel` and `value`; a `group` has `label`, `icon`, `children`
   and the same optional fields and `expanded`; a child has `label` and `href`, or `options` (the third
   level, each with `label` and `href`), and `active`, `disabled`, `tooltip` and `value`. The menu draws
   the item, the subitem and the rail button by instance (DSA-53), the flyout panel and its option itself
   (they are inner parts, as the item of `nph-dropdown-menu`), the search with `nph-input`, the corner
   button and the close button with `nph-button`, and the loading list with `nph-skeleton`. An entry that
   cannot be drawn is left out with one error per cause. The menu replaces `items` when a group opens or
   closes and never changes the objects of the consumer. The package takes one definition per folder (P91).
   Two levels in the list, the third only in a flyout panel; there is no fourth level.

2. **The mode is the product's, and the collapse button reports it.** `mode` is `expanded` (default),
   `collapsed` or `mobile`, and reflects. The product chooses it, and switches to `mobile` below the `md`
   breakpoint (768). The collapse button switches `expanded` and `collapsed` by itself and fires
   `nph-mode-change` with `detail: { mode }`, as `nph-tabs` writes `value` and fires `nph-tab-change`
   (P115); the product keeps the mode. Setting `mode` from code fires nothing. There is no keyboard
   shortcut to collapse: `Ctrl+B` and `Cmd+B` belong to the browser and the editors, and the product can
   bind its own. The current item is `active` in the data, as in the item of P98, and the product passes it.

3. **The mobile menu is a modal `<dialog>`, as `nph-dialog` (P87).** `open` opens it, only in `mobile`, and
   reflects; the product opens it with a button of its own. The person closes it with the close button
   (`xmark`, the `nph-button` primary ghost), with Esc or with a click on the scrim, and the menu fires
   `nph-close` first, bubbling, composed and cancelable, with `detail: { source }` (`close-button`,
   `escape` or `scrim`); `preventDefault()` keeps it open, and then sets `open` to `false` itself. Setting
   `open` from code fires nothing. It lives in the top layer with `showModal()`: the page is inert, the
   focus is trapped and goes back to the button that opened it. The menu floats `sidebar/mobile-offset`
   from the start, top and bottom edges, at `sidebar/panel-width`. **The scrim is the `::backdrop` of the
   dialog**, in `sidebar/scrim`, as the `overlay/scrim` of `nph-dialog`: the evidence says the screen draws
   it, but the piece that traps the focus and closes on the click outside has to own the backdrop, since
   `nph-drawer` is out of the first version. `sidebar/scrim` is `overlay/scrim`, stronger in dark, and no
   other strength was needed. The enter uses `motion/enter-*` and the exit `motion/exit-*`; with reduced
   motion nothing moves, as DSA-62 D-3.

4. **The flyout panel is a `popover="manual"`, drawn right after its opener.** It is in the top layer, as
   `nph-dropdown-menu` (P92), with no `z-index` and no clipping by the scrolling list, and draws after its
   opener in the DOM, so the next Tab enters it and Shift+Tab comes back. It opens on a click, Enter or
   Space, never on hover. It sits to the side of the opener, with its top aligned and `space/inline` of
   distance (the margin of the panel carries it, as the gap of P92; Figma gives 8 and no layout token, and
   `sidebar/mobile-offset` is a position of the mobile menu, not this distance). It goes to the other side
   when it does not fit and stays inside the window, and it scrolls only when it is taller than the window.
   Its width is what its options need, at least a line of the expanded menu and at most
   `layout/input-width`, the width of the floating menus: Figma draws 220, with no token, and a width token
   goes to the next Figma batch. The title is the name of its opener. There is one panel per level; opening
   another of the same level closes the first. Esc closes the innermost and gives the focus back to its
   opener; a press outside, the focus moving to a line that is neither the panel nor the opener that holds it open, or a click on a link closes them. Opening a panel
   closes the balloon of its opener. An option with `options` shows `chevron-right` and opens the third
   level; it keeps the active look, with the arrow, when it holds the current page (T11), and the open look
   with Regular weight otherwise. The opener carries `aria-expanded` and `aria-controls`.

5. **`controls` crosses the shadow root.** An `aria-controls` by id cannot leave the shadow root of the item,
   the subitem or the rail button. The three get `controls`, a property of the element, by property only
   (no attribute), which the piece hands to its button as `ariaControlsElements` (a reference to an
   element of an ancestor shadow root is allowed). `nph-sidebar` sets it. The group of the item now carries
   `aria-controls` too, pointing to its subitems.

6. **The disclosure of the subitem and of the rail button (amends P98, items 8 and 9).** A subitem with
   `options` is a native `button` with `aria-expanded`, `expanded` (reflected) and the event `nph-toggle`
   with `detail: { expanded }`, as the group of the item (P98, item 3): Figma answered DSA-53 D-4. It has
   no `href` and is never `active`, each of them invalid input, as the group of the item. The rail button
   gets `type`, `link` (default) or `group`, reflected: a group is a native `button` with `aria-expanded`,
   `expanded` and `nph-toggle`, with no `href` or `counter`, and its flyout panel is the one of
   the second level. Amended on 16/11/2026 (DSA-85, D-3 of DSA-72): a group of the rail button takes `active`
   when the current page is inside it, and shows the active look with no `aria-current`; the subitem and the item
   keep their rule. Opening either closes its own balloon. The rail button of an open group draws the
   hover background and the solid icon. This is the only way to give the collapsed menu a button that
   opens a panel without a new tag.

7. **The answers of DSA-53 in the three pieces (amends P98, items 4, 9 and 10).** The focus border of the
   item, the subitem and the rail button is `focus/border`, not `color/primary` (the border fell below 3:1
   against the dark panel in three brands). More actions is the `nph-button` **secondary**, ghost and
   compact (D-3; P98 item 4 said the default severity). The counter of the rail button sits above the top
   end corner: `space/inline-tight` above and `border/width` inside the end edge, the x 19 and y -4 of a 40
   px button (D-1). The outline of the active counter is 4 px wide in the color of the panel it sits on (`sidebar/panel-background`, or `sidebar/panel-background-brand` on the brand panel), decorative
   and not tied to the focus ring (D-2): its width is `space/inline-tight`, which measures 4, not
   `border/width` and not `focus/ring-width`.

8. **The focus hook of `nph-button`.** `--nph-button-focus-border` is the one public hook: the color of the
   focus border, `var(--nph-button-focus-border, <the color of the severity>)`, read once, on the border,
   and not a token. Unset, nothing changes in any of the seven severities; the focus halo does not change.
   `nph-sidebar` sets it to `focus/border` on its close button only; a custom property inherits, so the hook
   is set on the button, never on the host of the menu, and the corner button keeps the default focus of
   `nph-button`. `nph-icon-button` is the icon-only `nph-button`, so the hook covers it. A test proves the
   default of the seven severities and the hook.

9. **The collapse button keeps the place of the icon (D-1).** The `sidebar` icon is not in `nph-icon`, and
   adding it is a foundation task that is not open. `nph-button` has no slot, so it cannot show a
   placeholder; and the code does not invent another icon. The collapse button is a native `button` in the
   shadow root of the menu, with the look of the `nph-button` primary ghost at `control/height-default` and
   `focus/border`, and an `nph-skeleton` of `icon/size-md` in the place of the icon, as the Figma draws it.
   It has `aria-label` (`collapse-label` or `expand-label`), `aria-expanded` and an `nph-tooltip` with the
   name. When the icon enters `nph-icon`, the button becomes `nph-button` with `icon-start="sidebar"`: no
   API changes.

10. **The search is `nph-input`, unchanged.** `nph-input` has no hook for its background and border. The
    menu redefines, on the search instance only, the two semantic tokens the field already reads:
    `--nph-color-input` takes `sidebar/search-border` and `--nph-color-background` takes
    `sidebar/search-background`. It is the cascade of custom properties of P02, which
    `tokens-cascade.test.ts` already exercises; no token is created or changed, and the hover and focus
    colors of the field stay its own. **Amended by DSA-193 (2026-12-08):** the search is compact
    (`size="compact"`, `input/height-compact`), keeps the default border of the field (`input/border`) and
    takes `sidebar/panel-background` as its background; the menu no longer redefines `--nph-input-border`,
    and `sidebar/search-background` and `sidebar/search-border` leave the repository. The search is drawn, in the expanded and mobile modes, only with
    `search-label`, its accessible name; `search-placeholder` and `search-value` complete it, and
    `nph-search-change` with `detail: { value }` follows the typing.

11. **The text is the product's.** The menu writes no word: `label` (the landmark, and the dialog),
    `collapse-label`, `expand-label`, `close-label`, `corner-label`, `search-label`, `logo-label`,
    `empty-text` and `error-text` come from the consumer, in its language. A collapse or close button with
    no name is not drawn, with one error; a missing `label` warns once and draws, as `nph-input`. The
    corner button is drawn with `corner-label` and turned off by `hide-corner-button`; the collapse button
    is turned off by `hide-collapse-button`: the Figma booleans, on by default, follow `hide-close` of
    `nph-dialog` (P87). `empty-text` takes the place of an empty list and `error-text`, an alert, the place
    of any list.

12. **The logo, the loading state and the rest of the open points.** The logo is the image of the brand
    library, not exported by Nephos: `logo-src`, `logo-mark-src` (the collapsed mode; `logo-src` when
    empty), `logo-label` and `logo-href`; with an href it is a link named by `logo-label`, without it an
    image with that text. It has no dark version (D-2). Loading draws six `nph-skeleton` rows (lines in
    the expanded and mobile modes, blocks the size of a rail button in the collapsed one) with
    `aria-busy="true"` on the list. The keyboard is Tab in reading order; the arrow keys between lines are
    optional in the pattern and are not offered. The expanded and collapsed widths move on
    `motion/expand-*`. The subitems of an open group are indented to the label of the group, and no
    `sidebar/group-line` is drawn: the evidence keeps the one line between the search and the navigation.
    The measures the evidence does not give come from existing tokens: the gap between lines is
    `space/inline-tight`, the group label takes `space/inline` above and below and `sidebar/item-padding` on
    the sides, and the gap in the logo row is `space/inline` (D-4).

13. **Tokens.** Only `--nph-sidebar-*`, the global focus and motion ones, and the neighbors the evidence
    names; no core or theme token. The scrolling list takes the room of the focus halo on every side and
    gives it back with a negative margin, so the scroll clips the halo of no line. No token was created
    or changed.

**Source.** Documentation `4633:27036`, page `1367:2` and sets `4605:9647`, `4605:9612`, `4605:9599`,
`4605:9589` and `4605:9594` of the Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 09/11/2026 with
the Figma UX QA and the textual audit approved, and the points of its approval page. The property names,
the shape of `items`, the events, the mode and the focus rules, the reference by element, the type of the
rail button, the focus hook, the skeleton in the collapse button, the redefinition of the search tokens,
the invalid-input rule and the limits of the flyout width are a technical proposal of this implementation.

**Out of scope.** A token, new or changed. The `sidebar` icon in `nph-icon` (D-1). A change in `nph-input`,
`nph-icon`, `nph-skeleton` or `nph-tooltip`. A group collapsible by its label, a complementary area, an
attached or inset surface and the `nph-drawer`. A keyboard shortcut to collapse. Arrow keys between lines.

**Pending decisions for Indiane.**

- **D-1 — the `sidebar` icon.** Adding it to `nph-icon` is a foundation task that is not open. Until then the
  collapse button shows a skeleton in its place. She frees the task.
- **D-2 — the dark logo.** The brand has not confirmed which version goes on a dark background. The dark
  logo does not ship until it does.
- **D-3 — the current page in a collapsed group.** The rail button of a group is never `active`, so in the
  collapsed menu nothing shows that the current page is inside a group until its panel opens. She confirms
  it, or asks for an active look on the rail button of the group that holds the current page.
- **D-4 — the measures Figma does not give.** The flyout panel is drawn at 220 with no token: the code takes
  the width its options need, between a line of the expanded menu and `layout/input-width`. The gap between
  lines, the padding of the group label and the gap of the logo row are not written either. She gives the
  tokens in the next batch, or accepts these.

**Answered on 16/11/2026 in the chat** (the task records the answers; each one is the date of Indiane's answer, and where she delegated the point, the answer is Claude's on market research with sources, by her delegation):

- **D-2 — the dark logo.** Confirmed as provisional: the dark logo does not ship until the brand team confirms which
  version goes on a dark background. Indiane takes the question to the brand; a new task carries the answer. Nothing
  changes in the code.
- **D-4 — the measures Figma does not give.** Confirmed: the flyout panel takes the width its options need, between a
  line of the expanded menu and `layout/input-width`, and the other measures come from existing tokens. Nothing changes.

**Answered on 16/11/2026 on the Figma previews** (frame `6753:17854`, page `988:6952`, light and dark; the task
records the other answers):

- **D-1 — the `sidebar` icon.** Confirmed: `sidebar` and `repeat`, Font Awesome Light, enter `nph-icon` (in Figma they
  are already there, `5876:219326` and `6791:116`), and the collapse button draws `sidebar` in place of the skeleton.
  In the code since 17/11/2026 (DSA-85): Elvys authorized the edit of the core icon list of `design.md` for the two
  names, as in P119 (item 14), and `nph-icon` has both, in Light and Solid; the collapse button draws `sidebar`.
- **D-3 — the current page in a collapsed group.** Not confirmed as drawn: in the collapsed menu, the rail button of the
  group that holds the current page shows the active look (Fluent 2 Nav, Salt vertical navigation). Since 16/11/2026
  (DSA-85) the rail button accepts `active` on a group: the same background and solid icon of the current page, with no
  `aria-current`, because the group is not a page; `nph-sidebar` sets it. It wins over the open look. The item of the
  expanded menu is still never `active`.

**Status.** Anatomy and behavior accepted by Indiane on 09/11/2026. D-1 and D-3 were answered on the previews (16/11/2026) and
D-2 and D-4 in the chat, as above. The dark logo stays provisional until the brand confirms (D-2). API and
semantics are reviewed in the pull request that brings them; the merge is the approval.

**Amendment of 27/11/2026 (DSA-121): the `background` property.** The decision above says the menu has "no
color property". `nph-sidebar` gains `background`, `neutral` (default) or `brand`, which reflects. It is the
one exception, decided by Indiane on 24/11/2026 (Figma preview `8293:27053`, the documentation `4633:27036`
accepted on 25/11/2026): it picks one of two token sets the menu owns (`sidebar/panel-*` or
`sidebar/panel-*-brand`, with `sidebar/toggle-foreground` or `sidebar/toggle-foreground-brand`), not a free
color. The neutral panel lifts with `elevation/raised` (mobile `elevation/drawer`); the brand panel has no
shadow. The rest of P116 stays: no slot, no `::part`, colors only through tokens. The outline of the active
counter of the rail button (D-2 of DSA-53) is the color of the panel the rail button sits on:
`sidebar/panel-background` on the neutral panel and `sidebar/panel-background-brand` on the brand panel; the
brand panel redefines `--nph-sidebar-panel-background` for what it holds. With the corner button off, the
foot is not drawn.

---

## P117 — `nph-stepper`: API and semantics

**Technical conflict.** The accepted documentation (frame `5569:6530`, sets `5541:1622` and `5540:581`)
gives the Figma properties `etapas`, `atual`, `status`, `estado`, `rótulo`, `número`, `descrição`,
`texto da descrição` and `opcional`, the behavior of a navigation with an ordered list and links
(W3C multi-page forms tutorial, APG Link pattern), the accessibility and the width limits, and leaves
the code API to the code, with eleven points open in the task. Eight points need a decision of their
own:

- the steps are a list of items with a label, an optional description, an optional mark, a status and a
  state of their own, and the Figma sets the status from the position of `atual` while the evidence says
  that "the page sets the status of each step": the code has to say how the list goes in and how the
  status is set;
- the evidence says a step is "a link or a button" and that "the page sets which steps are clickable",
  without saying what makes it one or the other, and the piece must not move the current step by
  itself;
- the hidden status text ("Completed", "Pending", "With error"), the word "Optional" and the "Step 2
  of 4" of the narrow width are text in the language of the consuming application, and the piece writes
  no word of its own;
- the evidence says a cut label shows the whole text in `nph-tooltip`, and the tooltip opens only on an
  element that takes focus (P77), while a pending step of the linear stepper is not clickable and takes
  no Tab;
- the evidence says below 600 px the stepper "becomes" `nph-progress` of the steps type, without saying
  how the switch is made, and a query does not accept a custom property;
- the evidence says nothing about input the contract does not accept, such as a status on the current
  step or an eighth step;
- the evidence leaves open where `aria-current="step"` sits when the current step is not a link, and
  whether the description and "Optional" enter the accessible name;
- the number, the label and the description use the text styles directly, with no token of their own.

**Decision.** `nph-stepper` is a Web Component with **open Shadow DOM** (P01), in one tag, with its CSS
in its own file imported `?inline`. It has no `::part`, no slot, no color property, no form association
and no vertical orientation. Anatomy only through semantic tokens, the `stepper/*` ones, the text roles
and the global focus ones. What it rejects renders nothing and emits `console.error` only in
development, once per cause: the rule of P21. An empty list is a mount: nothing, no error (P68). The
names follow P64.

1. **One component, `steps` is a property.** The steps are a list of
   `{ label, description?, optional?, status?, disabled?, href? }`, set by property only (no attribute,
   no slot): a list of objects does not serialize to an attribute. From 2 to 7 steps: two are allowed
   (DSA-65 D-1), the documentation asks for three to seven, and seven is the maximum; the piece never
   collapses steps (DSA-66 D-1 does not apply). `label` is one or two words, already localized.
   `description` is the support line, up to two lines, and on a step with an error it is the reason.
   `optional` shows the word of `optional-label`.

2. **`current` and the statuses.** `current` is an integer from 1 to the number of steps (the Figma
   `atual`), 1 by default, set by the page. The piece keeps no state: a click does not move it. The
   status of a step is `current` at that position, else the `status` it was given (`pending`,
   `completed` or `error`), else the one its position says: completed before `current`, pending after
   it. So the page can mark an error on any step, and a completed step after the current one in a
   non-linear process. The step at `current` takes no `status` and no `disabled`: the evidence says a
   blocked step cannot be the current one, and the current step is where the person is.

3. **`non-linear` and what is clickable.** `non-linear` is a boolean that reflects. Linear (the default):
   only the completed steps and the steps with an error are clickable. Non-linear: the pending steps are
   clickable too. A disabled step and the current step are never clickable, in either mode. A
   clickable step is an `a` when it has `href` and a `button` when it has none, so the page decides
   between a route and an action with the property it already has.

4. **The event is `nph-step-select`.** A button step fires it, `bubbles` and `composed`, with
   `detail: { step }`, the 1-based position, only when the person activates the step: never when code
   sets `current`. A link step fires only the native `click`, which a router handles as it handles any
   link, as the level of `nph-breadcrumb` does (P109). The piece does not change `current`, move the
   focus or update the page title: the page does, as the evidence says (appendix D). `href` takes
   `http:`, `https:`, `mailto:`, `tel:` or a relative address, parsed as the browser would
   (`java\nscript:` is caught); any other protocol is invalid input.

5. **The texts are properties of the consumer.** `completed-label`, `pending-label` and `error-label`
   are the hidden text at the start of each step; `optional-label` is the word "Optional"; `step-text`
   is the text of the narrow width, with the markers `{current}` and `{count}` filled in by the piece, in
   any order the language needs (the marker rule of `nph-pagination`). `label` names the `nav` and the
   host `aria-label` does it when there is no `label`, read by a property whose attribute is
   `aria-label` since a property called `ariaLabel` is the native ARIA reflection (P107, P109). A text
   the piece needs and the consumer did not give draws without it and warns once in development, since
   it may arrive after the first render.

6. **Invalid input.** The rule of P21: nothing is drawn and `console.error` is emitted in development,
   once per cause, for a `steps` that is not a list or has fewer than 2 or more than 7 steps, a `current`
   that is not an integer from 1 to the number of steps, a step that is not an object or has no `label`,
   a `status` outside the list, a `status` or `disabled` on the current step, and an unsafe `href`. A
   re-render with the same input stays silent, and a fixed input draws again with no leftover.

7. **Semantics.** A `nav` with an ordered list, one list item per step, and no tablist: the arrow keys
   do nothing. The current step is a `span` with `aria-current="step"` (on the element of the step, not on
   the list item, so a screen reader that announces the current state of a link announces it here too);
   it is not a Tab stop. A disabled step is a `span` with `aria-disabled="true"` and is not a Tab stop. The
   hidden status text opens each step, with no hidden text on the current one, since the attribute says
   it, and a disabled step with an error carries the pending text, because it looks pending (rule T11).
   The description and "Optional" are part of the step, so they enter its name by content and the reason
   of an error is read. The marker is `aria-hidden`. The connector is a decorative element of the list
   item of the step before it, `aria-hidden`, with no list item of its own.

8. **The cut label and its balloon.** The label of a pending, completed or error step is one line, cut by
   an ellipsis, and measured (`ResizeObserver` on the labels, `document.fonts.ready` and every update, as
   `nph-tabs`); only a cut label of a step that can take focus gets an `nph-tooltip` with the whole text
   as its description (the default relation, as P115 does). A clickable step is already a Tab stop. A
   pending step of the linear stepper is not clickable and takes no Tab, so when its label is cut it
   becomes a `span` with `tabindex="0"`, only to open the balloon: the reading of the evidence, "inferred
   from the linear rule and DSA-48, open for confirmation" (D-4). Amended on 17/11/2026 (DSA-82, D-4 of DSA-73,
   item 4 of P127): that `span` also carries a role (`button`, or `link` when the step has `href`) and
   `aria-disabled="true"`, so the screen reader names it; without a cut label it stays plain text. The current label is never cut: it wraps
   to up to two lines. A disabled step gets no balloon, because `nph-tooltip` opens only on an element
   that takes focus; the screen reader has the whole name by content. The hover wait, the focus without
   wait, the cancel by a click and Esc are the behavior of `nph-tooltip` itself (DSA-48 D1 and D2).

9. **The narrow width is `nph-progress`, drawn by the stepper.** The stepper draws both the list and an
   `nph-progress` of the steps type (`steps`, `step`, the label of the current step as `label`, the
   `step-text` as `value-text`), and a container query on the host hides one of them with `display: none`,
   which takes it out of the accessibility tree. The width that counts is the one of the stepper, not the
   window: a stepper in a card on a wide screen is as narrow as the card. The host takes inline size
   containment for it, so it stretches to the width of where it lives and has no width of its own: in a
   shrink-to-fit parent the page gives it one, which is a limit recorded in the sheet. A query does not
   accept a custom property, so the 600 px of the accepted contract is written in the CSS, in `rem`
   (`37.5rem`), as P87 does for the breakpoint of `nph-dialog`. `design.md` lists "create a breakpoint
   outside the four" as a mistake for the page grid (A55); this is a threshold of one component, accepted
   by Indiane in the documentation, and it is not a page breakpoint (D-2). `nph-progress` here
   had no error: a step with an error did not show as an error on the narrow width (D-3). Since 16/11/2026 (DSA-85)
   it does: with a step in error the bar takes `status="error"` at the first such step (a disabled one looks pending and
   does not count), and `help` names it with the error text, the label and the reason; the value text and the label
   stay those of the current step. Between 600 px and the
   room the steps need, the text column gives up its room first, down to nothing (a cut label ends in an
   ellipsis and a balloon), and the marker and the connector keep their structural minimum: the step area
   around the marker, and the connector at `stepper/connector-min-width` with its gap on each side. The
   current step keeps its width and so does the last one. Below the sum of those minimums, such as seven
   steps whose text is at its maximum at 600 px, the contract says nothing, and the list scrolls sideways
   inside its own box and takes the Tab key itself, so the keyboard can scroll it (WCAG 2.1.1). The
   scroller carries the room of the focus border and the halo as padding and takes it back with a negative
   margin, so the focus of a step is not clipped, and the balloons stay outside it. With forced colors the browser
   drops the shadow of the scroller's focus, so the scroller keeps an outline of its own in the system
   color `Highlight`, with no token, as the user's palette decides. The word "Optional" has no rule in the
   contract; it is treated as the label is, on one line and cut with an ellipsis when the text column is
   squeezed, so it never passes the step area, and it stays whole in the name of the step for the screen
   reader. No token minimum is reduced.

10. **Only color moves.** The change of a status and the hover run on `stepper/state-duration` and change
    color and background. With reduced motion nothing moves (DSA-62 D-3).

11. **Hover and focus.** Hover paints the pending and completed steps that can be activated with
    `stepper/item-background-hover`; on the step with an error it only underlines the label. A pending
    step that takes no activation is not painted: the paint would say it can be clicked. A focused step
    has no hover background (`focus/border` on `color/accent` is below 3:1 in dark in some brands). The
    focus is a border and a halo outside the step area, drawn by `::before` and `::after`, centered on it,
    which nothing clips because the connector keeps the steps apart. The current step has rest only.

12. **Tokens.** Only `--nph-stepper-*`, the text roles `--nph-text-label-sm-*` (the number),
    `--nph-text-label-md-*` (the label), `--nph-text-label-md-strong-*` (the current label),
    `--nph-text-body-sm-*` (the description and "Optional") and the motion easing. No token was created
    or changed. The CSS has one literal measure, the `37.5rem` of the container query (item 9).

**Source.** Documentation `5569:6530` and sets `5541:1622` and `5540:581` of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 10/11/2026 with the Figma UX QA and the textual audit
approved, and the points of its approval page. The property names, the shape of `steps`, the way a step
becomes a link or a button, the event, the invalid-input rule, the texts of the consumer, the balloon of
the cut label and the way the narrow width is drawn are a technical proposal of this implementation.

**Out of scope.** The vertical stepper, which waits for `nph-collapsible`. A token, new or changed. A
change in `nph-icon`, `nph-tooltip` or `nph-progress`. The contrast of the brand and error colors on
`color/dialog` in dark (D-1 of the task). A collapse of the steps. A form association.

**Pending decisions for Indiane.**

- **D-1 — the contrast on a dialog in dark.** Inside a dialog, in dark, some brand and error colors fall
  below the contrast minimum (`status/error-text` 3.62, `color/primary-text` 4.02, `focus/border` and the
  current ring 2.56, the error background 2.61). The stepper keeps its tokens. She decides whether the
  foundation fixes them for every component on a dialog. It does not block the pull request.
- **D-2 — the 600 px.** The accepted contract says 600 px; it is not one of the four breakpoints of
  `design.md` (`md` 768, `lg`, `xl`, `xxl`), and a query takes no custom property, so the code writes
  `37.5rem` and reads the width of the stepper, not the window. She confirms the value or chooses
  another.
- **D-3 — the error on the narrow width.** `nph-progress` of the steps type shows the position only; a
  step with an error does not show as an error. She confirms it, or asks for the error status of the
  progress when a step has one.
- **D-4 — the cut pending step.** The balloon of a pending step of the linear stepper needs a focusable
  `span` with no role, which is the reading of a rule the evidence marks "open for confirmation", and the
  hover background paints only the steps that can be activated. She confirms the reading, or asks for
  another.
- **D-5 — a status against the position.** The page may give a step a status that its position does not
  say, such as a pending step before the current one. The Figma draws only the position (completed
  before, pending after), and the connector follows the position too: brand before the current step,
  neutral after it. She confirms it, or asks for the connector to follow the status of the steps.

**Answered on 16/11/2026 in the chat** (the task records the answers; each one is the date of Indiane's answer, and where she delegated the point, the answer is Claude's on market research with sources, by her delegation):

- **D-2 — the 600 px.** Confirmed: 37.5rem in a container query on the stepper, which reads its own width. Nothing
  changes.
- **D-4 — the cut pending step.** Decided by Claude, by her delegation, partly confirmed. The hover background only on
  the steps that can be activated: confirmed (it was already so). The balloon of a cut label on a pending step: not a
  focusable span with no role, but a focusable element with a role and `aria-disabled`, so the screen reader names it (APG,
  focusability of disabled controls); the balloon comes from the change in `nph-tooltip` (item 1 of P127). In the code
  since 17/11/2026 (DSA-82, item 4 of P127): the step is a `span` with `role="button"` (`role="link"` when the step has
  `href`), `aria-disabled="true"` and `tabindex="0"`, only while its label is cut; the role was a choice of the code owner,
  and Indiane confirmed it on 23/11/2026 (DSA-82, D-1).

**Answered on 16/11/2026 on the Figma previews** (frame `6753:17854`, page `988:6952`, light and dark; the task
records the other answers):

- **D-1 — the contrast on a dialog in dark.** Yes, the foundation fixes it at the source, with existing primitives, in
  dark only: `status/error-text` to `core/danger/200`, `status/error` to `core/danger/300`, `color/primary-border` to
  `theme/brand-200` in the seven brands, and `theme/brand-text-dark` one tone lighter in Gerencial, Comercial,
  Financeiro and Recursos Humanos. Light does not change. The tokens are on `v/5.0.0` with DSA-84; nothing changes in
  the component.
- **D-3 — the error on the narrow width.** Not confirmed as drawn: on the narrow width `nph-progress` shows the error
  status when a step has an error (WCAG 1.4.10). Item 9 records how (DSA-85).
- **D-5 — a status against the position.** Not confirmed as drawn: the connector follows the status of the steps. Only
  the line after a completed step takes the brand color, and a pending step before the current one (skipped) keeps a
  neutral line (Carbon, progress indicator). Since 16/11/2026 (DSA-85) `data-complete` is true only after a step whose
  status is `completed`, so a step with an error before the current one keeps a neutral line too.

**Status.** Anatomy and behavior accepted by Indiane on 10/11/2026. D-1, D-3 and D-5 were answered on the previews (16/11/2026)
and D-2 and D-4 in the chat, as above. API and
semantics are reviewed in the pull request that brings them; the merge is the approval.

## P118 — `nph-tree`: API and semantics

**Technical conflict.** The accepted documentation (frame `5876:216753`, sets `5485:350`, `5485:421`
and `5485:766`) gives the Figma properties `tipo`, `estado`, `checkbox`, `ícone`, `rótulo`,
`conteúdo` and `seleção`, the behavior of the WAI-ARIA APG tree view, the accessibility and the
limits, and leaves the code API to the code, with nine points open in the task. Seven points need a
decision of their own:

- the documentation names three parts, the item, the group of children and the tree, and the roles
  `tree`, `group` and `treeitem`, the roving Tab stop, the typing of a letter, the balloon of a cut
  label (which `nph-tooltip` looks up in its own root) and the cascade of the selection all cross
  those parts: the code has to say whether the parts are tags or drawn parts;
- the evidence says how the selection behaves but not how it goes in and out of the piece: the
  chosen item, the checked and mixed items, the open branches, the icon and the loading and error of
  each branch are all data the page must set and the person changes;
- the evidence says a branch with no loaded children "goes to loading" and that "Try again" is the
  action of the item, without saying how the page is asked, how it answers or how the failure is
  told;
- the texts ("Couldn't load.", "Try again", "No items", "This folder has no items yet.") are in the
  language of the consuming application, and the piece writes no word of its own;
- `nph-tooltip` opens only on an element in the Tab order (P77), and in a tree with one Tab stop only
  one item is in it, while the evidence asks for the balloon on hover over any cut label;
- the evidence says rename and delete go to an `nph-context-menu` opened by the item, and a menu
  reports the element under the pointer, which with open Shadow DOM is inside the tree;
- the evidence says nothing about input the contract does not accept, such as a repeated id, and
  nothing about where the focus goes when the item that holds it leaves.

**Decision.** `nph-tree` is a Web Component with **open Shadow DOM** (P01), in **one tag**, with its
CSS in its own file imported `?inline`. It has no `::part`, no slot, no color property and no form
association. Anatomy only through semantic tokens, the `tree/*` ones, the text roles and the motion
pair. What it rejects renders nothing and emits `console.error` only in development, once per cause:
the rule of P21. An empty `items` is a mount (P68). The names follow P64.

1. **One tag; the three Figma sets are drawn parts.** The item, the group and the tree are parts the
   piece draws in one shadow root, not tags (`nph-tree-item` and `nph-tree-group` do not exist). The
   roles, the Tab stop, the keys, the balloon and the cascade need one root, as the tree of
   `nph-table` does (P101); and the Tree Select and the Tree Table take the whole `nph-tree`.

2. **`items` is a property.** A list of `{ id, label, children?, branch?, disabled?, loading?,
   error? }`, set by property only: a list of objects does not serialize to an attribute. `id` is a
   unique non-empty string and is the value every other property and event carries. A node is a
   branch when it has `children` or `branch: true`; `branch: true` with no `children` is a branch not
   loaded yet. There is no depth limit in the piece (the documentation asks to review the structure
   above five levels). The list is replaced, never changed in place; the render is keyed by `id`, so
   an item that leaves takes its own element, and its focus, with it.

3. **The selection is state the person and the code both change.** `selection` is `none` (default),
   `single` or `multiple` and reflects. `selected` (an id) is read in single selection, `checked` (a
   list of ids) in multiple, and `expanded` (a list of ids) in every one; they are the current state,
   as in the native controls, so the person changes them and an event says so, and setting them from
   code fires nothing. Ids the piece does not know are ignored in silence, because a node may arrive
   later. `icons` is one boolean for the whole tree, so the icon is on every node or on none by
   construction.

4. **The cascade.** On by default in multiple selection: checking a parent checks its enabled
   children, a parent is checked when all its enabled children are, mixed when only part of them is,
   and a mixed or unchecked item gets checked by a click. A disabled item keeps its own state, is not
   changed by the cascade and stays out of the count of its parent; a disabled branch neither hands its
   mark to its children nor takes theirs. A parent whose children are all
   disabled is checked by its own mark. A checked parent whose children load later checks them.
   `check-strictly` (`checkStrictly`) turns the cascade off, and then nothing is mixed. The list in
   `nph-tree-check` holds the ids in the checked state, in the order of the tree, closed branches
   included.

5. **The events.** All `bubbles` and `composed`, and only when the person acts: `nph-tree-toggle`
   `{ id, expanded }`; `nph-tree-select` `{ id }` (single selection, only when the choice changes);
   `nph-tree-check` `{ id, checked, value }`, where `value` is the new whole list; and
   `nph-tree-load` `{ id, retry }`.

6. **Load on demand is derived from the data.** A branch that is open, has `branch: true`, has no
   `children` and no `error` is loading, and so is a branch with `loading: true`: the spinner takes
   the place of the chevron and the item carries `aria-busy`. The piece fires `nph-tree-load` once
   when the person opens such a branch, and once more only after the page has answered (opening,
   closing and opening it again before the answer asks nothing); the page loads and replaces `items` with the `children`, or
   with `error: true`, which shows the error row in place of the children. Pressing "Try again"
   (Enter or a click on the error row) fires `nph-tree-load` with `retry: true` and the row goes to
   loading at once, until `items` brings that branch back as another object or without `error`: an
   update of some other branch keeps the retries still waiting. A branch opened by the code loads but does not fire
   the event: the page that opened it loads it. The first load of the tree is `loading` with an empty
   `items`: three `nph-skeleton` rows at the height of the item, `aria-hidden`, and the host busy.
   The failure of that first load has no row in the contract, so the page shows its own message.

7. **The texts are properties of the consumer.** `empty-heading` and `empty-description` for the
   empty tree (`nph-empty`), `error-text` and `retry-text` for the error row. `aria-label`,
   `aria-labelledby` or `label` name the tree. A text the piece needs and the consumer did not give
   draws without it and warns once in development, since it may arrive after the first render.

8. **The host is the tree.** `role="tree"` is set through `ElementInternals`, so `aria-label` and
   `aria-labelledby` of the host name it (a reference cannot cross into a shadow root), and
   `aria-multiselectable` and `aria-busy` follow the state. Inside, a `treeitem` per node and a
   `group` per open branch; the group is the sibling of its item, and the item owns it by
   `aria-owns`, so the box of the item is only the row: the focus, the hover and the scroll to the
   focus are the row's. The tree has no role while it is empty. The name of an item is its `label`,
   set as `aria-label`, so the children it owns never enter it; a cut label with a balloon is named
   by the balloon (`relation="name"`), which holds the same text. `aria-selected` on every item in
   single selection, `aria-checked` on every item in multiple, never both; `aria-level`,
   `aria-setsize` and `aria-posinset` on every item, the error row included. The error row is a
   `treeitem` inside the group of its branch, named by the phrase and the action together.

9. **The keyboard.** One Tab stop, by roving `tabindex`: while the focus is inside, the item with
   focus holds it; when the focus leaves the tree, the stop goes back to the chosen item if it is
   drawn, else to the first, so the next Tab enters there, as the contract says. Down and Up pass through a disabled item, which takes focus with
   `aria-disabled` and does nothing; Right and Left open, close and go down and up as the APG says,
   and in right-to-left writing they swap; Home, End, the asterisk and a letter (the next label
   that starts with it, around the end) are the APG's; Enter and Space follow the selection (single
   chooses; multiple checks, and Enter on a branch opens or closes it; none opens or closes with
   Enter and Space does nothing). Esc and Tab belong to the container. When the item that holds the
   focus leaves, because its parent closed or `items` was replaced, the focus goes to the nearest
   ancestor still drawn, else to the Tab stop; when the focus was elsewhere, the piece takes none.

10. **The pointer.** The chevron opens and closes; the rest of the row chooses (single), checks
    (multiple) or, with no selection, opens and closes. Hover only paints: it moves no focus and
    chooses nothing. A click puts the focus on the item with no focus border: the border is for the
    keyboard (`:focus-visible`).

11. **The balloon of a cut label.** The label is one line cut by an ellipsis, measured
    (`ResizeObserver`, `document.fonts.ready` and every update, as `nph-tabs` and `nph-stepper`); a
    cut label gets an `nph-tooltip` with the whole text. The balloon opens only on an element in the
    Tab order (P77), so the piece gives the stop where the evidence needs it: an item takes
    `tabindex="0"` before the focus moves to it by the keyboard, and, over a cut label, in the
    capture phase of `pointerenter`, before the balloon hears the pointer. The stop goes back when
    the pointer goes to another item or leaves the tree, when the person presses Tab, and when
    another item takes focus. The pointer leaving is read on the host, not on the list, because the
    balloons are drawn beside the list: going from the item onto its balloon keeps both. It is a
    bounded exception to the single Tab stop and it is tested.

12. **Context menu.** The object of an `nph-context-menu` is the host of the tree. `itemIdOf(element)`
    returns the `id` of the node whose row holds the element, so the `origin` the menu reports (the
    first element of the composed path, or the focused item when the menu opens from the keyboard)
    says which node it is for. The tree cancels no `contextmenu`. The host is not focusable, and a
    menu that closes calls `focus()` on its object, so `focus()` on the host puts the focus on the item
    that held it last, or the one a menu was opened on by the pointer, else on the Tab stop.

13. **The checkbox of the item.** `nph-checkbox` is drawn `inert` and `aria-hidden`, with the label of
    the item as its `label` (the dropdown menu does the same, P92), and is never `disabled` by the
    tree, so the opacity of the item fades it once. The box does not take its own hover when the
    pointer is over the row: `nph-checkbox` hovers only through `:hover` in its own shadow root and
    has no way to be forced; it is the limit of DSA-45 D-3, which the evidence says the tree
    inherits, and of DSA-17 D7 for the checked box. A change in `nph-checkbox` is outside this task.

14. **Look and movement.** The face of the row carries the background, the bar and the opacity of a
    disabled item; the focus border is the `::after` of the row, drawn inside, over the bar and at
    full opacity (the recommendation of D-2). Focus wins over hover; selected with hover is selected.
    **Update (DSA-93, 2026-11-18):** the focus moved to the border and halo of the list items: the
    `::before` draws a 1 px border outside the row and the `::after` a 4 px halo outside the border, with
    the bar visible inside and the focused row above its neighbors. The text above stays as history.
    The chevron is one `chevron-right` that turns a quarter in `motion/expand-duration` and
    `motion/expand-easing`; the open chevron is that glyph turned, the same drawing as
    `chevron-down`; with reduced motion it swaps with no turning. The spinner takes `color/primary`
    (the accepted Figma binds it, `nph-spinner` takes `currentColor`). Right-to-left writing mirrors
    the indent, the bar and the closed chevron. With forced colors the selection and the focus use
    system colors. Nothing else moves.

15. **Tokens.** Only `--nph-tree-*` (every one of them), the text roles `--nph-text-body-md-*` and
    `--nph-text-label-md-*`, the motion pair and `--nph-color-primary`. No token was created or
    changed, and the CSS has no literal measure. **Update (DSA-93, 2026-11-18):** the focus outside the
    row added `tree/focus-halo`, `tree/focus-halo-width` and `tree/focus-halo-radius`, and pointed
    `tree/focus-border-width` and `tree/focus-border-radius` to the focus tokens of the list items.

**Source.** Documentation `5876:216753` and sets `5485:350`, `5485:421` and `5485:766` of the Figma
file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 11/11/2026 with the Figma UX QA and the textual audit
approved, and the points of its approval page. The one tag, the shape of `items`, the state
properties, the events, the derivation of the loading, the texts of the consumer, the host role, the
hand-given Tab stop, `itemIdOf` and the invalid-input rule are a technical proposal of this
implementation.

**Out of scope.** The Tree Select and the Tree Table, and the tree of `nph-table`. A token, new or
changed. A change in `nph-checkbox`, `nph-icon`, `nph-spinner`, `nph-skeleton`, `nph-empty` or
`nph-tooltip`. Guide lines, a depth limit, a button inside the row, drag and drop, and the failure of
the first load of the tree.

**Pending decisions for Indiane.**

- **D-1 — the Tree Table.** Whether the Tree Table reuses the cell of the tree of `nph-table` and
  stays apart from `nph-tree`, or the two are unified. Recommended: keep both. It is decided in the
  plan of the Tree Table, and it does not block this task.
- **D-2 — the focus of the disabled item.** The disabled item takes focus by the arrows, and Figma has
  no disabled-with-focus variant. Whether the focus border fades with the item or stays on top at full
  opacity. Recommended, and built: on top, at full opacity. It does not block the pull request.

**Answered on 16/11/2026 in the chat** (the task records the answers; each one is the date of Indiane's answer, and where she delegated the point, the answer is Claude's on market research with sources, by her delegation):

- **D-1 — the Tree Table.** Confirmed: keep both. The Tree Table reuses the tree cell of `nph-table` (a treegrid, whose
  rows have cells and widgets) and stays apart from `nph-tree` (APG treegrid pattern). Nothing changes; the plan of the
  Tree Table follows this answer.

**Answered on 16/11/2026 on the Figma previews** (frame `6753:17854`, page `988:6952`, light and dark; the task
records the other answers):

- **D-2 — the focus of the disabled item.** Confirmed: the focus border draws over the disabled item at full opacity;
  the dimmed item stays exempt from contrast (WCAG 2.4.7 and 1.4.11, APG keyboard interface). Nothing changes in the
  code.

**Status.** Anatomy and behavior accepted by Indiane on 11/11/2026. D-1 was answered in the chat and D-2 on the previews
(16/11/2026), as above. API
and semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P119 — `nph-file-upload`: API and semantics

**Technical conflict.** The accepted documentation (frame `5311:8328`, sets `5297:7473` and
`5298:7669`) gives the Figma properties `formato`, `estado` and `tipo`, the behavior of a drop zone
with a real button (the APG Button pattern, WCAG 2.4.3, 2.5.7 and 4.1.3), the accessibility, the
width limits and the answers to the appendix, and leaves the code API to the code, with seven
points open in the task. Eight points need a decision of their own:

- the zone and the item are two Figma sets, the focus has to move between items after a removal and
  one live region has to announce what changes in the list, and the evidence does not say who owns
  the list: the zone, which would have to keep files and send them, or the page;
- the evidence says "a file above the maximum size: the item goes to error, with the reason in
  text" and "the error of the zone (limit, format)", without saying where the type, the size and the
  number are checked, nor who chooses the reason of each one;
- the Figma state of the zone includes `hover` and `foco`, which "come from the button", and
  `arrastando`, which a story cannot reach by a property: the code has to say how they are
  detected and which state wins when several apply;
- the hidden texts and the messages of the live region ("2 files added", "Error: X not sent.
  Reason.", "Uploading · 64%", "Remove X", "Cancel upload of X") are text in the language of the
  consuming application, and the piece must write no word of its own;
- the evidence says the error of the zone "is tied to the button by `aria-describedby`", and the
  button is an `nph-button`, which forwards no `aria-describedby` into its own shadow root, while an
  id does not cross a shadow root and the task forbids changing `nph-button`;
- the evidence says the zone sits inside `nph-field` and that "the reason of the error stays in the
  zone itself", while `nph-field` writes `invalid`, `description`, `label`, `required` and
  `disabled` on its control and draws its own message line;
- the evidence says the thumbnail of the image kind is "cut from the chosen file at 64 by 64 with
  `object-fit: cover`" and leaves open who cuts it and what the image kind does before it is ready;
- the dashed border is a stroke style, and the build does not accept that type yet.

**Decision.** `nph-file-upload` is a Web Component with **open Shadow DOM** (P01), in two tags,
each with its CSS in its own file imported `?inline`: `nph-file-upload`, the zone and the list, and
`nph-file-upload-item`, the row of one file, in its own directory because the library build has one
entry per directory (as `nph-sidebar-item`). It has no `::part`, no slot, no color property and no
form association. Anatomy only through semantic tokens, the `file-upload/*` and
`file-upload-item/*` ones, and the text roles and the global focus width. What it rejects renders
nothing and emits `console.error` only in development, once per cause: the rule of P21. An empty
list is a mount: the zone alone, no error. The names follow P64.

1. **The page owns the list.** `files` is a property only (a list of objects does not serialize to
   an attribute): `{ id, name, size?, format?, kind?, status?, progress?, reason?, href?,
   thumbnail?, file? }`. The zone keeps no list, sends nothing over the network and has no form
   association, as `selected` is the page's in `nph-tree`. `id` is unique and `name` required;
   `status` is `ready` (default: the upload happens together with the form), `uploading`, `sent`,
   `error` or `done`; the code does not tell "upload with the form" from "automatic upload": the
   first is the page leaving the entry in `ready`, the second the page putting it in `uploading` at
   once. `uploading` needs `progress` from 0 to 100, because the item says "Uploading · 64%".
   `size` is in bytes and the item writes it with `Intl` in the language of the element, "2.4 MB";
   `format` falls back to the extension of the name, in capitals. `kind` is `file` or `image`, an
   image when `file` is an image. `href` opens a `done` file and takes `http:`, `https:`, `blob:` or
   a relative address, parsed as the browser would; without it the name of a `done` item is text and
   the item warns once.
2. **The zone validates what the person chose and the page decides what to show.** `accept` (the
   syntax of the native file field: `.pdf`, `image/*`, `image/png`), `max-size` (bytes) and
   `max-files` are checked file by file, in this order: the type, the size, then the room left by
   `max-files` less the files already in the list. The zone fires `nph-file-upload-add`, `bubbles`
   and `composed`, `detail: { files, rejected }`, only when the PERSON chooses in the picker or drops
   (never for code, and never for no file): `files` are the `File` objects that pass, `rejected` are
   `{ file, reason }` with `reason` `type`, `size` or `count`. So format and size stay separate
   messages, as the evidence asks: the page writes the sentence of each reason. The page adds the
   accepted files to `files`, adds a file above the size as an entry in `error` with its reason (the
   evidence: the item goes to error), and says a type that is not accepted or a passed limit in
   `error`.
3. **The state of the zone is derived, by precedence.** `disabled`, then dragging, then error, then
   limit, then empty (rule T11: disabled wins and leaves no state border and no state background).
   `error` is the reason, already localized: filled in, the zone goes to error and the reason takes
   the place of the rule, with the `circle-xmark`. Limit is `max-files` reached: the zone changes by
   itself, the phrase says the limit (`limit-text`), the rule says how to free space (`limit-rule`)
   and the button is disabled. Dragging is the depth of `dragenter` and `dragleave` over the zone
   while the dragged data has files; the button leaves with `visibility: hidden` and `inert`, so its
   place is kept and the height does not change. Hover and focus are read from the button: the
   pointer over it and its keyboard focus (`:focus-visible` of the native button) turn the zone icon
   solid, and nothing else changes; away from the button the zone does not react.
4. **The texts are properties of the consumer.** `prompt`, `button-text`, `dragging-text`, `rule`,
   `limit-text`, `limit-rule`, `uploading-text` (`{progress}`), `sent-text`, `done-text`,
   `retry-text`, `remove-label` and `cancel-label` (`{name}`) and the messages of the live region
   `added-text` (`{count}`), `sent-announcement` (`{name}`), `error-announcement` (`{name}`,
   `{reason}`) and `removed-announcement` (`{name}`). The zone passes the ones the items use down to
   them. A text the piece needs and the consumer did not give draws without it and warns once in
   development, since it may arrive after the first render (the rule of `nph-stepper`).
5. **The description is on the group, not on the button.** `nph-button` forwards no `aria-describedby`
   and an id does not cross its shadow root, and the task forbids changing it. The zone is a
   `role="group"` named by `label`, described by `aria-describedby` on the rule or the reason and on
   the `description`, in the same root. It was a limit of this implementation and a pending decision (D-2); amended
   on 17/11/2026 (DSA-82, item 5 of P127): the button is also described by the rule or the reason, through the
   `description` of `nph-button`.
6. **`nph-field` contract.** The zone takes the contract of P83 as a control: `label` names the
   group, `description` is the help text and is never drawn, `required` only reflects (the asterisk
   is the label's and `aria-required` is not valid on a group), `disabled` adds up as for any
   control, and `invalid` puts the zone in error only with a reason to say: the message of the field
   in `description`, or its own `error`. So the zone is never red without a reason (WCAG 1.4.1),
   and the evidence rule "the reason stays in the zone" holds when the page sets `error`. The field used to draw
   its own line too (D-4); amended on 17/11/2026 (DSA-82, item 6 of P127): it draws none under the zone. `focus()` on the host goes to the button, which is
   what a click on the label of the field asks.
7. **The item.** `nph-file-upload-item` is a public tag and works alone, as the row of a list of
   files already saved. It takes `name`, `status`, `kind`, `format`, `bytes`, `progress`, `reason`,
   `href`, `thumbnail`, `size`, `disabled`, `file-id` and the texts, and fires
   `nph-file-upload-remove` (`detail: { id, cancel }`, `cancel` while uploading) and
   `nph-file-upload-retry` (`detail: { id }`), both `bubbles` and `composed`, only when the person
   acts. Three text lines under the box: the name, the format and size, and the status line, which
   `ready` does not have; this reading of "name, format and size, status" is what gives the 86 of the
   error item (borders, padding and 20 + 4 + 16 + 4 + 16) and the 66 of the others, and it is
   confirmed by the evidence (D-5). The name is cut on one line with an ellipsis and carries a
   `title`. The status line of an upload in progress is a `role="progressbar"`, named by the file name
   and valued by the visible text; it is not on the host, because a progressbar has presentational
   children and would hide the buttons. The name of a `done` file is a link whose click area is
   stretched across the row by an `::after`, and the remove button is a sibling above it, so there is
   no control inside a control; the hover is on the whole row and the focus ring is drawn by the
   row for `:focus-visible` of the link. Both buttons are `nph-button`: "Try again" secondary ghost
   with `rotate-right`, and the remove button icon only with `xmark`, named "Remove X" or "Cancel upload
   of X" by the `label` of the button, which is also its tooltip. `size` is the size of the form,
   `default` or `large`; `compact` is invalid input.
8. **Disabled.** The zone disabled dims the whole zone and carries `aria-disabled`; the items it
   draws are disabled too: they go back to the ready look, under `file-upload/disabled-opacity`, with
   a real `disabled` on both buttons and the name as text. The evidence says the item has no disabled
   state and that, with the whole form disabled, "the code follows the same rule (disabled wins)";
   the visual detail is D-3.
9. **The focus moves only when the page changes the list.** After the picker closes, with files or
   without (`change` and `cancel`), the focus returns to the button. After the person activates the
   remove button the zone notes the item and its position; when `files` no longer has it, the focus goes
   to the remove button of the item now in that position (the next), else the last (the previous),
   else the button. After "Try again" the zone notes the item and, when it is no longer in `error`,
   moves the focus to its remove button. A pending move that the page never completes does nothing, and
   the focus is never taken from where the person went: it moves only when it is on nothing or inside the
   zone.
10. **One live region.** `aria-live="polite"`, `aria-atomic`, visually hidden, in the zone. It compares
    `files` before and after: the entries that were not there and are not `done` and not `error` are
    "added" (as a count), an entry that becomes `sent` is "sent", an entry that becomes `error`, or
    comes in `error`, says "Error: X not sent. Reason", and an entry that left is "removed". Nothing
    is said on the first list the zone draws, a file that arrives `done` is not "added", and a change
    of progress alone says nothing: the progress stays in the visible text and in the progressbar.
11. **The compact format is a container query.** The host takes inline size containment and the CSS
    applies the compact layout in `@container (min-width: 41.75rem)`: a query does not accept a custom
    property, so the 668 px of the accepted contract is written in `rem` (668 / 16), as P87 does for
    the breakpoint of `nph-dialog` and P117 for the 600 px. It reads the width of the zone, not of the
    window. `format` reflects, the zone keeps the default format below the threshold and never breaks
    into lines. The zone stretches to the width of where it lives; in a shrink-to-fit parent, give it
    a width. The default format is 186 high and the compact 66, which the tests measure.
12. **The thumbnail.** The zone makes it: for an `image` entry with a `file` that is an image and no
    `thumbnail`, it reads the picture with `createImageBitmap`, cuts the central square, draws it
    64 by 64 on a canvas and hands the item an object address (`blob:`), which it gives back when the
    entry leaves, when its file changes and when the zone leaves the page. The original never goes
    into the thumbnail. Until it is ready, or when the file cannot be read as a picture, the item
    shows the `file-image` icon: the fallback of the evidence for an image kind without `nph-image`.
    A `thumbnail` the page gives wins and nothing is made.
13. **Tokens.** Only `--nph-file-upload-*`, `--nph-file-upload-item-*`, `--nph-focus-ring-width` and the
    text roles `--nph-text-label-md-*`, `--nph-text-body-md-*` and `--nph-text-body-sm-*`. No token was
    created or changed. The CSS has two literal measures: the `41.75rem` of the container query and the
    `1px` of the visually hidden boxes of the live region and the description. **The dashed border**: the
    Figma token `file-upload/border-style`, pointing to `core/border-style/dashed`, is not in the
    repository, because the build refuses the `strokeStyle` type, and the task's gate
    `stroke-style-token` stays `pending` with Indiane (Claude in Figma): an agent of the code owner never
    creates or changes a token. As the task says, until then the zone writes `border-style: dashed`,
    with a comment that points to the gate; when the tokens exist, one line changes.
14. **Icons.** `file-lines` and `file-image`, light and solid, enter `nph-icon` with this change, as the
    task says: the map, the demo and a test of `nph-icon`, and the list `icones_nucleo` of `design.md`,
    which the test of `nph-icon` binds to the map (the precedent of DSA-54 and DSA-69; no token
    changes). The edit of `design.md` is only the `conteudo_e_dados` line of `icones_nucleo`, under the
    explicit authorization of Elvys for the `icones_nucleo` list, relayed by the orchestrator session
    on 11/11/2026; it fulfills the instruction of the task, which puts the two icons in `nph-icon`, and
    is in its own commit (`aee9d61`). The Figma list of `conferir-nph-icon-figma.cjs` is not touched: its node ids are not in
    the evidence.

**Source.** Documentation `5311:8328` and sets `5297:7473` and `5298:7669` of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 10/11/2026 with the Figma UX QA and the textual audit
approved, and the points of its approval page. The names of the properties and events, the controlled
list, the validation and its reasons, the derived states, the live region, the focus rules, the
container query, the thumbnail and the way the description reaches the group are a technical proposal
of this implementation.

**Out of scope.** A token, new or changed, including the two `border-style` tokens and the
`strokeStyle` type of `scripts/tokens-lib.mjs`. A change in `nph-button`, `nph-icon-button`,
`nph-spinner` or `nph-image`. The single file field (`nph-input-file`) and the list of files in the
columns of `nph-data-table`. The upload itself, a web address, a confirmation on removal and an extra
state for a server error. A form association and the reading of a dropped folder.

**Pending decisions for Indiane.**

- **D-1 — the dashed border.** The gate `stroke-style-token` of DSA-74 waits for the `strokeStyle` type in
  `scripts/tokens-lib.mjs` and for `core/border-style/dashed` and `file-upload/border-style`, which are
  token work for Claude in Figma. The zone writes `border-style: dashed` until then. It blocks the
  `done` state of the task, not the pull request.
- **D-2 — the description of the button.** `nph-button` forwards no `aria-describedby`, so the rule and the
  reason describe the group of the zone and not the button itself. She decides whether `nph-button` gains a
  `description` property (a change outside this task).
- **D-3 — the items of a disabled zone.** The design has no disabled item; the code dims the items, disables
  their buttons and takes the link out. She confirms it, or draws the disabled item.
- **D-4 — the error of the zone and the error of the field.** The zone says the reason itself and the field
  may also draw its message line. She confirms where the reason is shown inside `nph-field`.
- **D-5 — the lines of the item.** The format and size line is separate from the status line, and `done`
  shows the `circle-check` and a word. She confirms the reading.

**Answered on 16/11/2026 in the chat** (the task records the answers; each one is the date of Indiane's answer, and where she delegated the point, the answer is Claude's on market research with sources, by her delegation):

- **D-2 — the description of the button.** Decided by Claude, by her delegation: `nph-button` gains a `description`
  property that it forwards as `aria-describedby` inside its shadow root, so the rule and the reason of the zone describe
  the "Choose files" button itself (an id reference does not cross a shadow root). In the code since 17/11/2026 (DSA-82,
  item 5 of P127), as an addition that changes nothing for a button without it.
- **D-4 — the error of the zone and the error of the field.** Confirmed, with one message: the reason shows once, in the
  zone, in place of the rule; inside `nph-field` no second message line is drawn under the zone (WCAG 3.3.1; GOV.UK file
  upload). In the code since 17/11/2026 (DSA-82, item 6 of P127): the zone already showed the reason in place of the rule,
  and `nph-field` no longer draws its error line under a control that shows the reason itself.

**Answered on 16/11/2026 on the Figma previews** (frame `6753:17854`, page `988:6952`, light and dark; the task
records the other answers):

- **D-3 — the items of a disabled zone.** Confirmed: with the zone disabled, the items dim with
  `file-upload/disabled-opacity`, go back to the ready look, their buttons are disabled and the name has no link (a
  disabled component is exempt from 3:1, WCAG 1.4.11). Nothing changes in the code.
- **D-5 — the lines of the item.** Confirmed the reading of the code: the status takes a third line, under format and
  size; the ready item has no status (66); the others are 86; in the complete state the name becomes a link to the saved
  file (Carbon, file uploader). Nothing changes in the code.

**Status.** Anatomy and behavior accepted by Indiane on 10/11/2026. D-1 waits for Indiane with the gate
`stroke-style-token`; D-3 and D-5 were answered on the previews (16/11/2026) and D-2 and D-4 in the chat, as above. API and
semantics are reviewed in the pull request that brings them; the merge is the approval.

## P120 — `nph-scheduler`: API and semantics

**Technical conflict.** The accepted documentation (frame `6151:11160`, sets `6142:1744` and `6141:9258`)
gives the Figma properties `vista`, `tamanho-de-tela`, `estado` and `lateral` and, for the event, `cor`,
`tipo` and `estado`; the behavior of a calendar in which each day and each event is a Tab stop (a
deliberate deviation from the APG Grid pattern); the accessibility, the limits and the tokens; and leaves
the code API to the code, with seven points open in the task. Ten points need a decision of their own:

- the scheduler is one Figma set with an inner event, the toolbar buttons, the view select, the
  checkboxes, the avatar stack, the skeleton rows and the popover come "by instance", and the popover
  looks its trigger up in the same root through `for`, so the code has to say how many tags there are
  and who owns the events;
- the data (the events, the calendars, the people and the texts) comes from the screen, and the
  evidence says neither the shape of an event, nor how a calendar gives it its color, nor which
  instant format avoids a time zone, nor what an event that crosses midnight is;
- the evidence says "the scheduler hands the click on the event to the screen" and also "Enter or Space on
  the event opens the detail in the nph-popover and moves the focus into it", while opening, creating
  and editing the detail belongs to the product;
- the Tab order the evidence asks for (toolbar, side panel, days, events in start order) is not the
  visual order of the side panel, the all-day band and the grid, and a positive `tabindex` is not an
  option;
- the evidence fixes the minimum height of an event at 24 px and gives no height for an hour, no width
  for the time of a list row, no size for the cell of the mini month and no measure for the color of a
  calendar;
- the month cell "shows the rows that fit and `+N more`", and what fits is only known after layout;
- the mini month and the compact month are "the date-picker grid, by instance", and the date-picker
  grid does not exist yet and is not part of this task;
- the sidebar button needs the `sidebar` icon, which is not in `nph-icon` (the case of P116, item 9);
- the evidence leaves the break between desktop and mobile, the interval of the now line, the scroll on
  a short desktop and the way the texts are passed and translated to the code;
- the evidence says nothing about input the contract does not accept.

**Decision.** `nph-scheduler` is a Web Component with **open Shadow DOM** (P01), in one tag, with its CSS
in its own file imported `?inline`. It has no color property and no `::part`; the only slots are `detail`
and `detail-footer`. Anatomy only through semantic tokens: the `scheduler/*` and `event/<color>-*` ones
(the event is bound to its `scheduler/*` token, never to the semantic it points to) and the global focus
ones. What it rejects renders nothing and emits `console.error` only in development, once per cause: the
rule of P21. The names follow P64.

1. **One tag; the event is an inner part.** The toolbar, the side panel, the day header, the all-day
   band, the time column, the day grid, the now line, the event, the month cell and line, the list row
   and the compact month are drawn in the shadow root of the scheduler. The package takes one definition
   per folder (P91), and `aria-expanded`, `aria-haspopup` and the `for` of the `nph-popover` need the
   event and the popover in the same root. The buttons, the view select, the checkboxes, the avatars, the
   skeleton rows and the popover are the approved pieces, by instance, with no override of background or
   outline.

2. **The data is by property.** `events` is a list of `{ id, title, start, end?, allDay?, calendar?,
   cancelled?, recurring?, people? }`; `calendars` is a list of `{ id, name, color, visible? }` with the
   `color` of the Figma `cor` (`primary` or one of the seven verticals); `labels` is the object of every
   text the piece writes, already localized, with the 25 keys the type lists. An event takes the color
   and the name of its calendar; an event with no calendar is `primary` with no calendar name. An instant
   is a wall-clock string, `YYYY-MM-DDTHH:mm`; an all-day event is `YYYY-MM-DD`, its `end` the last day,
   included; a string with a zone (`Z`, `+03:00`) is refused, because the piece has no zone. The days are
   whole numbers of days and the minutes of a day, never a `Date` in the local zone, so the arithmetic is the
   same in any zone and in a day with a change of the clock. An event with no `end` ends when it starts.
   An event that ends exactly at midnight, on the next day or later, ends at 24:00 of the day before, which
   stays its last day (an event from the 11th at 22:00 to the 13th at 00:00 covers the 11th and the 12th);
   one that covers more than one
   calendar day, with or without time, is a **multi-day** event and goes to the all-day band, in one bar.
   An event that cannot be read (no id, repeated id, no title, an instant that does not read, an end
   before the start, a calendar that does not exist) is left out with its own error; a calendar with no
   id, a repeated one or no name is left out with its own error, and so are the events that point to it,
   because the name is the text of its checkbox; a color that does not exist keeps the calendar, reports it,
   and `primary` is used for the color.

3. **Attributes.** `view`: `work-week` (default), `week`, `day`, `month` or `list`; reflects, because the
   CSS selects the layout by it. `date`: `YYYY-MM-DD`, the day the period is built around; absent, today.
   `week-start`: `sunday` (default) or `monday`; it is a property of the page, not of the language. The
   work week is the Monday to Friday of the week the week start gives (a week that starts on Sunday has its
   Monday the day after, so a Sunday shows the work week that starts the next day). `hide-side-panel` is the inverse of the Figma
   `lateral` (the precedent of `hide-collapse-button` in P116); reflects. `loading` reflects. `now`: an
   instant that stands for the clock, so the now line and "today" are the same in a story and a test;
   absent, the clock of the machine, read again every minute (the update interval, 60 s). `open-event`:
   the `id` of the event whose detail is open; it reflects and the attribute leaves when nothing is open.
   The empty state is not a property: it is a period with no visible event, in every view. The piece
   writes `view`, `date` and `hide-side-panel` when the person changes them; setting them from code
   fires nothing.

4. **Events.** All bubble and are composed, and fire only when the person acts, as in P115 and P118:
   `nph-view-change` (`{ view }`), `nph-date-change` (`{ date, source }`, the source being `today`,
   `previous`, `next`, `mini-month`, `month` or `more`), `nph-event-click` (`{ id, source }`, cancelable;
   the source is `pointer` or `keyboard`), `nph-event-close` (`{ id, source }`), `nph-day-click`
   (`{ date }`), `nph-new-event` (`{ date }`), `nph-filter-click`, `nph-filter-select` (`{ value, checked }`),
   `nph-calendar-toggle` (`{ id, visible }`) and `nph-side-panel-change` (`{ open }`). The checkbox of a
   calendar replaces `calendars` with a new list and never changes the objects of the consumer, as
   `nph-dropdown-menu` does with `items` (P92). "Filter" opens an `nph-dropdown-menu` when `filter-items`
   has items, and only fires `nph-filter-click` when it has none; the menu is drawn in the shadow root,
   so its `for` finds the button.

5. **The detail belongs to the product; the popover is the mechanism.** The scheduler does not draw the
   detail and does not create or edit an event. A click, Enter or Space on an event fires
   `nph-event-click`; if the screen does not cancel it, the event becomes the `open-event`. When the
   screen puts content in the `detail` slot (and `detail-footer`), the scheduler opens one `nph-popover`
   beside the event, with the title of the event as `heading`, and writes `aria-haspopup="dialog"` and
   `aria-expanded` on the events, after every render, because the popover removes both from its trigger when
   it leaves. Without content in the slots nothing opens and the events carry no popup state. The popover
   lives while the detail is open, so there is no exit animation: its `nph-close` ends the detail and fires
   `nph-event-close` with its source (`escape`, `outside` or `focus-out`); a click on the open event closes it
   (`toggle`). Esc returns the focus to the event; a press outside leaves it where the person clicked. An
   event that leaves the data (removed, or its calendar hidden), or that is not drawn after the person moves to
   another period or view, closes the detail with nothing fired, so it does not open again on its own. The event
   is the trigger of the popover and is not an `nph-button`, which the sheet of `nph-popover` lists as an
   anti-pattern: the accepted documentation says so (it follows DSA-67 D-2 in part), and the open event
   draws its own hover look with `aria-expanded` for that reason.

6. **Tab order from the document, never `tabindex`.** The DOM order is the toolbar, the side panel, the
   body; the container is a grid with areas, so the visual order is still the side panel at the start.
   Inside the body: the day headers, then the all-day band, then the events of the grid by day and start
   (at the same start, the longer first, which is the leftmost); in the month, a layer of day buttons
   first and the layer of the event lines and "+N more" after it, over the same cells. Each day and each
   event is a stop. No arrow keys on the grid. The all-day band comes before the grid in the document, so
   an all-day event of a later day is reached before a timed event of an earlier day: a known limit of the
   order, not a contradiction of it. The mini month and the compact month are one stop with the arrows,
   Page Up, Page Down (Shift for the year), Home and End of the date grid, mirrored in a right-to-left page.
   The list view has the day as a heading, not a stop. Enter or Space on "+N more" goes to the day view of
   that date and the focus lands on its day header. A click on a day fires `nph-day-click` and does
   nothing else: the evidence gives the day no action.

7. **The hour is twice the minimum height of an event.** It had no token, and the CSS made it
   `calc(scheduler/event-min-height * 2)`; since 16/11/2026 (DSA-85) it is `scheduler/hour-height`, 48, which is still
   twice the minimum, so a half hour fits the 24 px minimum;
   `MIN_VISUAL_MINUTES` (30) in the logic file is that duration, and a test holds the two together. An
   event is placed by minute, from the top of its day, and takes the longer of its duration and the
   minimum; events that touch share the column side by side (the first column is the longer of two that
   start together); the time shows under the title from 60 minutes. A day has 24 hours; the toolbar and
   the day header stay in place and only the grid scrolls, which needs the screen to give the scheduler a
   height. The grid starts at the first event of the period (one hour before it), at the now line when there
   is none, and at 07:00 otherwise; it starts again only when the period changes, or when the events arrive
   late and the person has not scrolled.

8. **The month measures its cells.** The cell shows the lines that fit and "+N more" (an `nph-button`
   compact, in a group named by the count and the date). What fits is measured after the render
   (`ResizeObserver`) from a probe line and the room of the first cell, and draws again when the room
   changes; before the first measure, every line is drawn. The rows have at least `scheduler/month-row-min-height` (96, four minimum heights; before 16/11/2026, DSA-85, the CSS derived it).
   A line is one text line, `text/label-sm`, at `scheduler/event-min-height`: the evidence draws it one text
   line high and also sets 24 px as the minimum of an event (WCAG 2.5.8), and the accessibility gate of P72
   fails a 16 px target, so the minimum wins. A multi-day event has one line on each day it covers.

9. **The list.** The week of `date`, only the days that have events, each under a heading; a multi-day event
   appears under each day it covers. The time column is `scheduler/list-time-width` (144, three times `scheduler/time-column-width`; before 16/11/2026, DSA-85, the CSS derived it), and the one of a phone row is `scheduler/list-time-width-compact` (72).

10. **The phone is a width, not a user-agent.** Below 768 px of the width of the element (the `md`
    breakpoint of P116, read by a `ResizeObserver` on the host, not by a media query on the window) the
    scheduler is the compact month with the list of the chosen day, whatever the `view`, and the
    toolbar of the phone (the month label, previous, next and an icon-only primary "New event"); the view
    select is below it and offers the same views. Choosing another view keeps the compact month and the
    value is kept for the desktop width (the Figma draws only the month on mobile). The day list is one
    row per event, with the start time before the event.

11. **The mini month and the compact month are the scheduler's own date grid (provisional).** The
    date-picker grid does not exist and building it is not part of this task, so the scheduler draws a month
    grid of its own: a `role="grid"` with one stop, the selected day filled, today marked, and the days of the
    other months dimmed and selectable; the compact one adds the event dot. It has no popup, no range, no
    minimum or maximum and no form association: it is not an `nph-date-picker`. The month label and two
    buttons move the month shown without moving the date. When the date-picker grid exists, this grid is the
    one that goes. The cell of the mini month is `scheduler/mini-month-cell-size` (36, `control/height-default`); it was `control/height-compact` (28) until 16/11/2026 (DSA-85).

12. **The `sidebar` icon keeps its place (the case of P116, item 9).** The icon is not in `nph-icon` and the
    task does not add it. The sidebar button is a native button with the look of the `nph-button` secondary
    ghost and an `nph-skeleton` of `icon/size-md` in the place of the icon, with `aria-label`,
    `aria-expanded`, `aria-controls` and an `nph-tooltip` with the name. When the icon enters `nph-icon`
    the button becomes an `nph-button` with `icon-start="sidebar"`: no API changes. The recurring event uses
    `rotate-right` until `repeat` enters `nph-icon`; the empty state uses `calendar`. No icon was added.

13. **Empty and loading change only the events area.** Empty: the `calendar` icon, the title and the hint
    (`emptyTitle`, `emptyHint`), centered on the grid, until `nph-empty` has a set in Figma; the week keeps its
    seven days. Loading: `nph-skeleton` lines in the columns, the cells and the list, `aria-busy` on the body
    and a status with `loading`; the toolbar stays active.

14. **The language is the nearest `lang`.** Crossing shadow roots, as `nph-pagination` reads it, in English
    without one; the dates, the weekday names, the hours and the period are `Intl` with `timeZone: 'UTC'`
    over the civil day, so a zone never moves a date. A change of `lang` or `dir` on the root element of
    the page draws the piece again; one on an inner element is read at the next render. The accessible name starts with the text the person sees, in the order they see it (WCAG
    2.5.3, which the gate of P72 checks), and goes on as a comma list: for an event, the cancelled text, the
    title and the time when it is written, then the date, the time when it is not written, the calendar and,
    when it applies, `cancelledName` and `repeats`; a list row writes the time first. The people of a day are
    a sentence in the language of the page. The day starts with what it writes (`Mon 9`), goes on with the
    full date and, today, `todayName`. A period change the person makes is announced politely with the
    period label.

15. **The now line.** A line of `scheduler/now-indicator-width` in the column of today, with the dot of
    `scheduler/now-indicator-size` on its start edge and the current time over the time column; it is
    decoration (`aria-hidden`), and today is in the name of the day.

16. **Invalid input.** A `view`, a `week-start`, a `date` or a `now` that does not exist draws nothing and
    says why, once per cause while it lasts. A list that is not a list, a null `labels` and a null event are
    no data. A missing label renders and says which ones are missing, once; a control that would have no accessible name
    without it (an icon-only button, the sidebar button, the view select) is not drawn.

**Source.** Documentation `6151:11160` and sets `6142:1744` and `6141:9258` of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 12/11/2026 with the Figma UX QA and the textual audit approved,
and the twelve points of its approval page. The names of the properties, events and slots, the shape of the
data, the instant format, the multi-day rule, the popover mechanism, the order of the document, the hour
height, the measure of the month cell, the break measured on the element, the provisional date grid and the
way the texts reach the code are a technical proposal of this implementation.

**Out of scope.** A token, new or changed. A change in `nph-button`, `nph-icon-button`, `nph-select`,
`nph-checkbox`, `nph-avatar-stack`, `nph-popover`, `nph-skeleton`, `nph-icon`, `nph-dropdown-menu` or
`nph-empty`. The `nph-date-picker` and its grid. The detail of the event, and the creation and editing of
events, which belong to the product. Past and tentative events, a time scale, a recurrence rule, a time zone
and the drag of an event. The focus of the primary `nph-button` in dark mode, corrected in the `nph-button`.

**Pending decisions for Indiane.**

- **D-1 — the date grid.** The mini month and the compact month are the scheduler's own grid until the
  date-picker grid exists. She decides when it is replaced and whether the compact month keeps the arrows.
- **D-2 — the `sidebar` icon.** The sidebar button keeps the place of the icon with a skeleton (P116, D-1).
  She frees the foundation task that adds `sidebar` to `nph-icon`, and `repeat` for the recurring event.
- **D-3 — derived measures.** No token states the hour (twice the minimum event height), the cell of the
  mini month (`control/height-compact`), the time of a list row (three times the time column), the time of a
  phone row (one and a half times it), the minimum of a month row (four minimum event heights) and the swatch
  of a calendar (`icon/size-sm`). She confirms them or gives tokens.
- **D-4 — the color of a calendar.** "My calendars" shows the color of each calendar as a swatch beside the
  checkbox; the evidence names the checkbox only. She confirms the swatch.
- **D-5 — the click on a day.** A day hands its date to the screen (`nph-day-click`) and does nothing else; the
  evidence gives it no action. She confirms it, or says that the month day opens the day view.
- **D-6 — the detail.** The scheduler hosts the `nph-popover` of the detail and the screen gives its content
  through a slot. She confirms that the mechanism belongs to the scheduler and the content to the product.
- **D-7 — the order of the all-day band.** The band comes before the grid in the document, so Tab reaches an
  all-day event of a later day before a timed event of an earlier one. She confirms it.

**Answered on 16/11/2026 in the chat** (the task records the answers; each one is the date of Indiane's answer, and where she delegated the point, the answer is Claude's on market research with sources, by her delegation):

- **D-1 — the date grid.** Confirmed as provisional: the scheduler keeps its own date grid until the date-picker grid has
  a task, and then it is replaced; the compact month keeps the arrow keys (APG date picker grid). Nothing changes.
- **D-5 — the click on a day.** Confirmed: a day only hands its date to the screen (`nph-day-click`). Nothing changes.
- **D-6 — the detail.** Confirmed: the mechanism of the detail popover belongs to the scheduler and its content to the
  product, through the `detail` and `detail-footer` slots. Nothing changes.
- **D-7 — the order of the all-day band.** Confirmed: the band comes before the grid in the Tab order, following the visual
  reading from top to bottom (WCAG 2.4.3). Nothing changes.

**Answered on 16/11/2026 on the Figma previews** (frame `6753:17854`, page `988:6952`, light and dark; the task
records the other answers):

- **D-2 — the `sidebar` icon.** Same answer as DSA-72 D-1 (P116): `sidebar` and `repeat`, Font Awesome Light, enter
  `nph-icon`, and the recurring event uses `repeat`, not `rotate-right`, which says "turn". In the code since
  17/11/2026 (DSA-85), with the edit of the core icon list of `design.md` authorized by Elvys: the collapse button
  draws `sidebar` and the recurring event draws `repeat`.
- **D-3 — derived measures.** Not confirmed as derived: component tokens, by rule T9. `scheduler/hour-height`
  (`core/space/900`, 48), `scheduler/mini-month-cell-size` (`control/height-default`, 36 as in Figma, where the code used
  `control/height-compact`, 28), `scheduler/list-time-width` (`core/space/1500`, 144),
  `scheduler/list-time-width-compact` (`core/layout-width/list-time-compact`, 72, new in core) and
  `scheduler/month-row-min-height` (`core/space/1200`, 96). The tokens are on `v/5.0.0` with DSA-84 and the CSS reads
  them since 16/11/2026 (DSA-85): the hour, the month row, the time of a list row and of a phone row, and the cell of the
  mini month, which goes from 28 to 36. The swatch of a calendar stays `icon/size-sm`.
- **D-4 — the color of a calendar.** Confirmed: the swatch beside the checkbox in "My calendars"; the color follows the
  name of the calendar and is not the only sign (WCAG 1.4.1). Nothing changes in the code.

**Status.** Anatomy and behavior accepted by Indiane on 12/11/2026. D-2, D-3 and D-4 were answered on the previews
(16/11/2026) and D-1, D-5, D-6 and D-7 in the chat, as above; the date grid stays provisional until the date-picker grid
has a task (D-1). API and
semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P121 — `nph-collapsible`: API and semantics; the disclosure trigger of `nph-button` (amends P68)

**Technical conflict.** The accepted documentation (frame `6014:1688`, set `6006:2250`, root
`6005:482`) gives the Figma properties `tipo`, `aparencia`, `indicador`, `size`, `aberto` and `state`,
the layer properties of the trigger (description, start icon, title text), the behavior of the
WAI-ARIA APG disclosure pattern, the accessibility and the limits, and leaves "event, aria, slot,
property and console warning" to the code, with four points open in the task. Six points need a
decision of their own:

- the trigger of the line type is a `button`, and that of the button and preview types is an
  `nph-button`, whose native button is inside its own shadow root: the evidence asks the
  `nph-button` to carry `aria-expanded` and `aria-controls`, while `nph-button` hands `aria-expanded`
  to its native button only with `aria-haspopup`, which draws the open look that DSA-67 D-2 forbids
  here, and an id reference does not cross a shadow root;
- the evidence says the open state is changed by the person and says nothing about how the page sets
  it or how the piece reports it, and a close from code can leave the focus inside content that is
  being hidden;
- the evidence recommends `hidden="until-found"`, which the browser removes by itself when the page
  search opens the content, and asks the content to grow in `motion/expand-*`, which does not mix
  with a box that is hidden from the first frame of the close;
- the evidence asks the content of the preview type to be "cut at three lines when closed and whole
  when open", and a cut of lines is not a size that can grow;
- the evidence ties the title to the accessible name and the description to the accessible
  description, and leaves open whether the description enters as `aria-describedby` or as text inside
  the button;
- the evidence says size and indicator apply to the line type only and says nothing about what a
  value of the other types does, and the texts "Show more" and "Show less" are text in the language
  of the consuming application.

**Decision.** `nph-collapsible` is a Web Component with **open Shadow DOM** (P01), in **one tag**,
with its CSS in its own file imported `?inline`. It has no `::part`, no color property and no form
association. Anatomy only through semantic tokens, the `collapsible/*` ones, the text roles and the
motion pair. What it rejects renders nothing and emits `console.error` only in development, once per
cause: the rule of P21. The names follow P64.

1. **One tag; the content is the default slot.** The three types are one piece with a `type`
   property, the trigger of each is drawn by the piece, and the content is a free slot in the light
   DOM, so any piece goes inside it and keeps its own focus rules. The piece writes no word of its
   own: the title, the description and the two texts of the button are properties of the consumer,
   already localized.

2. **The properties.** `type` is `line` (default), `button` or `preview`; `appearance` is `flush`
   (default) or `card`; `indicator` is `end` (default) or `start`; `size` is `compact`, `default`
   (default) or `large`; all four reflect, because the internal CSS selects by them. `open` and
   `disabled` are booleans and reflect. `label` is the title, which is the accessible name; in the
   `button` type it is the text of the `nph-button`, and in `preview` the text while closed.
   `open-label` (`openLabel`) is the text of the button while open, for `button` and `preview`:
   without it the text does not change, and the preview that swaps "Show more" for "Show less" gives
   both. `description` and `icon` (a core name of `nph-icon`, empty for none) are for the line type.
   The Figma `gear` is the default of the swappable instance when it is on, not a default of the code.

3. **A property that does not apply to the type is ignored and warned.** The accepted contract says
   `indicator` and `size` "are valid for the line type", so in `button` and `preview` a value other
   than the default is ignored, as are `description` and `icon`, and `open-label` in `line`, where
   the title never changes (APG). Each is one `console.warn` in development, once per cause. A value
   outside a list, or an `icon` that is not a core name, draws nothing and emits `console.error`. A
   piece with no `label` is a mount, as the `nph-button` with no text (P68): nothing drawn and nothing
   said.

4. **`open` is state, as in `<details open>`.** The person changes it, the piece writes it and reflects
   it, and the event says so; the page may set it, and setting it fires nothing (the rule of P116 and
   P118). `nph-toggle` is `bubbles` and `composed`, with `detail: { open }`, and fires once for each
   change the person makes: a click, Enter, Space or the page search. It is not cancelable. A piece
   that is open from the first render does not animate. Closing from the page with the focus inside
   the content moves the focus to the trigger, so it does not fall to the page.

5. **The line trigger is a native `button`.** `aria-expanded` follows `open`, and `aria-controls`
   points to the content by id, which resolves in the same shadow root. The title is the name by
   `aria-labelledby`, and the description, when there is one, is the accessible description by
   `aria-describedby`, so the name stays the title although both texts are drawn inside the button.
   The indicator and the start icon are `aria-hidden`. The content has no role: many pieces on a page
   would otherwise be many landmarks.

6. **`nph-button` hands the state of a disclosure to its native button (amends P68, after P111 and
   P116).** The `button` and `preview` types draw an `nph-button` (secondary, ghost, default size,
   `chevron-down` closed and `chevron-up` open, light, as the accepted contract says), and the evidence
   asks it to carry `aria-expanded` and `aria-controls`. `nph-button` handed `aria-expanded` to its native
   button only with `aria-haspopup` `dialog` or `menu` (P111), which also draws the open look that DSA-67
   D-2 forbids here, and an id reference does not cross a shadow root. The amendment is strictly additive:
   a host that carries `aria-expanded` `true` or `false` **and no `aria-haspopup` at all** hands it to its
   native button and draws nothing new (no `hover-active`, no solid icon, no marker, no color); any
   `aria-haspopup` keeps its rules, and any other value (`listbox`) still hands nothing over; a host with
   no `aria-expanded` is as it was. `nph-button` gains one property, `controls` (an element, property
   only, the name the sidebar pieces use in P116), which it gives to its native button as
   `ariaControlsElements`, written after each render because the native button is made again when the
   button goes invalid and comes back. The collapsible sets `aria-expanded` on the `nph-button` and
   `controls` to its content. Tests of both pieces prove that the default look and the P111 look do not
   change. The sheet of `nph-button` records the rule.

7. **Closed content leaves the Tab order and is found by the page search.** The content box is
   `hidden="until-found"` while closed, which also takes it out of the accessibility tree and out of
   the Tab order, and `beforematch` opens the piece and fires `nph-toggle`. The attribute is written
   by the piece after each update and is not a template binding: the browser removes it by itself when
   the search opens the content, and a binding that does not know it would never write it back. A
   disabled closed content is plain `hidden`, because the page search must not open what the person
   cannot. The padding of the content lives on a box inside the hidden one, so it does not show while
   the content is closed. Fragment navigation to an element inside the closed content opens the piece,
   through the slot, and a test proves it.

8. **The movement.** The content grows by the rows of a grid, `0fr` to `1fr`, in
   `collapsible/expand-duration` with `collapsible/expand-easing`, and the chevron turns in the same
   pair: 180 degrees at the end, 90 degrees at the start, to point down. The content stays visible and
   `inert` while it closes, and `hidden` is written when the transition ends; the end is the
   `transitionend` of the grid, with a timer of the resolved duration as a net, because a box that is
   not rendered never ends a transition. The clip is `overflow: hidden` only while the content moves
   and when it is closed, so the focus halo of a field inside the open content is not cut. With
   reduced motion the CSS sets no transition and the piece goes to the end state at once. The accepted
   documentation asks for the growth, while `design.md` (`movimento_regras`) says to animate only opacity
   and transform, and not width, height or layout position. The two sources diverge: the piece follows the
   accepted documentation and animates the rows of one grid, and the divergence waited for Indiane (D-3: confirmed on
   16/11/2026 as an exception; the text of the exception in `design.md` waits for her release).
   When the page search opens the content, it opens at once, as the native `details` element does, because
   the browser scrolls to the text it found while the content is still cut.

9. **The preview does not grow.** The text is cut by `-webkit-line-clamp` at three lines, the count
   written in the CSS because a line count is not a token, as the `nph-stepper` does with its two. Open,
   the cut is lifted and the button swaps its text and its chevron; nothing moves (D-1). The button is
   drawn even when the text has fewer than three lines, since the contract did not say otherwise
   (D-2; answered on 16/11/2026: it is not drawn when the text fits in the three lines, see the answer above). The preview type is for text: a link or a button inside the cut part stays in the Tab order,
   which the sheet records.

10. **The focus.** No `delegatesFocus`: a click on the content would be sent to the trigger. `focus()`
    on the host goes to the trigger. Changing the type with the focus on the trigger gives the focus
    to the new trigger, once the `nph-button` has drawn its native button. The border and the halo are
    on the trigger, as pseudo-elements, in the tokens of the component and outside its box, so the
    card shows none of its own, and with forced colors the trigger takes an outline in `Highlight`.

11. **The disabled state fades the whole piece.** `collapsible/disabled-opacity` is on the host, the
    card outline included, and an `nph-button` inside goes back to opacity 1, so the effect is not
    doubled (the rule of the file upload). Open and disabled keeps the content in view, faded.

12. **Right to left.** The indent, the padding and the alignment are logical properties. The chevron at
    the start, closed, is mirrored to point at the start, and open it turns 90 degrees, pointing down, as
    in `nph-tree`.

**What is not decided here.** Nothing changes in the accordion and the vertical stepper is not built:
the accordion item becomes an instance of the collapsible later, after both are accepted, and the
stepper waits for its own task (DSA-73).

**Pending, for Indiane (the task records them; none blocks the pull request).**

- **D-1 — the preview does not grow.** The cut is lifted with no movement. She confirms the reading, or
  draws the movement.
- **D-2 — a preview of fewer than three lines.** The button is drawn anyway. She confirms it, or says
  that the button goes away when nothing is cut.
- **D-3 — the growth and the motion rule.** The accepted documentation asks for the content to grow in
  `motion/expand-*`, and `design.md` says to animate only opacity and transform, and not height. The piece
  follows the documentation. She confirms the reading, or the rule gets an exception for the expansion of a
  disclosure.

**Answered on 16/11/2026 in the chat** (the task records the answers; each one is the date of Indiane's answer, and where she delegated the point, the answer is Claude's on market research with sources, by her delegation):

- **D-1 — the preview does not grow.** Confirmed: the preview type lifts the cut at three lines with no movement. Nothing
  changes.
- **D-3 — the growth and the motion rule.** Confirmed as an exception to the motion rule of `design.md`: the expansion of
  a disclosure grows its grid rows in `motion/expand-*`; with reduced motion nothing moves (Radix Collapsible animates the
  content height). Nothing changes in the code. Writing the exception into the motion rule of `design.md` is Claude's and
  waits for Indiane's release: until then `design.md` still says to animate only opacity and transform.

**Answered on 16/11/2026 on the Figma previews** (frame `6753:17854`, page `988:6952`, light and dark; the task
records the other answers):

- **D-2 — a preview of fewer than three lines.** Not confirmed as drawn: the "Show more" button hides when the text fits in
  the three lines and nothing is cut (GitLab UI, truncate text). Since 16/11/2026 (DSA-85) the preview measures its text
  against three line heights, closed or open, and again when the width, the text or the fonts change, and draws no button
  when it fits; a text that grows later brings it back.

**Status.** Anatomy and behavior accepted by Indiane on 12/11/2026. D-2 was answered on the previews (16/11/2026) and D-1
and D-3 in the chat, as above. The exception of D-3 is not yet in the motion rule of `design.md`. API and
semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P122 — `nph-combobox`: the free text variant (extends P95)

**Technical conflict.** The accepted documentation of the variant (frame `6047:3760`, root `6040:2120`,
set `6040:3286`) gives the field with no divider and no arrow, the token `combobox/free-text-padding-end`,
the keyboard, the value rule ("the typed text is the value"), the no-suggestion rule and the accessibility,
and leaves "event, aria, slot, property and console warning" to the code, with three points open in the
task. Six points need a decision of their own:

- the variant is the **same piece**: the field and the list of P95 are an instance inside the free text
  frame, and the task says the combobox with the arrow does not change, but P95 makes the first match
  active while typing (D-5), draws the create row (D-1) and the `nph-empty`, makes the typed text a
  search that is dropped on leaving the field, and stops the native `input` in the shadow root, so each
  of those has to be a rule of the variant and not of the piece;
- the typed text is the value, and an option has a `value` and a `text`: the evidence does not say which
  one a pick reports;
- the evidence says "the screen reader hears no suggestions" and "the list closes", but a list that is
  closed has no accessibility tree, and the piece writes no word of its own;
- the evidence asks for `aria-busy` on the loading list, which the code of the arrow variant does not have;
- the evidence leaves the minimum of characters, the number of suggestions in view and the IME to the code;
- the evidence does not say whether a click on the field opens the list, and whether the arrows, with
  text in the field, show every suggestion or only the ones that match.

**Decision.** The variant is a **boolean attribute of `nph-combobox`**, `free-text`, in the one tag, with
the open Shadow DOM of P01 and the list of P95 built once (DSA-31 D2); nothing of the arrow variant
changes, and its tests are untouched. The names follow P64.

1. **How the variant is chosen.** `free-text` (`freeText`), boolean, reflected, because the internal CSS
   selects by it, as `size` does. A second attribute, `no-suggestions-label` (`noSuggestionsLabel`), is the
   sentence the screen reader hears when the typed text has no suggestion, already localized by the
   consuming application. `free-text` without it emits one `console.error` in development and the
   region stays silent, the rule of `loading` without `loading-label`. A property named `variant` was
   not taken: it would invite more values than the one the accepted documentation draws, and `creatable`
   is the precedent of a boolean that changes the mode of the field.

2. **The value is the text.** `value` is the text of the field: the attribute is the initial text and the
   value of `form.reset()`, the property is the current text, and a dirty flag stops the attribute from
   applying, as in P80. `query` is the same text: reading it gives the text at rest as well, and writing it
   is writing `value`. Setting either from code fires nothing. A pick writes the **text** of the
   suggestion; the `value` of an option is not used, although the list module still requires it, since the
   list is the same. An option whose text is exactly the text of the field shows as chosen, with the check
   (the case DSA-29 D-3 covers when it is also disabled). The form value is the text, empty included, as
   `nph-input`, and `required` with an empty text is `valueMissing` with the message of a text field.

3. **The events follow the field contract (P83 item 1).** The native `input` of the inner field crosses
   the shadow root, because typing changes the value, and the value is already up to date when it reaches
   the host. `change` is the native one: it fires when the text **settles** (a pick, the clear button,
   Escape that clears, Enter, leaving the field), only if the text differs from the one of the last
   `change` or of the last write from code. Enter with the list closed fires the pending `change` before
   the form is submitted. `nph-search` says the text whenever it moved off the one it last said, also
   after a pick or the clear button, so a consumer that suggests from a server stays in step.

4. **The keyboard is the APG without automatic selection.** Typing opens the list with the matches and
   **no suggestion active** (DSA-46 D-5 does not apply here); the arrows, Page Up and Page Down move without
   wrapping; ArrowDown activates the first and, with the list closed, opens; ArrowUp with the list closed
   opens on the last; Alt+ArrowDown opens without activating; Enter and Alt+ArrowUp pick the active
   suggestion and, with none active, keep the text and close; with the list closed, Enter passes on to the
   form; Escape closes and stops there, and with the list closed it clears the text (DSA-46 D-4); Tab,
   leaving the field and an outside click close the list and keep the text, never replaced by a
   suggestion. A click on the field takes the focus and does not open the list (DSA-79 D-1), as in GOV.UK
   accessible-autocomplete, where showing every value on click is an option that is off by default; the APG
   autocomplete example opens the list on click and is not the support for this (corrected on 17/11/2026, DSA-82). With text in the field, the arrows show only the suggestions that contain it
   (DSA-79 D-2), since the field filters by the text it holds.

5. **No suggestion.** The list closes, the `nph-empty` is never drawn and there is no create row;
   `creatable`, `empty-heading` and `empty-description` are ignored with one `console.warn` in
   development each. The sentence goes in a `role="status"` region **outside the list**, clipped like the
   description, because the list in the top layer is not in the accessibility tree while it is closed.
   The region speaks only after the person typed and goes quiet when the text has a suggestion again, when
   the list is dismissed, when the field is left and when the text is empty or set by code. Answers that
   arrive for a person who is still typing, as a server answers, reopen a list that had nothing to show.

6. **Loading.** The list shows the `nph-spinner` as in P95 and carries `aria-busy="true"` while `loading`
   is on, in this variant only. The accepted documentation says the arrow variant has it too, and its code
   does not: it is a gap of the arrow variant, recorded here and left as it is, because the task forbids
   changing that variant.

7. **The open points of the task.** No minimum of characters: the first character already suggests, and no
   property was added for it. No count of suggestions: the list shows what the consumer gives, inside
   `layout/max-list-height`, and then scrolls. The "contains" filter is the one of P95, with no
   difference of case or accent. An IME composition updates the value but does not filter, open or fire
   `nph-search` until `compositionend`, where the final text is processed.

8. **What the variant is not.** The start is the magnifying glass or the icon of `icon`; `start="avatar"`
   with `free-text` does not exist (the accepted limits: no start avatar) and draws nothing, with one
   `console.error`. No read only and no image. The divider and the arrow area are not drawn; the end of the
   field takes `combobox/free-text-padding-end`, an alias of `space/control-padding`, with and without the
   clear button, so the clear target ends where the start icon begins. The clear button clears the text,
   closes the list and returns the focus to the field. Turning `free-text` on or off on a live element
   closes the list, drops what was active and reads the form value again.

**Pending, for Indiane (the task records them; none blocks the pull request).**

- **DSA-79 D-1 — a click on the field does not open the list.** The documentation says typing opens the
  list and says nothing of a click. Recommended: keep it, as GOV.UK accessible-autocomplete does (the text first said
  "the APG and GOV.UK"; the APG autocomplete example opens the list on click, so it was removed from the support on
  17/11/2026, DSA-82); she confirms, or says that a click opens the list as in the arrow variant.
- **DSA-79 D-2 — the arrows, with text in the field, show only the suggestions that contain it.**
  Recommended: keep the filter, since the field holds text and a list of everything would disagree with
  what it shows when typing; she confirms, or says the arrows show every suggestion.

**Known limits.**

- **The arrow variant has no `aria-busy`** on its loading list, although the accepted documentation of this
  variant says it has (point 6).
- **A selected suggestion** is the one whose text equals the field text exactly, with no difference of
  case; "brazil" does not mark "Brazil".
- **A server that does not set `loading`.** With `filter="none"`, the consumer is expected to set `loading`
  inside `nph-search`. If it answers later without doing so, the list has nothing to show while it waits,
  so it closes and the status region says there is no suggestion until the answer arrives, and then the
  list reopens. The sheet says it in an AI hint.
- **The clear button is not on by default.** The accepted documentation has `limpar` on by default; in code
  `clearable` is off and needs `clear-label`, as in the arrow variant (P95), because the accessible name
  is text the consumer owns.
- **Forced colors and right-to-left** are not treated yet, as in P95.

**Source.** Documentation frame `6047:3760` (page `4128:28570`), root `6040:2120` and set `6040:3286` of
the Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 12/11/2026, with the Figma UX QA and the
textual audit approved; the evidence of the `figma-docs-accepted` gate of DSA-79. The attribute, the value
model, the events, the no-suggestion region, the IME rule and the invalid input rules are a technical
proposal of this implementation.

**Out of scope.** A new token (`combobox/free-text-padding-end` already came with the task). A change to
the arrow variant, to the list module or to `nph-multi-combobox`. A separate `nph-autocomplete`: free text
is this variant. The Usage section of the page and the accessibility gate beyond what P72 already runs.

**Answered on 16/11/2026 in the chat** (the task records the answers; each one is the date of Indiane's answer, and where she delegated the point, the answer is Claude's on market research with sources, by her delegation):

- **DSA-79 D-1 — a click on the field does not open the list.** Confirmed. The support is GOV.UK accessible-autocomplete,
  where showing every value on click is an option that is off by default; the APG autocomplete example does open the list
  on click, so it is not a source for this behavior. The source is corrected in item 4 and in the pending point above.
  Nothing changes in the code.
- **DSA-79 D-2 — the arrows, with text in the field, show only the suggestions that contain it.** Confirmed: with text in
  the field, Down, Up and Alt+Down open the list with only the suggestions that contain the text (APG combobox with list
  autocomplete). Nothing changes.

**Status.** Anatomy and behavior accepted by Indiane on 12/11/2026. DSA-79 D-1 and D-2 were answered in the chat
(16/11/2026), as above. API
and semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P123 — `nph-command`: API and semantics; three options and the close origins of `nph-dialog` (amends P87)

**Technical conflict.** The accepted documentation of the palette (frame `6076:4910`, root `6067:3610`, set
`6068:3936`) fixes the anatomy, the tokens, the states and the keys, asks the code for the options the
`nph-dialog` needs, and leaves "event, aria, slot, property and console warning" to the code. Eight points need
a decision of their own:

- the palette is a dialog, and `nph-dialog` today has a visible title, a padding, a close button and a veil that
  does not close it; the documentation asks for a title for the screen reader only, no padding, no close button, a
  veil click that closes and three new origins in `nph-close` (the open key, a command run, the veil). The close
  button is `hide-close` already. P87 says there is "no `show()` or `close()` method", and the `open-key` and
  `command-run` origins can only be known by the piece that mounts the dialog;
- the field must be a combobox whose `aria-activedescendant` points to a command, and that reference does not
  cross a shadow root, so the `nph-input` element cannot hold it;
- the item of `nph-dropdown-menu` is an inner part of that menu, not a tag, and the menu cannot change;
- the tokens `command/background`, `command/radius` and `command/max-width` have the values of the default
  `md` dialog, and the dialog has no color, radius or width property;
- the accepted text says the panel hugs its content up to the ceiling, and Figma draws every variant at the
  ceiling, so the width would jump while the list filters;
- the accepted text recommends the panel near the top of the window, and there is no token for that offset;
- the documentation leaves open who listens to Ctrl+K and Command+K, how a command run is reported, the
  matching rule, whether Down wraps, `aria-selected`, whether the footer keys are read, who writes the Mac
  glyph and how the texts come in;
- the keyboard shortcut and the loading of results from a server are both part of the contract, and neither
  is written in the documentation as an API.

**Decision.** `nph-command` is **one tag** with the open Shadow DOM of P01. It draws a `nph-dialog` in its own
shadow root and the palette inside it, so the field, the list and the items share one root. `nph-dialog` gains
three options, each off by default, and one method. The names follow P64.

1. **The three options of `nph-dialog`.** `hide-heading` (`hideHeading`): the title and the description are
   read by the screen reader only, clipped as the description of `nph-combobox`, and stay the name and the
   description of the window; with no close button the header takes no room. `no-padding` (`noPadding`): the
   window has no padding and the content area gives back the room it keeps for the focus of its controls; the
   window still rounds and clips. `close-on-backdrop` (`closeOnBackdrop`): a click on the veil asks to close, as
   Esc does. All three are boolean, reflect because the internal CSS selects by them, and are `false` by default,
   so the dialog of P87 does not change; the tests of P87 are untouched but for the list of properties. The
   click is the veil only when its target is the window and its point is outside the box of the window, and the
   press that began it was on the veil too, so a drag that starts inside and ends over the veil, to select text,
   does not close it. The close button is the existing `hide-close`. The placement near the top is not an
   option: it has no token.
2. **The origins of `nph-close` and `requestClose`.** `detail.source` is `escape`, `close-button`, `backdrop`,
   `open-key` or `command-run`, exported as `NPH_DIALOG_CLOSE_SOURCES`. The dialog itself reports the first
   three. For the other two, it gets one public method, `requestClose(source)`: it fires `nph-close` with the
   source, cancelable, and closes unless the event is canceled, as Esc and the close button do, and returns
   whether it closed. A closed dialog does nothing; a source outside the list does nothing and emits
   `console.error` in development. **This amends P87, item 1**: there is still no way to open or close from
   code but `open`, and `requestClose` is a request of the person's, not a `close()`. The private method of the
   same name became `fireClose`. Alternatives discarded: the palette firing its own `nph-close`, which is the
   dialog's event and would then have two authors; and `open-key` and `command-run` as options of the dialog,
   which cannot know them.
3. **The field is a native `<input role="combobox">` drawn in the look of the `nph-input` `large` in focus**
   (height, radius, border, halo, background and the magnifying glass), as `nph-combobox` draws its own, so
   `aria-activedescendant`, `aria-controls` and `aria-labelledby` stay in one root. It carries
   `aria-autocomplete="list"`, `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls` and the name `label`.
   The `nph-input` element is not used. The focus never leaves it.
4. **The items are drawn by the palette, in the look of the `nph-dropdown-menu` item.** The menu is not
   touched. The entries are those of `items` of the menu (P92): a command `{ value, text, description, icon,
   severity, shortcut, count, tag, disabled }` and a group label `{ type: 'label', text }`. A separator
   (groups are told apart by space), a selection, a switch, a submenu, a loading item and an avatar are out of
   v1 and make the entry invalid: it is left out, with one `console.error` per cause. The differences from the
   menu item are the ones the evidence names: the active command is an attribute and not `:hover`; the icon
   rests in `color/muted-foreground` and is solid when active, in `dropdown/item-hover-icon-foreground`; the
   active label and shortcut are in `color/accent-foreground`; there is no focus ring; the shortcut is text,
   `aria-hidden`, and the palette writes no glyph, so the consumer writes `⌘N` for a Mac and `Ctrl+N` elsewhere.
5. **The search is the one of `nph-combobox`**: a command matches when its text contains the typed text, with
   no difference of case or accent (`matches`, `matchRange` and `highlighted` of the list module of P95, not
   copied). Fuzzy matching is not in v1. A group with no command left goes away with its label. `filter="none"`
   leaves the filtering to the consumer, who answers `nph-search` and sets `loading`; the typed stretch is not
   highlighted then. `loading` shows the spinner and `loading-label`, makes the listbox `aria-busy` and draws no
   command, so none is active and Enter runs nothing; when it ends, the first command is active.
6. **The first command is active** when the palette opens, each time the list changes and while typing (DSA-46
   D-5). Up and Down stop at the ends, with no wrap (the documented default; the code's call, taken as
   documented), and skip a disabled command; Home and End go to the first and last that is not disabled; Enter
   runs the active one and does nothing with none; the pointer over a command makes it active and a touch does
   not (DSA-45 D-6); a group label is never active; Tab and Shift+Tab are held on the field, the only stop. Keys
   pressed during an IME composition do nothing. The active command scrolls into view, with its label when it is
   the first of its group, and the first command brings the top of the list.
7. **The state follows the dialog.** `open` reflects. The palette is bound to the dialog and watches its `open`
   attribute, where every way out shows: Esc, the veil, `requestClose`, the browser closing the window. Each time
   it opens, `query` is emptied. `nph-close` is the dialog's event and crosses the shadow root; the palette fires
   none of its own. `nph-run` (bubbles, composed, `detail: { value }`) is fired when a command runs, by Enter or by
   a click, and the palette then asks the dialog to close with `command-run`; a disabled command never fires it.
   `nph-search` (bubbles, composed, `detail: { query }`) is fired when the person types and never when code sets
   `query`. The name `nph-run` was chosen over `nph-item-select` because the palette runs a command and has no
   selected state.
8. **The shortcut.** The component does not listen to the document by default: the shortcut belongs to the
   application, which also owns the trigger the documentation names. `global-shortcut` (`globalShortcut`, boolean,
   off) turns on a `keydown` listener on the document for Ctrl+K and Command+K with no Alt or Shift, ignoring a held
   key and a composition, that opens or closes the palette and calls `preventDefault`, so the browser keeps its
   own use of the key out. With the palette open, the key closes it from the field with `open-key` whether
   `global-shortcut` is on or not. Either modifier counts on every platform, with no platform sniffing.
9. **The panel and the width.** The dialog is `md`. The inside of the dialog is a surface that paints the same
   panel with `command/background` and `command/radius` and has the width `command/max-width`, so the three
   tokens are consumed and their values match the default dialog. The width stays at the ceiling, down to the window
   less the distance the dialog keeps from each edge, so the panel does not jump while the list filters (D-2). The
   height stops where the window stops and the list is the part that shrinks and scrolls, between its ceiling
   `command/list-max-height` and nothing, so the field and the footer stay in a short window. The two lines are
   `nph-separator` with `color/border` redefined as `command/divider` on them only, as the dialog does on its own.
   The panel is centered; the position near the top has no token (D-1).
10. **The texts come in already localized**, as in `nph-dialog`: `label` (the name of the dialog and of the
    field, required), `placeholder`, `loading-label`, `empty-heading` (required), `empty-description`,
    `results-label` and the three hint words `hint-navigate`, `hint-open` and `hint-close`. `results-label` is a
    sentence the palette fills in with the number of results through `{count}`, the one substitution the piece
    does, because the plural belongs to the consumer's language; it is announced in a polite region after the
    person types, and the empty state is announced with `empty-heading`. A missing required text, a hint without
    its word and a `loading` without `loading-label` each emit one `console.error` in development and draw what
    can be drawn; an empty `label` and a `filter` outside the two draw nothing. The keys of the footer, `↑↓`, `↵` and
    `esc`, are legends of keys and not words, and are `aria-hidden` because the words already say the action
    (decided here, as the documentation leaves it open). `hide-footer` turns the second line and the footer off.
11. **The roles.** The window is the dialog's `role="dialog"` with `aria-modal`. The list is `role="listbox"`, each
    group `role="group"` named by its label (a group with no label has no name), each command `role="option"` named
    by its content (the text, the description, the counter and the tag, so every visible word is in the name, as the
    rule `label-content-name-mismatch` asks; the shortcut is `aria-hidden`), with `aria-selected="true"` on the active
    command (decided here: selection follows the keyboard, as in the APG listbox with `aria-activedescendant`, and
    `cmdk` does the same). The scroll is on the listbox itself, as in `nph-combobox`, so the scrolling region holds
    the options the keyboard reaches through the field. The listbox is hidden, and `aria-expanded` is `false`, while there is no command and no
    loading.
12. **Stories.** Each example is the real palette, open, in a hidden story (`Components/nph-command/Fixtures`),
    embedded in an `<iframe>` per mode, for the reason of P87 item 11. The destructive command is shown in light
    and in dark, with no override: the contrast is carried by `color/destructive-text` itself.

**Pending, for Indiane (the task records them; none blocks the pull request).**

- **DSA-80 D-1 — the panel is centered, not near the top.** The documentation recommends about 16% of the window
  height, so the panel does not jump while the list filters, and says there is no token for that offset. A literal
  would break the rule of tokens. Recommended: keep it centered until a token for the offset exists, and bring it as a
  token in the next token round; she confirms, or sends the token.
- **DSA-80 D-2 — the width stays at the ceiling.** The accepted text says the panel hugs its content up to 560, and
  Figma draws every variant at 560. The code keeps 560 while the list filters, so the panel does not change width
  with each key. Recommended: keep it; she confirms, or says it hugs the content.
- **DSA-80 D-3 — the rest of a searched destructive label.** DSA-46 D-3 puts the rest of a searched label in
  `color/muted-foreground`. On a destructive command that would turn the part that was not searched gray and take the signal
  from the label, so the rest keeps the destructive color and only the searched stretch is heavier. Recommended: keep
  it; she confirms, or says the rest is muted there too.

- **DSA-80 D-4 — the outer pixel of the field halo is clipped.** The focus of the field is a border of
  `border/width` and a halo of `focus/ring-width`, 5 in all, and `command/search-padding` is 4, so the dialog window
  clips the outermost pixel of the halo at the top, left and right edges of the panel. Recommended: keep the token, since
  the pixel is not seen against the veil; she confirms, or says the padding grows by one.

**Known limits.**

- **The panel is centered** (D-1). **The width does not follow the content** (D-2).
- **No scrollbar style of its own**: the list scrolls with the browser's own bar.
- **The count in `results-label` includes a disabled command**, since it is a command of the result.
- **No submenu, nested pages, multiple selection or sizes** in v1, as the documentation says. Forced colors and
  right-to-left are not treated yet, as in P95.

**Source.** Documentation frame `6076:4910` (page `1626:18`), root `6067:3610` and set `6068:3936` of the Figma file
`DS-IA-NEPHOS 5.0`, accepted by Indiane on 12/11/2026, with the Figma UX QA and the textual audit approved; the evidence
of the `figma-docs-accepted` gate of DSA-80. The one tag, the options and the method of the dialog, the native field,
the entries, the events, the shortcut rule, the width, the texts and the roles are a technical proposal of this
implementation.

**Out of scope.** A new token (the fifteen `command/*` came with the task). A change to `nph-dropdown-menu`,
`nph-input`, `nph-empty` or `nph-combobox`. The contrast of the destructive command in dark and of the field focus
border, fixed in the semantic colors by DSA-81 and not overridden here. The placement near the top. A non-modal
palette.

**Answered on 16/11/2026 in the chat** (the task records the answers; each one is the date of Indiane's answer, and where she delegated the point, the answer is Claude's on market research with sources, by her delegation):

- **DSA-80 D-2 — the width stays at the ceiling.** Confirmed: the panel keeps the 560 width (`command/max-width`) while the
  list filters. Nothing changes.
- **DSA-80 D-4 — the outer pixel of the field halo is clipped.** Confirmed: `command/search-padding` stays 4; one clipped
  pixel of the halo does not hide the focused field (WCAG 2.4.11). Nothing changes.

**Answered on 16/11/2026 on the Figma previews** (frame `6753:17854`, page `988:6952`, light and dark; the task
records the other answers):

- **DSA-80 D-1 — the panel near the top.** Confirmed: the provisional centered panel stays until the token exists; then
  the panel opens near the top, at 16% of the window height, so the search field does not jump while the list filters (VS
  Code command palette). Token by T9: `command/offset-top` to `core/layout-offset/top` (16%, new in core), already in
  Figma. The build takes a percentage dimension since 16/11/2026 (DSA-85): a `dimension` in `%` comes out as it is, with no
  `rem` conversion, and any other unit stops the build (`scripts/tokens-lib.mjs`, `DIMENSION_UNITS`; the proof of
  `test:tokens` builds a copy of the sources with a percentage in it). The two tokens are Claude's, in Figma and in the
  sources since 29/11/2026. **Amended by DSA-85 (30/11/2026):** the panel is a `<dialog>` in the shadow root of
  `nph-dialog`, out of reach of the CSS of `nph-command`, so `nph-dialog` gains a fourth option, `top-offset`
  (boolean, reflected, off by default, so the dialog of P87 does not change; the name is not `offset-top` because `offsetTop` is a read-only property of every HTMLElement). With it the window sits at
  `inset-block-start: var(--nph-command-offset-top)` (a margin percentage would follow the width, not the height),
  its maximum height leaves `layout/margin-compact` to the bottom edge, and the content area is a column so the
  surface of the palette shrinks, with its list, in the room that is left. `nph-command` turns it on. The dialog
  reads a `command` token because the option exists only for that piece; no other piece uses it.
- **DSA-80 D-3 — the rest of a searched destructive label.** Confirmed: in a destructive command the rest of the label
  keeps the destructive color and only the matched part gets stronger; color is not the only sign, but it does not
  disappear (WCAG 1.4.1). Nothing changes in the code.

**Status.** Anatomy and behavior accepted by Indiane on 12/11/2026. DSA-80 D-1 and D-3 were answered on the previews
(16/11/2026) and D-2 and D-4 in the chat, as above; the panel near the top, which waited for the two tokens (D-1), is in the code since 30/11/2026 (DSA-85). API and
semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P124 — `nph-sidebar`: the panel menu navigation (extends P116)

**Technical conflict.** The accepted documentation of the panel menu (frame `5928:2591`, page `4128:29872`, sets
`5607:97` and `5608:168`) makes it a navigation mode of the `nph-sidebar`, with no new public tag: an accordion
whose third level opens in place, with no side panel. It fixes the anatomy, the tokens (`panel-menu/*`), the
keyboard and the roles, and leaves the code API to the code, with seven points open in the task. Six need a
decision of their own:

- the sidebar already has `mode` for expanded, collapsed and mobile, and the panel menu is chosen in another
  axis; the same destinations must serve both navigation modes, so a product can switch without rewriting `items`;
- the product sends a new `items` at every navigation, to move `active`, and the person's open groups must not
  be lost or reopened by it: a group the person closed stays closed, and opening one closes none of the others;
- the closed block must leave the Tab order and the accessibility tree (`hidden`), and the open block must grow
  in place, which a `hidden` element cannot do;
- the subgroup is a button of the second level that no piece of DSA-53 draws, and the third level is the
  `nph-sidebar-subitem` with options off, which the evidence names;
- the loading, the label of a section and the arrow of the subgroup have measures and movements the evidence
  states in words, over pieces the code already draws in the flyout navigation;
- the evidence says the arrow turns 180 degrees and the group item of DSA-53 swaps its arrow without turning.

**Decision.** The panel menu is a navigation of the `nph-sidebar`, in the same tag, with the same open Shadow
DOM, no slot and no `::part`. It adds one property and one field and creates no token. Invalid input renders
nothing and emits `console.error` only in development, once per cause (P21).

1. **`navigation` chooses it.** `navigation` is `flyout` (default, the navigation of P116) or `panel-menu`, by
   property or attribute. It does not reflect: the internal CSS reads the markup the panel menu draws, not the
   host. A value outside the two renders nothing, as `mode`. It changes how the **expanded** and the **mobile**
   list are drawn; the **collapsed** menu is the rail with its flyout panels in both navigation modes (the evidence:
   "collapsed and mobile follow the `nph-sidebar`"), and the mobile menu draws the panel menu inside its dialog.
   Changing `navigation` closes an open flyout panel.

2. **The same data in both.** A child with `options` is the subitem with a flyout panel in `flyout` and the
   subgroup in `panel-menu`; its options keep `label`, `href`, `active`, `disabled`, `tooltip` and `value`. A
   child gains `expanded`, read only in the panel menu (a plain child ignores it, as a link ignores it today). The
   third level draws `nph-sidebar-subitem`, never the option of the flyout; the group, the subitem and the
   section label are the approved pieces, with their own tokens and focus.

3. **The open state is the person's, and it survives a new `items`.** In the panel menu the menu keeps which
   groups and subgroups are open, by key (the `value` of the group or of the child, or its position when it has
   none, so a product that reorders the list gives each one a `value`), and does not write `expanded` into `items`. The order, for each group and subgroup: what the person
   did stays; an `expanded` the product writes seeds it, and a **new** value, different from the one it wrote
   before, wins; with neither, the block that holds the current page (`active` in a child or in an option) is
   born open, **once**, and stays as the person leaves it. So a group the person closed stays closed even when the
   current page is inside it and the product sends a new list; a group born open does not close when the current
   page moves to another group, and the other is born open too. A repeated `expanded` does not undo the person.
   Several groups stay open at once. In `flyout` nothing changes: `expanded` is the state and the menu writes a
   new list. A test sends a new list with the current page moved, after the person closed and opened groups.

4. **The event.** `nph-group-toggle`, with `detail: { value, expanded }`, fires for a group and, new, for a
   subgroup, with the `value` of the child, when the person opens or closes it; setting `items` or `expanded`
   from code fires nothing. A product that wants to keep the choice listens and writes `expanded` back.

5. **The subgroup is an inner part, a native `button`** drawn by the menu in its shadow root (as the option of the
   flyout), with `aria-expanded` and `aria-controls` by id (one root), the label cut on one line with an ellipsis,
   and the arrow `nph-icon` at the end (`chevron-down` closed, `chevron-up` open). The focus is the border and the
   halo of `panel-menu/focus-*`, the hover is `panel-menu/subgroup-background-hover`, and a disabled subgroup is a
   disabled button, out of the Tab order, whose open look stays under `state/disabled-opacity` (rule T11). The
   `tooltip` of the child becomes an `nph-tooltip` at the right, which waits `motion/hover-delay` on hover, opens
   at once on focus and is cancelled by a click. The group of the first level keeps its `nph-sidebar-item`, whose
   button now points to its block with `aria-controls`.

6. **Growing in place.** A block is a grid track that goes from `0fr` to `1fr` in `collapsible/expand-duration` and
   `collapsible/expand-easing`, inside a clip, around the content that `aria-controls` points to. The content
   carries `hidden` only when the block is closed and steady, and `inert` while it closes: the machine of phases
   of `nph-collapsible` (P121), `closed`, `opening`, `open` and `closing`, which ends on `transitionend` of the
   track with a safety timer, and goes straight to the end when the browser resolves no duration. The clip cuts
   while the block moves and lets the focus halo of the lines show when it is open and steady. The arrow of the
   subgroup swaps and turns 180 degrees with the same duration and curve, read from the resolved style; with
   reduced motion the duration is 0 and nothing moves. A browser that does not interpolate `grid-template-rows`
   opens and closes with no movement. It does not use `motion/enter-*` and `motion/exit-*`.

7. **Loading.** The panel menu in loading draws one `nph-skeleton` row per first-level item, an icon place at
   `panel-menu/skeleton-icon-size` and a text line, with no section label, aria-hidden and out of the Tab order,
   with `aria-busy` on the list; with no item yet it draws the six rows of the sidebar. Collapsed and `flyout`
   keep their rows.

8. **Measures and keys.** The indent, the group line and the column of items are `panel-menu/nest-padding`,
   `guide-width`, `guide-background` and `nest-gap`, repeated in the third level, so the text of the sub item
   starts 33 and 56 from the edge by the sum of the measures. The rows are `item-gap` apart, the sections
   `section-gap`, and the label is `label-gap` from its items: **the section label of the panel menu has no
   vertical padding of its own**, so the two gaps are exactly the ones of the tokens (D-1). Tab and Shift+Tab pass
   through the visible buttons and links; Enter and Space open and close and keep the focus on the button; the
   arrows, Home and End are not used; Esc does nothing and a click outside closes nothing, because the open
   block is not a layer. There is no `menu` or `tree` role.

9. **Tokens.** Only `--nph-panel-menu-*`, the text styles `text/body-md` and `text/label-md`, and the neighbors
   the evidence names; no core or theme token. Every one of the 29 tokens of the family is read, and a test
   proves it. No token was created or changed.

**Known limits.**

- The arrow of a group of the first level turns like the one of the subgroup (D-2, answered on 16/11/2026).
- A page inside a group the person closed did not reopen it (D-3); amended on 17/11/2026 (DSA-82, item 7 of P127): a
  new current page opens its parent groups, and a group the person closed stays closed only while the current page is
  the same.
- Forced colors and right-to-left are not treated yet, as in P116.

**Source.** Documentation frame `5928:2591` (page `4128:29872`), appendix `5928:2867`, sets `5607:97` and
`5608:168` of the Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 11/11/2026, with the Figma UX QA and the
textual audit approved, and the points of its approval page; the evidence of the `figma-docs-accepted` gate of
DSA-76. The name and the values of `navigation`, the field `expanded` of the child, the open state kept by key, the
event on the subgroup, the phases of the block, the turn of the arrow and the section label without vertical
padding are a technical proposal of this implementation.

**Out of scope.** A token, new or changed. A new public tag. A change in `nph-sidebar-item`,
`nph-sidebar-subitem`, `nph-skeleton`, `nph-tooltip` or `nph-icon`, and in the collapsed and the mobile modes of the
`nph-sidebar`. A group that is also a link. A fourth level. Arrow keys between lines.

**Pending decisions for Indiane.**

- **D-1 — the section label in the panel menu.** The evidence gives 8 between the label and its items and 16
  between the list and the section. The label of the `nph-sidebar` has vertical padding of its own (P116, D-4).
  In the panel menu the code takes the label with no vertical padding, so the two gaps are the ones of the
  tokens. She confirms it, or gives the measure of the label. The label of the `flyout` navigation does not change.
- **D-2 — the arrow of the group item.** The evidence says the arrow turns 180 degrees in the panel menu; the group
  item of the first level, an approved piece, swaps `chevron-down` and `chevron-up` without turning, and this
  task does not change it. She decides whether the item should turn too, in another task.
- **D-3 — a page inside a group the person closed.** By the accepted rule ("if the person closes one, it stays
  closed") the code does not reopen a group when the current page enters it. She confirms it, or asks for the
  parents of a new current page to open.

**Answered on 16/11/2026 in the chat** (the task records the answers; each one is the date of Indiane's answer, and where she delegated the point, the answer is Claude's on market research with sources, by her delegation):

- **D-1 — the section label in the panel menu.** Confirmed: the section label of the panel menu has no vertical padding of
  its own; the gaps are exactly `panel-menu/label-gap` and `panel-menu/section-gap`. Nothing changes.
- **D-3 — a page inside a group the person closed.** Decided by Claude, by her delegation: not confirmed. When the product
  sends a new current page, its parent groups open; a group the person closed stays closed only while the current page is
  the same (Spectrum side navigation, Salt vertical navigation). In the code since 17/11/2026 (DSA-82, item 7 of P127).

**Answered on 16/11/2026 on the Figma previews** (frame `6753:17854`, page `988:6952`, light and dark; the task
records the other answers):

- **D-2 — the arrow of the group item.** Not confirmed as drawn: the first-level item chevron also turns 180 degrees,
  like the subgroup, as the accepted documentation says, so the menu has one behavior. Since 16/11/2026 (DSA-85) the menu
  turns the arrow of a first-level group as it turns the one of a subgroup, in the duration and the curve of the block
  (the arrow is in the shadow root of the open `nph-sidebar-item`, which the menu reaches; the item gets no new property,
  and the flyout navigation keeps the swap without turning).

**Amended by DSA-98 (26/11/2026), decision of Indiane of 19/11/2026.** The block of a group and of a subgroup is built
with the part it shares with the `nph-collapsible`, so there is one piece that grows in place. The grid track, the clip,
the reduced-motion rule and the machine of phases of P121 are in `nph-collapsible.disclosure.css` and
`nph-collapsible.disclosure.ts`, in the folder of the `nph-collapsible`, which both pieces import. No property,
attribute, slot or part of the `nph-collapsible` is added, and its contract (P121) does not change. The time and the
curve of the growth, and the turn of the arrows, are `collapsible/expand-duration` and `collapsible/expand-easing`, which
point to `motion/expand-*` as the expansion tokens of the panel menu did, so the time and the curve do not change. Those
two tokens leave the code; their removal from the token source is the next step, by Claude. The text of
item 6 above is the current one; the look, the focus halo, `hidden` when closed and `inert` while it closes stay as they
were.

**Status.** Anatomy and behavior accepted by Indiane on 11/11/2026. D-2 was answered on the previews (16/11/2026) and D-1
and D-3 in the chat (D-3 decided by Claude by her delegation), as above. API and
semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P126 — `nph-menubar`: API and semantics; the focus border and the submenu gap of the dropdown item (amends P92 and P113)

**Technical conflict.** The accepted documentation (frame `6432:8686`, page `1626:15`, sets `6410:7769` and
`6402:4299`) calls the panel of the bar "an instance of the `nph-dropdown-menu`" and leaves the code API to the
code. The `nph-dropdown-menu` of P92 cannot be that panel without changing it, and the task does not authorize a
change beyond the focus border of its item. Seven limits of the unmodified dropdown break the accepted contract:

- `for` is looked up in the same root, and `place()` opens the panel only below or above its trigger: a second
  panel beside an item that lives in the shadow root of another piece has no anchor;
- a click on the trigger always opens the panel on the first item, where the contract opens it with no item
  highlighted by click;
- `activate()` keeps a multiple choice open and closes a single choice on both keys, where the contract wants
  Enter to close, also on a checkbox and a radio, and Space to check without closing;
- `place()` clamps the panel to 0 from the window edge, where the contract wants 4 px of collision padding;
- every open instance registers its own `keydown` for Esc on the `document` and stops its propagation, so two open
  panels close together, where the contract wants one level at a time (DSA-69 D-5);
- the shortcut is in `aria-describedby`, where the contract wants `aria-keyshortcuts`, as DSA-69 does;
- the `focusout` and the `pointerdown` of the instance of the parent close it when the focus or the pointer goes
  to a sibling submenu panel, so a submenu cannot be a second instance.

The contract also asks for a submenu level, which P92 does not nest, for the overflow and for the narrow screen,
and the item the panels share draws its focus border in `color/primary`, which measures below 3:1 on
`color/popover` in dark in four brands.

**Decision.** `nph-menubar` is a Web Component with **open Shadow DOM** (P01). Anatomy only through semantic
tokens: the `menubar/*` ones for the bar and its top items, the `dropdown/*` ones for the panel, the item, the
group label and the separator, `focus/*`, `state/disabled-opacity`, `elevation/dropdown`, the motion roles and the
text roles; **no token is created or changed**. It has no `::part`, no slot and no color property. What it
rejects renders nothing and emits `console.error` only in development, once per cause: the rule of P21. The names
follow P64.

1. **A piece of its own, as P113 (Q1).** The bar draws its own panels in its own shadow root, with the item, the
   group label and the separator of `nph-dropdown-menu`: a replica of its CSS with the same `dropdown/*` tokens,
   so the panel looks the same, as `nph-context-menu` does (P113, item 1) and as the group label of
   `nph-navigation-menu` does (P110). The bar does not import `nph-dropdown-menu`, so P92 does not change. Every
   ARIA reference stays in one root (P91). The Figma says "instance"; the code says "same tokens". The accepted
   look does not differ.

2. **The API (Q2).** `menus` is a property only: `{ value, label, disabled, items }`, with `items` as the entries
   of `nph-context-menu` (item, label and separator; an item has `value`, `text`, `icon`, `severity`, `selection`,
   `checked`, `shortcut`, `submenu`, one level, and `disabled`). `open-menu`, a reflecting string, is the `value`
   of the open menu; `open-submenu`, a reflecting string, is the `value` of the item whose submenu is open: the bar
   writes both, and the consumer may set them to show a panel open, with no focus move. `label` is the accessible
   name of the bar and wins over the `aria-label` of the host. `more-label` is the text of the overflow item,
   `narrow` (reflecting) is the consumer's swap of the bar for the button with the `bars` icon, and `menu-label` is
   the accessible name of that button, required when `narrow`. The texts come already localized. `nph-item-select`
   bubbles, with `detail: { value, checked, menu }`: `checked` is the new state of a choice and `null` on a common
   item, and `menu` is the `value` of the top item, also from the overflow panel and from the narrow button. The
   bar then replaces `menus` with a new list that carries the new `checked`, and never changes the objects of the
   consumer. There is no slot, no `::part` and no color property. A description, an avatar, a tag, a counter, a
   switch, a loading state and a header on an item are not in the contract, so they are not in the API.

3. **Overflow measured by the bar, narrow chosen by the consumer (Q3).** The bar measures itself with a
   `ResizeObserver` over a hidden probe row (`aria-hidden`, `inert`) that shares the class of the top item, so the
   widths are the ones drawn. The top items that do not fit go into a last top item, `more-label`, a `menuitem`
   with `aria-haspopup` inside the bar, which opens a panel with those menus as items with a submenu; the bar does
   not wrap. Without `more-label` nothing overflows and the piece warns once in development. The narrow screen is
   not measured: the consumer chooses `narrow`, the rule of `narrow` of `nph-navigation-menu` (P110) and of
   `collapsed` of `nph-breadcrumb` (P109), and the same panel opens from the button, with every menu as an item
   with a submenu. A menu that already has a submenu shows those items under a group label in the panel of its
   menu, so the structure stays in one level.

4. **Keyboard and pointer (Q4).** The menubar pattern of the APG, with the lines where the Radix default differs.
   The bar has one Tab stop, on the top item used last, and Tab leaves it. Left and Right (swapped in right-to-left
   writing), Home and End move between top items with wrap; Enter, Space and Down open the panel on the first item,
   Up on the last. With a panel open, Left and Right close it, go to the neighbor top item and open its panel,
   **keeping the focus on that top item**. In a panel the arrows move with wrap, Home and End go to the ends, a
   typed character goes to the next item that starts with it, and a disabled item takes the focus and does not run.
   Right opens a submenu, or goes to the next menu when the item has none; Left closes the submenu, or goes to the
   previous menu. **Enter always closes**, also on a checkbox and a radio; **Space checks a choice without
   closing** and on a common item does the same as Enter; a click closes the menu except on a multiple choice, as
   P92 and P113 do. **Esc closes one level at a time**, giving the focus back to the item that opened it, and does
   nothing on the top item with the menu closed. A press outside closes and leaves the focus where the person
   pressed. A click on a top item opens its panel and a click on the open one closes it; the pointer over another
   top item switches to it, when a panel is already open; in a panel the pointer highlights the item and takes the
   focus to it (DSA-45 D-6), and a submenu opens by pointer after `motion/hover-delay`. A click opens the panel with
   the first item focused and not shown, as P92 and P113 do (D-3).

5. **Placement.** Each panel is a `popover="manual"`, in the top layer. The first panel opens below its top item,
   aligned with its start edge, at `menubar/panel-offset`; the submenu opens beside the panel, on the line of its
   item, at `dropdown/submenu-offset`, to the right and to the left only when there is no room. Both distances are
   the margin of the side that faces the item, read from the computed style, so the code has no literal. The panel
   turns up, moves sideways or shrinks and scrolls close to the window edge, and keeps 4 px from it: the
   collision padding is `COLLISION_PADDING`, a code setting with no token, decided with the approval of the page.

6. **The top item open and focused (D-1).** While the arrows switch menus the focus stays on the top item, so it
   is open and focused at once, and the Figma draws `hover-aberto` and `foco` apart. The code composes the two
   accepted looks, the background and the label of the open item with the border and the halo of the focus, and
   adds no third look.

7. **The focus border of the dropdown item moves to `focus/border` (amends the look that P92 records and P113 extends).** In
   `nph-dropdown-menu.css`, `.item:focus-visible::before` draws `border/width` in `focus/border` instead of
   `color/primary`, and `nph-context-menu` follows, because it replicates the same item. `color/primary` on
   `color/popover`, dark, measures 1.83:1 in Gerencial, 1.94:1 in Recursos Humanos, 2.28:1 in Igrejas and 2.57:1 in
   `Educação`, below the 3:1 of WCAG 1.4.11; with `focus/border` the lowest of the seven brands and the two themes is
   4.32:1 (light, Comercial), and Gerencial in dark is 5.53:1. The halo, the radii and the layout do not change.
   The replica in `nph-menubar` is born with `focus/border`.

8. **The submenu gap of the context menu (amends P113, item 5).** P113 said the submenu sits flush with the first
   panel. It now sits at `dropdown/submenu-offset` (4, `core/space/100`), on the side that faces the panel, read
   from the computed style with no literal; `nph-menubar` uses the same token. The token was created with this
   task, in Figma and in `design.md`, and the code only reads it.

**Known limits.**

- The panel is not an instance of `nph-dropdown-menu` in code; the same tokens give the same look, and a change
  in the dropdown item reaches the bar only through them (D-4).
- A forced-colors mode is not treated, as in P113.
- A menu that sits in the overflow item cannot be shown open by `open-menu`; only the person opens the overflow
  item. `open-menu` is ignored while `narrow`.

**Source.** Documentation frame `6432:8686` (page `1626:15`), root `6410:7413` and sets `6410:7769`, `6402:4299`
and `1365:57` of the Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 16/11/2026, with the Figma UX QA and
the textual audit approved, and the eight points of its approval round, all answered as recommended; the evidence
of the `figma-docs-accepted` gate of DSA-83. The names and values of the API, the overflow measured by the bar,
the composition of the open and focused top item and the way the panels are placed are a technical proposal of this
implementation.

**Effects on other pieces.** `nph-dropdown-menu` and `nph-context-menu` change the focus border of the item and
the test of each says so; `nph-context-menu` also takes the submenu gap. Their sheets name `focus/border` and the
gap. The behavior of the other keys, the API, the event and the other tokens do not change.

**Out of scope.** A second level of submenu. A compact size. A vertical bar. A mobile layout. A token, new or
changed. A directive over `nph-dropdown-menu`. A change to the gray open trigger of `nph-dropdown-menu` (DSA-67
D-2) and to the ellipsis of `nph-breadcrumb`. A forced-colors mode.

**Pending decisions for Indiane.**

- **D-1 — the open top item in focus.** The Figma draws the two states apart. The code composes the open look
  with the focus border and halo. She confirms it or draws the combined look.
- **D-2 — Enter, Space and the click on a choice.** Enter closes the menu, also on a checkbox and a radio; Space
  checks without closing; a click on a multiple choice keeps the menu open. The Figma covers the keys, not the
  click.
- **D-3 — the click opens with no item shown.** The evidence says the panel opens by click with no item
  highlighted; the code gives the first item the focus without showing it, as the dropdown and the context menu do.
- **D-4 — the panel is not an instance in code.** The code draws the panel in the bar with the same `dropdown/*`
  tokens, as P113 does for the context menu. She confirms the look is the accepted one.

**Status.** Anatomy and behavior accepted by Indiane on 16/11/2026. D-1 to D-4 of DSA-83 are answered: D-2 to D-4 on 23/11/2026
(confirmed: the keys and the click, the click opens with no item shown, the panel drawn by the bar) and D-1 on 26/11/2026. API and
semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P127 — The answers of 2026-11-16 applied in the code: the technical choices (amends P68, P77 and P83)

**Technical conflict.** Indiane answered, in the chat on 2026-11-16, pending decisions of DSA-71 to DSA-80, and
delegated the technical rest to Claude, with market research and sources. Five answers change the code and leave
to it how: how `nph-tooltip` opens on a tab that is not the Tab stop, how the scroll arrows get a default name
in a library whose texts all come from the consumer, which role a cut pending step takes, how a description
reaches the native button across a shadow root, where the field stops drawing the reason that its control already
shows, and how the panel menu tells a new page from the same page in a new list. Seven points needed a choice of
their own, recorded here so the next reader does not have to rebuild them from the diffs. No token is created or
changed: the code reads tokens that already exist.

**Decision.** Pieces and rows are in `docs/operacao/tarefas/DSA-82.md`.

1. **`nph-tooltip` opens on an element out of the Tab order that the arrows focus (DSA-71 D-1; amends P77).** P77
   said a balloon goes only on an element with `tabIndex` of 0 or more. The element is now eligible when it is
   not disabled or inert and either is a Tab stop, or has an explicit integer `tabindex` (`-1` included), or is a
   host that delegates its focus. An element with no `tabindex` that is not a control (loose text, a `div`, an
   SVG) still gets no balloon and still emits the development error; a disabled element with `tabindex="-1"` still
   gets none. The hover wait, the focus without wait, the Esc and the 1.4.13 holds are unchanged, and a touch pointer
   still never opens it. `nph-tabs` drops the `tabindex="0"` it lent to the cut tab under the pointer: the tab keeps
   `-1`, the list keeps one Tab stop (APG Tabs), and the balloon opens on hover and on the focus the arrows give.
   The suite of the repository passes with the new rule. The pieces that draw an `nph-tooltip` were listed: `nph-button`,
   `nph-chip`, `nph-label`, `nph-navigation-menu`, `nph-pagination`, `nph-scheduler`, the three sidebar pieces,
   `nph-sidebar`, `nph-slider`, `nph-stepper`, `nph-table`, `nph-tabs` and `nph-tree`. Two of them have a target that can
   carry a negative `tabindex`: the rows of `nph-tree` (roving) and the tree rows and cells of `nph-table`; there a cut
   label now also opens its balloon on hover for an item that is not the Tab stop, which is the same limit this item
   lifts. `nph-tree` keeps its own workaround (it lends the Tab stop to the item under the pointer), which keeps working
   and is now redundant: removing it is a change of another piece and is left for another task. The slider thumb with
   `tabindex="-1"` is disabled and has no balloon, and the other pieces point at a control with no negative `tabindex`.
2. **A tab keeps its roving `tabindex`.** `moveTo` no longer writes `tabIndex` on every tab before it moves the focus;
   it records the stop and focuses the target, as the focus event already did.
3. **The default names of the scroll arrows follow the `lang` nearest to the list (DSA-71 D-2).** The two properties stay
   and override the default; the arrows are drawn whenever the list overflows, and the warning for the missing text
   is gone. The default is `Rolar para a esquerda` and `Rolar para a direita` (the language of the product), `Scroll
   left` and `Scroll right` for `en`, `Desplazar a la izquierda` and `Desplazar a la derecha` for `es`; any other
   `lang`, or none, takes the Portuguese one, because the answer fixes it as the default. The lookup is the closest
   `lang` of the list or of an ancestor, crossing shadow roots through their hosts, as `languageOf` of
   `nph-file-upload-item` reads it; it differs only in the fallback, which there is the browser language and then English
   (a size is written by `Intl`, and the default name has one language chosen by the answer). It is read at the render
   that draws the arrows: there is no observer, so a `lang` that changes later is seen at the next render. The name is the side the arrow points to, so it follows right-to-left writing. The three pairs are
   written in `nph-tabs.ts` and are not a general translation layer; a product that needs another language gives the
   two properties.
4. **A cut pending step of the linear stepper is `span`, `tabindex="0"`, `aria-disabled="true"` and a role (DSA-73 D-4).**
   The answer asks for "a role" and names none. The role is the one the step would have if it could be activated:
   `button`, or `link` when the step has an `href`; a step with a label that fits stays plain text. It is not
   dimmed (it is pending, not blocked), and the dimming of a disabled step now reads `data-disabled` and no longer
   `aria-disabled`, so the two states stay apart. The hover background was already limited to `a.step` and
   `button.step`: the cut pending step takes none. The role is a choice of the code owner that Indiane confirms: it is
   a pending decision of DSA-82.
5. **`nph-button` gains `description`, a text, hidden, in its own shadow root (DSA-74 D-2; amends P68).** An `id` reference
   does not cross a shadow root, so the button draws the text as a hidden `span` with its own `id` and gives the native
   button `aria-describedby` to it. Empty by default and only added: without it the DOM, the layout, the focus and the
   click are as before. The zone of `nph-file-upload` passes the rule, the limit rule or the reason (what it draws in
   `.rule`) to the Choose files button through it; the description of the field stays on the group and is not passed
   to the button.
6. **`nph-field` draws no error line under a control that shows the reason itself (DSA-74 D-4; extends P83).** A control
   declares `static nphFieldShowsError = true`; `nph-file-upload` does. While the field is invalid the field leaves
   the error text out of its message line, and still writes it as `description`, which the zone says in place of its
   rule. The help (not invalid) and the counter stay on the line. If the zone has an `error` of its own and the field
   a different message, the zone shows its own and the field message is not lost: it is the hidden description of the
   group. A control that is disabled does not show the reason (disabled wins), so while it is disabled the field keeps its
   line. The field reads the control when it renders: a zone the page disables directly, not through the field, is seen
   at the next update of the field, which is a known limit (disabling through the field hides the error, as for any
   control). A control that does not declare the flag keeps the line, so no other piece changes.
7. **The panel menu opens the parents of a new current page (DSA-76 D-3).** The current page is told apart by an identity
   made of its group and its leaf, by `value`, else `href`, else position, so a new `items` that reorders the options does
   not look like a new page. A new page opens the groups and subgroups that hold it, even the ones the person closed; the
   same page in a new list leaves a closed group closed; a moment with no current page is not a new page when the same
   one returns. The opening is not a choice of the person and fires no `nph-group-toggle`. An `expanded` the product
   changes in the same list still wins.

**Left out.** The dashed border token (DSA-74 D-1), which waits with the gate `stroke-style-token`. The text of the
exception to the motion rule in `design.md` (DSA-78 D-3), which waits for Indiane's release and which this task, by the
brief, does not edit. The dark logo (DSA-72 D-2), provisional until the brand confirms. The role of the cut pending
step (item 4), which is a pending decision of DSA-82.

**Status.** The answers come from Indiane, recorded in the tasks; four of them were decided by Claude by her delegation.
The technical choices above are reviewed in the pull request that brings them; the merge is the approval.

---

## P128 — `nph-resizable`: API and semantics

**Technical conflict.** The accepted documentation (frame `5123:2641`, page `1626:34`, sets `5112:1849` and
`5099:172`) draws a group of two or three panels with a handle between them, and leaves to the code how the panels
are given, how each one declares its sizes, how a size change is reported, the scale of the ARIA values, the steps
of the keys, the keys that are optional, the look while the arrows move the handle, the disabled group, the
persistence, who swaps the layout below the tablet breakpoint, the hit area, the names, the state of the collapse
button for assistive technology, the space a collapsed panel frees, the right-to-left text and the motion. Three
limits of the platform shape the answer:

- an `id` reference does not cross a shadow root, and the handle, the panel and its name live in different roots;
- the Figma has no panel component, so a second tag would invent a piece the design does not draw;
- a flex item cannot have its share exact if the padding sits on it, and a pixel limit changes with the length of
  the group.

**Decision.** `nph-resizable` is a Web Component with **open Shadow DOM** (P01). Anatomy only through semantic
tokens: the ten `resizable/*` ones for the handle, `focus/border`, `state/disabled-opacity`, `space/container-padding`
for the panel and `control/height-compact` and `control/height-large` for the handle column and the hit area;
**no token is created or changed**. It has no `::part` and no color property. What it rejects renders nothing and
emits `console.error` only in development, once per cause: the rule of P21. The names follow P64.

1. **One tag, the panels are the children (Q1).** The Figma has two component sets, the group and the handle, and
   no panel: the panels are the direct element children of the group, with free content. The handle is drawn by the
   group, in its shadow root. There is no `nph-resizable-panel`. The group puts each child in its panel by **manual
   slot assignment** (`slotAssignment: 'manual'` and `slot.assign()`), so it writes no attribute on a child that a
   framework could fight. Text and comments between the panels are not panels. Two or three panels is the contract;
   a different number renders and warns once in development, and more than three is solved by nesting groups, the
   panel of one group taking another in the other direction.

2. **Sizes by attributes on each panel (Q2).** A panel declares `default-size`, `min-size`, `max-size` and
   `collapsed-size`, each a number in percent or a number with `px`, as the `value` attribute of a button is read by
   `nph-toggle-group` (P76). A panel may also carry `collapse-label` and `expand-label`, which replace the ones of
   the group on its button. The group observes the attributes and settles again. The panels that declare no
   `default-size` share the rest equally. A value that is not a number is ignored, with a warning in development; a
   minimum above the maximum raises the maximum.

3. **The group API (Q3).** `direction` (`horizontal` default, `vertical`, reflecting: the CSS selects the handle by
   it), `disabled` (reflecting), `hide-collapse-button`, `collapse-label`, `expand-label` and `sizes`. The Figma
   `botão recolher` is on by default and an HTML boolean cannot default to true, so the property turns it off, as
   `hide-close` of `nph-dialog` and `hide-collapse-button` of `nph-sidebar`. Without a name for both states the
   button is not drawn and `console.error` says so in development, as `close-label` of `nph-dialog`. The texts come
   already localized.

4. **Measures and the event (Q4).** A size is a percent of the length the group has on its axis without the
   handles, so the sizes of a group add up to 100. The panel is a flex item with the size as its weight and a zero
   basis; the padding lives in an inner box, or it would shift every share. `sizes` is the current sizes, an
   attribute of numbers separated by spaces and a property of numbers; the product stores it and gives it back, and
   writing it from code never fires the event. The own event `nph-resize` bubbles, is composed and is not
   cancelable, with `detail: { sizes }`, fired once per change by drag, keyboard, collapse button or double click. A
   pixel limit is turned into a percent by a `ResizeObserver` on the group, which settles the sizes again with no
   event. **Persistence belongs to the product** (Q5): the component stores nothing.

5. **The main panel and what a collapse frees (Q6).** Each handle controls the panel at its start: the left one, the
   top one, the right one in right-to-left text. With three panels the first handle controls the first and the
   second handle the second. A collapsed panel has its collapsed size (0 by default), and the space it frees goes to
   the panel across the same handle, and **the maximum of that panel yields while the collapse lasts**, so a collapse
   is kept whatever that maximum says and restoring brings it back. What `nph-resize` reports is what the group
   keeps: every change is settled inside the limits before it is stored and told. A panel is collapsed when its size equals its collapsed size: there is no
   collapsed property and no variant (the Figma shows it as an example). A handle moves the pair it separates and
   keeps their sum, inside the limits of both, or where the other panel already was when it was outside them.
   Restoring takes the size before the collapse, or the default size, never less than the minimum. Dragging from a
   collapsed panel restores it as the handle moves; a pointer that lands between the collapsed size and the minimum
   settles on the nearer, and an arrow key collapses a panel it pushes under the minimum.

6. **ARIA (Q7).** The handle is a `separator` that receives focus, with `aria-orientation` of its line and
   `aria-valuenow`, `aria-valuemin` and `aria-valuemax` as the **percent of the main panel on the scale of the
   group**, an integer from 0 to 100: the minimum is the collapsed size and the maximum is what the limits of the two
   panels leave. `aria-controls` and the name use the **reflection of elements** (`ariaControlsElements`,
   `ariaLabelledByElements`), the same answer as P116 for `nph-button`, because an `id` does not cross the shadow
   root. The handle takes the name of the panel it controls: its `aria-label`, or the elements its `aria-labelledby`
   names, never the whole text of the panel. The panel needs a role that takes a name, such as `region` through
   `section`, or `group`; an `aria-label` on a generic element is invalid ARIA, which the accessibility gate showed.
   A panel with no name warns in development. The collapse button is the `nph-button` icon only, secondary, ghost,
   compact and square, beside the separator and not inside it (ARIA 1.2: its children are presentational), named by
   `collapse-label` while the panel is open and `expand-label` while it is collapsed, with `aria-expanded` and
   `controls` to the panel (P121), as the collapse button of `nph-sidebar` does.

7. **Keys and look (Q8).** The arrows on the axis move the handle 1 percent and Shift with an arrow 10 percent; the
   arrows of the other axis do nothing. Home and End take the main panel to its minimum and maximum. Enter collapses
   and restores it, also with the collapse button off. **F6 is not used**: the browser circulates its own panes
   with it. A double click restores the default size. While the arrows move the handle it shows only the **focus
   look**; the dragging look, the grip box with a background, is of the pointer. Tab keeps the handle and the button
   as separate stops. A pointer press focuses the handle and the border shows only by keyboard.

8. **The disabled group (Q9).** `disabled` is a property of the group, not of each handle: it disables every handle
   and its button, leaves the Tab order and wins over hover, dragging and focus. There is no per-handle disabled in
   v1, because no handle is exposed.

9. **The handle in the flow and the hit area (Q10).** The handle is a column in the flow, as wide as the compact
   button (`control/height-compact`, 28), with the line of `resizable/handle-width` at its center, as Figma draws it.
   The separator element covers the whole handle and is the drag area, above 24 px (WCAG 2.5.8); the segments and the
   grip let the pointer through. On a coarse pointer an invisible extension takes the area to `control/height-large`
   (44), with no literal. The focus line grows from 1 to 2 px inside that fixed column, so no panel shifts. With the
   collapse button off the column keeps the same width, because the handle has one size (D-2).

10. **Motion, mobile and right-to-left (Q11).** There is no animation: the panels change size at once, which is a
    valid choice, so there is nothing to reduce under `prefers-reduced-motion`. There is no mobile layout and no
    breakpoint in the component: **below the tablet breakpoint the product swaps the layout**, stacking the panels or
    turning them into tabs. Right-to-left text mirrors the horizontal group: the start panel is on the right, the
    chevron mirrors, the arrows follow the visual side and a drag to the left grows the main panel; the vertical group
    does not mirror.

11. **Forced colors.** The line keeps `CanvasText` and the focus `Highlight` with forced colors, as the stepper does;
    the user's palette decides, so no token.

**Known limits.**

- The group has no length of its own: its container gives it a width, or a height when it is vertical. A group with
  no length warns in development.
- With a panel that has no role, the handle name is still taken from its `aria-label`, but a screen reader may not
  announce the panel itself.
- A panel collapsed to 0 leaves the screen and the accessibility tree; its content keeps its state.
- The component test drives the pointer with synthetic events, which carry no capture; one test moves a real
  pointer over the handle to prove the drag end to end.

**Source.** Documentation frame `5123:2641` (page `1626:34`), root `5112:1850` and sets `5112:1849` and `5099:172`
of the Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 16/11/2026, with the Figma UX QA and the textual audit
approved, and the nine points of its approval round, all answered as recommended; the evidence of the
`figma-docs-accepted` gate of DSA-86. The names and values of the API, the scale of the ARIA values, the steps, the
snap rule, the manual slot assignment and the way the hit area is built are a technical proposal of this
implementation.

**Effects on other pieces.** None. `nph-button` and `nph-icon` do not change; the group only uses them.

**Out of scope.** A collapsed variant. A mobile layout. A second handle size. The dotted `grip` icon of
`nph-icon`, which later replaces the rotated `grip-vertical`. A token, new or changed. A per-handle disabled. An
animation. F6. Persistence inside the component.

**Pending decisions for Indiane.**

- **D-1 — the collapse button on a touch screen.** It stays compact (28 px) by the T4 exception of the handle. She
  decides whether it grows to default on touch, as the footer of `nph-popover` does.
- **D-2 — the handle with the collapse button off.** The evidence gives no width for it; the column keeps the
  compact width. She confirms it or draws it narrower.

**Status.** Anatomy and behavior accepted by Indiane on 16/11/2026. D-1 and D-2 wait for Indiane. API and
semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P129 — `nph-carousel`: API and semantics

**Technical conflict.** The accepted documentation (frame `5173:1429`, page `1626:32`, sets `5165:1094`, `5164:771`
and `5164:687`) draws a strip of slides with a controls bar, and leaves to the code how the slides are given, how the
position is set and told, what the position means when several slides share a page, the roles and keys of the
APG tabbed carousel, how the pages are counted when the width changes, the names of the controls in three
languages, the drag and swipe, the focus when a disabled arrow had it, the right-to-left text and the color of the
arrow icon. Four limits of the platform shape the answer:

- the Figma has no slide component, so a second tag would invent a piece the design does not draw;
- a tab, its slide and the track live in the same shadow root, but the slide content lives in the light DOM, and
  `inert` on an element of the consumer would write an attribute a framework could fight;
- a native button that becomes `disabled` drops the focus, and `nph-button` has no focusable disabled mode;
- `nph-button` has no public hook for the color of its icon, only `--nph-button-focus-border`.

**Decision.** `nph-carousel` is a Web Component with **open Shadow DOM** (P01). Anatomy only through semantic tokens:
the fourteen `carousel/*` ones, `focus/border`, `border/width`, `focus/halo`, `focus/ring-width`,
`motion/state-duration`, `motion/state-easing` and `text/label-md`; **no token is created or changed**. It has no
`::part` and no color property. What it rejects renders nothing and emits `console.error` only in development, once
per cause: the rule of P21. The names follow P64.

1. **One tag, the slides are the children (Q1).** The slides are the direct element children of the carousel, with
   free content. The carousel puts each one in its own box by **manual slot assignment** (`slotAssignment: 'manual'`
   and `slot.assign()`), so it writes no attribute on a child, as `nph-resizable` does (P128). Text and comments
   between the slides are not slides. There is no `nph-carousel-slide`.

2. **The position and the event (Q2).** `index` is the **first slide in view**, a number from zero that reflects. In
   `single` and `peek` it is the current slide; in `several` the current page is derived from it (`floor(index /
   slides per page)`, and the last page holds every slide from its own start). A resize changes the number of
   pages but **never rewrites `index` and never fires an event**. A number out of range shows the nearest slide and the property keeps what was written. The
   own event `nph-slide-change` (bubbles, composed, not cancelable) has `detail: { index }`, the first slide of the
   new page, and is fired only when the person changes the slide by arrow, indicator, key or drag, **never when code
   writes `index`**. The name is not `nph-value-change`, which is typed with a list by `nph-toggle-group` (P76), and
   follows `nph-tab-change` (P115). **Persistence is the product's**: the component stores nothing.

3. **Wrap-around (Q3).** There is no wrap-around property in v1: the Figma draws only the ending, with the disabled
   arrow, and a loop is a second state that nobody accepted. The spec names it as out of scope, with automatic
   rotation, the vertical carousel and thumbnails.

4. **Layouts and measures (Q4).** `layout` is `single` (default), `several` or `peek` and reflects. The track is a
   query container: in `single` a slide is as wide as the track; in `peek` it is the track minus
   `carousel/peek-size` and one `carousel/slide-gap`, so the edge of the neighbor is exactly the peek; in `several` a
   slide keeps the width of its content, never wider than the track. How many fit is `floor((track + gap) / (widest
   slide + gap))`, at least one, measured by a `ResizeObserver` on the track and on every slide, so a slide whose
   image loads late changes the pages. Pages are `ceil(slides / per page)`. The strip is moved by a measured
   transform; the offset is the distance of the first slide in view from the start edge, kept inside the strip,
   which shows the previous neighbor at the end of `peek` and aligns the last page of `several` to the end with no
   special case.

5. **Controls (Q5).** `hide-arrows` and `hide-indicators` turn off what is on by default in Figma (an HTML boolean
   cannot default to true: the precedent is `hide-collapse-button`, P128); `counter` shows "position of total" and is
   off. Above five pages the indicators go off and the counter comes on by itself, in the several layout counting
   pages (item 10 of the approval round). With a single page there is nothing to go through, so no controls bar is
   drawn. Fewer than two slides, a region with no name, arrows and indicators both off, and indicators off with no
   counter warn once in development and still render.

6. **The names (Q6).** The product gives them already localized, or the carousel takes the default of the `lang`
   nearest to it (Portuguese, English, Spanish), as `nph-tabs` does (P127): `label` or the host `aria-label` names the
   region; `previous-label`, `next-label` and `indicators-label` name the arrows and the group; `slide-label`,
   `page-label` and `position-label` are templates with the placeholders `{position}` and `{total}`, for the
   indicator ("Slide 2 of 5"), for the indicator of a page ("Go to page 2") and for the counter and the slide ("2 of
   5").

7. **Roles (Q7).** A `region` with `aria-roledescription="carousel"` and a name; the track is `aria-live="polite"`;
   the indicators are a `tablist` of native buttons with `role="tab"`, `aria-selected` and `aria-controls`; each slide
   is a `tabpanel` with `aria-roledescription="slide"` named "position of total". With no indicators a slide is a
   `group`, as in the basic carousel of the APG, because a tab panel needs a tab. In `several` every slide is named
   by its own position, and a tab controls every slide of its page. The tabs and the slide boxes live in the same
   shadow root, so `aria-controls` uses plain ids (P91). A slide out of view is **`inert` on the box in the shadow
   root**, never on the child of the consumer; in `several` every whole slide in view counts as in view, and the
   neighbor at the edge of `peek` is out of view, so a click on it changes nothing.

8. **Keys (Q8).** Tab goes from the previous arrow to the indicators, one stop on the current one (roving
   `tabindex`), and to the next arrow. Left and Right on an indicator move the focus and show the slide (automatic
   activation), Home and End go to the first and the last; in right-to-left text the arrows mirror. Enter or Space
   on an arrow goes one position. The focus stays on the control used.

9. **The disabled arrow (Q9).** The arrow keeps the native `disabled` of `nph-button`, out of the Tab order, as the
   task asks; nothing changes in `nph-button`. The carousel remembers which control has the focus, and when that
   control becomes disabled or leaves, the focus goes to the current indicator, or to the other arrow when the
   indicators are off. It holds for an indicator that goes away on a resize too.

10. **The color of the arrow icon (Q10).** `nph-button` draws its icon in `currentColor` of its own `--_fg` and exposes
    no hook for it. The carousel sets `--_fg` to `carousel/control-foreground` on the arrow instance: a rule from
    outside the shadow root beats the `:host` rule inside it, and the hover reads the same variable. It is a coupling to
    an internal name, so a test reads the computed color of the icon at rest and in hover; a rename in the button
    fails it. It is a point for Elvys in this pull request, not a change to `nph-button`.

11. **Drag and swipe (Q11).** Pointer events on the track, with `touch-action: pan-y` so the vertical scroll stays
    with the browser. A move under 6 px is a click. Past it the pointer is captured, the strip follows with a
    resistance past the ends, and on release one step is taken when the drag passes a quarter of a step or the flick
    is faster than 0.4 px per millisecond over at least 10 px; otherwise the strip goes back. The click that follows
    a drag is swallowed, and a drag that starts in a text field is left to it. The pointer is captured only after the
    slop, so a click on a link in the slide is not broken. Dragging is never the only way (WCAG 2.5.7).

12. **Motion and right-to-left (Q12).** The strip moves on `motion/state-duration` and `motion/state-easing`, not on
    the first placement and not while the pointer drags, and not at all under `prefers-reduced-motion` (DSA-62
    D-3). Right-to-left text mirrors the order of the slides, the controls bar, the chevrons, the keys and the drag.

13. **Forced colors.** The dot keeps `ButtonText`, the current pill and the focus border `Highlight`, as the
    stepper does; the user's palette decides, so no token.

**Known limits.**

- The arrow is not focusable at the ends (the APG would keep it): that needs a change to `nph-button`, which is not in
  this task (D-1).
- The track clips the slides along the line only, so the focus ring of a control in a slide is never cut above or
  below it; a control flush against the left or right edge of a slide has its ring clipped there, and the content
  brings its own padding.
- The polite announcement depends on the screen reader reading the change when a slide box stops being `inert`, since
  the slides move by a transform and no node is added.
- The component test drives the pointer with synthetic events, which carry no capture; one test moves a real
  pointer to prove the drag end to end.

**Source.** Documentation frame `5173:1429` (page `1626:32`), root `5164:663` and sets `5165:1094`, `5164:771` and
`5164:687` of the Figma file `DS-IA-NEPHOS 5.0`, accepted by Indiane on 16/11/2026, with the Figma UX QA and the
textual audit approved, and the fifteen points of its approval round, all answered as recommended; the evidence of
the `figma-docs-accepted` gate of DSA-87. The names and values of the API, the meaning of `index`, the measure of the
pages, the drag thresholds, the manual slot assignment, the hand-over of the focus and the override of the arrow color
are a technical proposal of this implementation.

**Effects on other pieces.** None. `nph-button` and `nph-icon` do not change; the carousel only uses them.

**Out of scope.** Automatic rotation, a vertical carousel, thumbnails and wrap-around. A focusable disabled arrow. A
token, new or changed. A slide component. Persistence inside the component.

**Pending decisions for Indiane.**

- **D-1 — the disabled arrow at the ends.** The appendix keeps it focusable (APG, focusability of disabled controls),
  and that needs a focusable disabled mode in `nph-button`, a change to that component in its own task. **Answered by
  Indiane on 23/11/2026 (DSA-87, D-1):** the arrow stays natively disabled, out of the Tab order, and the focus moves as
  item 9 says; `nph-button` gets no focusable disabled mode.

**Status.** Anatomy and behavior accepted by Indiane on 16/11/2026. D-1 of DSA-87 was answered on 23/11/2026: the disabled arrow at the
ends stays natively disabled and out of the Tab order, with no focusable disabled mode in `nph-button`. API and semantics are
reviewed in the pull request that brings them; the merge is the approval.

---

## P130 — `nph-card`: API and semantics

**Technical conflict.** The accepted documentation (frame `6516:13647`, page `1626:28`, root `6478:6670`, sets
`6478:6673` and `6478:7282`) draws a surface with a media, a body (header with start, title, status, description
and action; content; tonal section) and a footer with a divider, in three types, two surfaces, four media options and
two densities, and leaves to the code how the card is given its parts, how the clickable card becomes a single Tab
stop with a link that covers it, the level of the title, the word the screen reader hears while it loads, how a
touch screen gets a larger menu action, the width at which the side media moves to the top, how the key-value list is
given, how the card changes the pieces it draws and places without changing them, and who sizes the start piece and
the media. Four limits of the platform and of the system shape the answer:

- a light-DOM list slotted into the card cannot be given two colors, one for the key and one for the value, from
  outside the list, and the card owns the type of both;
- a link that covers its card by itself, with no script, has to be a pseudo-element of the link, so the link has to
  sit in the shadow root, in the place of the title;
- a length in a container query cannot be a custom property, and the card needs the query on its own width;
- the pieces the card uses size themselves on their own host (`nph-image`), read one height of their own
  (`nph-button`), or draw their line with a semantic token (`nph-separator`), and none of them may change.

**Decision.** `nph-card` is a Web Component with **open Shadow DOM** (P01). Anatomy only through semantic tokens:
the `card/*` ones of the accepted frame for every part, `focus/border`, `border/width`, `focus/halo`,
`focus/ring-width`, `focus/border-radius-surface` and `focus/radius-surface-with-border` for the focus,
`elevation/raised`, `image/radius-lg`, `control/height-default`, and the text styles `text/heading-md`,
`text/heading-xs`, `text/body-md` and `text/body-sm`; **no token is created or changed**. It has no `::part`, no event,
no color property and no form association: the card is a surface, the clickable card is a native link, and the
footer buttons and the menu action keep their own focus and events. What it rejects renders nothing and emits
`console.error` only in development, once per cause: the rule of P21. The names follow P64.

1. **One tag, slots by zone name (Q1).** The card is one tag. The zones of the accepted assembly model are the slots,
   with the names of the model: `media`, `leading`, `status`, `action`, the default slot for the free `content`,
   `section` and `footer`. The title, the description, the divider and the arrow of the clickable card are drawn by
   the card, from `heading`, `description`, `hide-divider` and the type. The parts that turn on and off are
   **derived from the content, never boolean properties**: the start is on with an `icon` or a piece in `leading`,
   the description with text, the status, the action, the section and the footer with something in their slot, the
   content with something in the default slot or rows in `items`. Whitespace is not content, and the card watches its
   children, so a part comes and goes at run time. The one exception is the divider: it is on by default when the
   footer is, and an HTML boolean cannot default to true, so the property turns it off, `hide-divider`, as
   `hide-collapse-button` of `nph-resizable` (P128).

2. **The key-value list is `items`, a property (Q2).** The section type takes `items`, a list of `{ key, value }`,
   both texts already localized, drawn as a description list (`dl`, one `div` with `dt` and `dd` per row) after the
   default slot. It is a property and not slotted markup because a `dl` in the light DOM cannot be given two colors
   from outside, and the card owns them: the key in `card/description-foreground` at the start of the row and the
   value in `card/foreground` at its end, in `text/body-sm`, rows `card/list-gap` apart. The precedent is the `levels`
   of `nph-breadcrumb` (P109), a list of rows that is a property only. A row with an empty key, or a value that is not
   a text, draws nothing and emits `console.error` in development; the value may be empty.

3. **The stretched link (Q3).** The title of the clickable card is a `div` with `role="heading"` and `aria-level`
   that holds an `a class="link"` with the `href`. The link is stretched over the whole card by its own `::after`,
   `position: absolute` and inset to the outline, **with CSS only and no script**: a click anywhere reaches the link,
   there is one Tab stop, the title link, Enter opens it and **Space does nothing**, because it is a link and not a
   button (item 19a). The start and the arrow are `aria-hidden`, and nothing interactive sits
   inside the card, so the link area does not hide a control. The `href` takes `http`, `https`, `mailto`, `tel` or a
   relative address, parsed as the browser reads it, so an address with a tab or a line break inside the scheme is
   caught as `javascript:` and refused; the rule is the one of the link of `nph-breadcrumb` (P109). **The text selection is not kept** (item 19b): there is no
   selection script in v1.

4. **The heading (Q4).** The title is `heading`, required unless the card is loading, and its level is
   `heading-level`, 2 to 6, **3 by default**, because the title is a heading of a collection or of a page (item 19d).
   It is drawn as `role="heading"` with `aria-level` on a `div`, so the card does not write an `h3` of its own into a
   page that may need an `h2`. A level outside the list, or a text that is not a number, draws nothing and emits
   `console.error` in development. An empty heading is an error, with one exception: a card that is loading draws no
   title and needs none.

5. **Loading (Q5).** `loading` keeps the surface, its outline and its padding and puts `nph-skeleton` in the place of
   the content, `aria-hidden`: the start (when the card has one), a title line, a description line and two content lines,
   and, on the base and section types with a footer, the divider (unless `hide-divider`) and one action skeleton: the
   skeleton does not invent a part the card does not have; the clickable card has no footer while it loads and is not a
   link. `aria-busy="true"` is set on the surface, and the word the screen reader hears is
   `loading-label`, **already localized: the card writes no word of its own**, as `nph-collapsible` (P121), written
   outside the hidden node, because only one screen reader honors `aria-busy` (item 19c). An empty `loading-label`
   warns once in development. **No media is drawn while loading**: Figma draws the loading state without media, and
   whether the media place shows the image in its own loading state is a pending decision (D-2). The skeleton widths
   of the Figma example, which is 360 px wide, become shares of the card width, so the lines follow the card.

6. **Focus (Q6).** The clickable card draws the look of focus for keyboard users only, on the link's
   `:focus-visible`: the border `focus/border` (thickness `border/width`, corner `focus/border-radius-surface`) and,
   beyond it, the halo `focus/halo` (`focus/ring-width`, corner `focus/radius-surface-with-border`), as two
   pseudo-elements, **outside the card**, around the whole of it. **The card never clips**: `overflow` belongs to the
   media box alone, so the border and the halo are not cut, and the media takes the corner of the card by its own
   radius. A pointer press draws no look. The base card takes no focus; the controls inside it keep their own. With
   forced colors the outline is `CanvasText` and the focus `Highlight`, as the stepper does (P117): the user's palette
   decides, so no token.

7. **Hover, with no motion (Q7).** The hover of the clickable card changes only the color of the outline, to
   `card/border-hover`; the background and the shadow stay and **the width never changes**, so the card does not move
   between states. Figma draws no transition, so the card has no transition and no animation, and **there is nothing to
   reduce under reduced motion**. The base and section cards have no hover. The disabled and the loading card have none.

8. **The side media and the narrow container (Q8).** The side media sits at the start, the card height and **40 percent**
   of the card width, **33 percent** in the compact density, with a cover crop; the top media is the card width in 16:9
   (the proportion is the one of the accepted frame, a box relation and not a token). The card is the container of its
   own width, `container-type: inline-size` on the host, and under **`@container (width < 30rem)`** the side media moves
   to the top. The `30rem` is a length in an at-rule, which a custom property cannot hold, as in `nph-file-upload`
   (P119); the value is the code's, because Figma shows the wide case only: pending decision D-3. Because the host is the
   container, the card takes the width of its block and, in a flex row, needs a basis.

9. **Touch (Q9).** Under `@media (pointer: coarse)` the card raises the slotted `action` of the **base type only** from
   `control/height-compact` to `control/height-default` (28 to 36 px), by writing `--nph-control-height-compact` on it
   from outside with the value of `--nph-control-height-default`. `nph-button` reads that property on its own host, so
   the button does not change. The text button of the section type keeps its size: the rule is for the icon-only menu action,
   which is the target that is 28 px.

10. **Overrides by instance, from outside (Q10).** The card changes no piece. What it sets, it sets in its own CSS, with
    the rule of the cascade that an outer style wins over the `:host` style of a piece: the line of the divider, by
    writing `--nph-color-border` as `card/divider` on the `nph-separator` that draws it; the color of the arrow, which is
    `currentColor` in the icon; the sizes of the icons, in the tonal box and in the arrow; the frame of the media, by
    `::slotted([slot='media'])`, whose outer rule wins over the `:host` size rule of `nph-image`, so the consumer gives
    **only `src` and `alt`**; and the shares of the card width of the skeleton pieces. The test reads the source of the
    card and proves that it writes no class or style on a piece.

11. **The start (Q11).** The start is one piece at a time: the tonal box of `icon`, or an `nph-avatar` or an `nph-image`
    in the `leading` slot. The card writes `size` on the start piece of the density: the avatar `lg`, `md` when compact,
    and the image `md`, `sm` when compact (40 and 48 px, 32 px), **as `nph-avatar-stack` gives its avatars theirs**
    (P78): a `MutationObserver` on the children writes the size again if the piece changes its own, and writes the
    attribute only when it differs, so it does not loop. A piece of another tag in `leading` is left alone. With both an
    `icon` and a piece in `leading`, the icon is ignored and a warning says so once in development. The start is
    decorative, `aria-hidden`, on the clickable card.

12. **Semantics by type (Q12).** There is no card pattern in the WAI-ARIA APG. The **base** card has no role and takes no
    focus: Tab goes through the controls inside it, and the title is a heading and not a landmark. The **clickable** card
    is the link pattern of the item above. The **section** card is a `region` named by its title, `aria-labelledby` to the
    heading; while it loads the title is not drawn, so the region takes `aria-label` from `heading`, or has no role
    when there is none. A disabled clickable card draws the title as an `a` with `role="link"` and `aria-disabled="true"`
    and no `href`, so it leaves the focus order, takes `card/disabled-opacity`, and needs no `href`; the inner surface box of the card
    also carries `aria-disabled="true"`. **A collection is the consumer's `ul` with one `li` per card** and a name on the
    list, not the card's: the card is neither a list item nor a landmark by itself.

13. **Invalid input (Q13, the rule of P21).** Draws nothing and emits `console.error` in development, once per cause: a
    `type`, `surface`, `media`, `density` or `heading-level` outside its list, an `icon` that is not a core name of
    `nph-icon`, an empty `heading` on a card that is not loading, a clickable card that is not disabled and not
    loading with no `href` or an unsafe one, and a malformed `items`, in any type. Ignored with `console.warn`, once
    per cause, and the card still draws: an `href` or a `disabled` outside the clickable type, a `media` in the section
    type, `items` outside the section type, the `action` and `section` slots on the clickable card (not drawn),
    `hide-divider` on the clickable card, a piece in the `media` slot while `media` is `none` or the type is section
    (not drawn), an `icon` beside a `leading` piece, and a loading card with no `loading-label`. The card does not
    police a link or a button put in the default, `status` or `footer` slot of the clickable card.

14. **What the card leaves out and what this task does not change (Q14).** Out of v1 by the accepted decision (item 16 of the contract): shadow
    only, filled or tonal, subtle, primary and secondary emphasis, a collection or a gallery (it is layout), a card with
    tabs, a nested card, a card in a grid, sizes (the width comes from the layout), draggable and pressed, selectable and
    selected (they are `nph-rich-option`) and expandable (it is `nph-collapsible`). The task does not change
    `nph-collapsible`: aligning its card appearance with `color/border-subtle` is that component's next adjustment. It
    creates no token and changes no token value; it changes no piece it uses.

**Known limits.**

- The stretched link does not keep the text selection: with the link covering the card, the text under it cannot be
  selected by dragging, and v1 has no selection script (item 19b).
- The host is the container of its own width (`container-type: inline-size`), so the card has no width of its own: it
  fills a block, and in a flex row it needs a basis, or it collapses.
- The media box is drawn whenever `media` is not `none`: a card with no piece in the slot leaves an empty box, and on
  `side` an empty column, with no warning.
- The clickable card drops the `action` and `section` slots with a warning but does not police interactive content in
  the other slots: a link or a button there is a link inside a link.
- The `30rem` of the narrow rule is the code's value: Figma shows the wide case only.
- The measure of the focus border against the halo, the neighbor outside it, is pending for the card: the accepted
  evidence measures it over `color/background`, and the rule of `focus/border` in `design.md` measures it against the
  halo, with a known limit in the light `Sistemas` brand.

**Source.** Documentation frame `6516:13647` (page `1626:28`), root `6478:6670` and sets `6478:6673` and `6478:7282` of
the Figma file `DS-IA-NEPHOS 5.0`, accepted by the design owner on 17/11/2026, with the Figma UX QA and the textual audit
approved, and the 21 items of its test round, all answered as recommended; the evidence of the `figma-docs-accepted` gate
of DSA-88, which carries the contract converted to text. The names and values of the API, the stretched link, the
derived parts, the property `items`, the touch rule, the writing of the size of the start and the way the pieces are
overridden from outside are a technical proposal of this implementation.

**Effects on other pieces.** None. `nph-button`, `nph-icon`, `nph-image`, `nph-avatar`, `nph-badge`, `nph-separator`,
`nph-skeleton` and `nph-collapsible` do not change; the card only uses them and places what the consumer slots.

**Out of scope.** The types left out of v1 (Q14). A selection script for the stretched link. A transition or an
animation of the outline. The media in the loading card. A token, new or changed. A boolean property per part. A color
property. The `ul` and `li` of a collection. The menu of the menu action, which is the product's `nph-dropdown-menu`: the
card only places the trigger.

**Pending decisions for the design owner.**

- **D-1 — a long key or value in the section list.** Figma does not draw it. The text wraps with `overflow-wrap: anywhere`
  for now; the design owner decides whether it wraps or truncates.
- **D-2 — loading with media.** Figma draws the loading state without media, so no media is drawn while loading. The design owner decides
  whether the media place shows the `nph-image` in its own loading state or stays out.
- **D-3 — the width of the narrow container.** The side media moves to the top under `30rem` in the code, because Figma
  shows the wide case only. The design owner confirms the width or draws it.
- **D-4 — the focus contrast reading.** The accepted evidence measures the focus border over `color/background`;
  `design.md` now measures the 3:1 against the halo, with a known limit in the `Sistemas` brand in light. The code draws the
  border and the halo as the evidence says and changes no token; the design owner confirms the reading.

**Status.** Anatomy and behavior accepted by the design owner on 17/11/2026. D-1 to D-4 wait for the design owner and do not block
the pull request. API and semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P132 — `nph-timeline`: API and semantics

**Technical conflict.** The accepted documentation (frame `5237:3423`, page `1626:37`, root `5226:2261`, sets
`5216:304` and `5216:701`) draws a vertical list of events in order, each with a marker, a title, a meta line and an
optional description and action, linked by a connector line, in two types, three markers and six states, and leaves to
the code how the events are given, how the list gets its semantics and its name, who writes the words, how the connector
line is painted from the item over a piece that fixes its own color, where the focus goes when "Show more" goes away,
what is announced and when, how the list loads and shows nothing, and what happens with an input that does not fit. Four
limits of the platform and of the system shape the answer:

- the `ol`, its `li` and the `aria-current` of the current one have to live in one shadow root, so the events cannot be
  child elements that the timeline reads from outside;
- an `id` does not cross a shadow root, so a visible title that names the list cannot be pointed to by `aria-labelledby`
  from inside;
- `nph-separator` fixes its color at `color/border` on its own host and may not change, and the connector line of the
  item has to be another color, except on the pending item;
- the focus of the page has nowhere to go when the button it was on goes away, and the item has no focus in the contract.

**Decision.** `nph-timeline` is a Web Component with **open Shadow DOM** (P01). Anatomy only through semantic tokens:
the `timeline/*` ones of the accepted frame for every part, `border/width` for the thickness of the connector line, which
the line takes from `nph-separator`, and the text styles `text/label-md`, `text/label-md-strong`, `text/body-md` and
`text/caption`; **no token is created or changed**, and every `timeline/*` token is consumed. It has no `::part`, no color
property and no form association; its events are `nph-timeline-action` and `nph-timeline-more`, and its one slot is the one
named as the `id` of an item. What it rejects renders nothing and emits `console.error` only in development, once per
cause: the rule of P21. The names follow P64.

1. **One tag, `items` as a property (Q1).** The timeline is one tag. The events are `items`, a list of
   `{ id, title, description, who, when, datetime, status, marker, icon, avatar, typeLabel, action, actionDisabled }`,
   property only, in order. There is no child element `nph-timeline-item`: the list semantics need the `ol`, its `li`
   and `aria-current` in one shadow root, as the `steps` of `nph-stepper` (P117) and the `levels` of `nph-breadcrumb`
   (P109) are a property for the same reason. Rich content is a **slot named as the `id` of the item**, drawn below the
   text and the action, the way the panel slot of `nph-tabs` is named as its `value`; the timeline does not style it,
   and an item without `id` has no slot.

2. **The fields and the values of an item (Q2).** `type` is `process` or `history`, `process` by default, and reflects;
   it sets the marker an item takes when it names none, `circle` on the process and `dot` on the history, the
   `aria-current` rule and nothing else: the two types share one layout. `marker` is `dot`, `circle` or `avatar`.
   `status` is `neutral`, `completed`, `current`, `pending`, `error` or `warning`, `neutral` by default. **Only the circle
   has a status**: on a dot or an avatar it is ignored, and a warning says so once in development. The icon of a status is
   fixed, a `check` on completed, `circle-xmark` on error and `triangle-exclamation` on warning, `current` draws a center
   dot and `pending` no glyph, so `icon` is read on the neutral circle only. The avatar marker is an `nph-avatar` `sm`
   with the photo in `avatar` and no circle around it; with no photo it draws the person icon.

3. **The words come from the consumer (Q3).** The hidden state texts, `completed-label`, `current-label`, `error-label`
   and `warning-label`, the waiting word `pending-label`, which is visible, `loading-label`, `more-label`, `new-label`,
   `loaded-label`, `empty-heading` and `empty-description` are attributes of the host, **already localized**, as the
   texts of `nph-stepper` are: the piece writes no word of its own, and a text that is missing draws and warns once in
   development, because it may arrive after the first render. The one thing the code writes is the **middle dot** of the
   meta line, which is punctuation and not a string of translation. The order is who, then when; on a pending item the
   waiting word comes first, then the middle dot and who. The date is formatted by the product: `when` is the visible
   text, absolute and, if the product wants it, relative, and `datetime` is the value of its `time`; a `when` with no
   `datetime` is plain text and warns once.

4. **The connector line (Q4).** The line is an `nph-separator` vertical held by the item. Its thickness is `border/width`,
   which is the separator's. The color is painted by the CSS of the timeline: the item writes `timeline/connector-border`
   as the `background-color` of the separator it holds, and the **style of an outer tree wins over the `:host` of the
   separator**, so the separator changes nothing and gains no hook, as the card paints its divider (P130, item 10). The
   pending item writes nothing, so its line stays in `color/border`. The line sits at `inset-inline-start` of half the
   marker size, 12 px of 24, **a whole pixel with no `transform`**, because a percentage translate makes a half pixel and
   blurs a 1 px line (item 12 of the accepted decisions); it runs from the marker to the end of the item, a
   `timeline/connector-gap` from each, and the last item has none.

5. **"Show more" and the focus (Q5).** The timeline fetches nothing. `has-more` draws a ghost `nph-button` outside the
   `ol`, after it, aligned to the marker column, with the text of `more-label`. Activating it fires `nph-timeline-more`,
   with no detail, bubbling and composed. The product appends the earlier events at the end of `items` and sets
   `has-more` off on the last batch. While there is more, the button keeps the focus. On the last batch the button goes
   away and **the focus moves to the first new item**, a choice of Nephos, since without the button the focus has no
   destination and would fall to the `body`: the `li` takes `tabindex="-1"` only while it holds the focus and the attribute
   goes away on blur. The item has no focus in the contract and no focus token exists for it, so **no ring is drawn**
   (D-2). If the focus was not on the button, nothing moves. With the last batch and no new event, the focus goes to the
   last item.

6. **What is announced (Q6).** One region, `aria-live="polite"` with `aria-atomic`, outside the `ol`; the list itself is
   never a live region. `loaded-label`, with `{count}`, is announced when the list grows after the person activated "Show
   more", whether or not `live` is on. `new-label`, with `{count}`, is announced when the list grows with `live` on and
   the person asked for nothing. A non-breaking space alternates at the end, so the same text twice in a row still reads
   again. The first load, a shrink and a growth with `live` off announce nothing.

7. **Events (Q7).** `nph-timeline-action` fires when the person activates the action of an item, with
   `detail { index, id }`, the position from zero and the `id`, or `null` when it has none; it bubbles and is composed.
   `actionDisabled` puts only the button under the disabled opacity and fires nothing; the item keeps its marker, glyph,
   line and colors. `nph-timeline-more` is item 5. The click is also the native click. **There is no animation and no
   transition**, so there is nothing to reduce under `prefers-reduced-motion`.

8. **The name of the list (Q8).** `label` wins over the `aria-label` of the host, which is read by a property whose
   attribute is `aria-label`, since a property called `ariaLabel` is the native reflection. `labelledBy`, an **element and
   property only**, names the list by a visible title: it becomes the `ariaLabelledByElements` of the `ol`, because an id
   does not cross the shadow root, as the `controls` of `nph-button` is given (P121). Given with a
   `label`, the `labelledBy` wins, as the native `aria-labelledby` does over `aria-label`, and it names the list while
   it loads. A list with none of the three draws and warns once.

9. **Loading and empty (Q9).** `loading` sets `aria-busy="true"` on the `ol`, which holds one `li` with the hidden text of
   `loading-label`, written **outside** the hidden node, and the skeleton rows in a node with `aria-hidden`: an `nph-skeleton`
   `avatar-sm` and two lines each. **Three rows**: the contract gives no number (D-1). Loading replaces the items, even when
   there are some. With no items and not loading the timeline draws `nph-empty` with `empty-heading` and
   `empty-description` in place of the `ol`; with no `empty-heading` nothing is drawn and a warning says so once.

10. **`aria-current` (Q10).** `aria-current="step"` goes on the `li` of the current item of the **process type only**, and
    on one item: with more than one current item the first takes it and a warning says so. On the history type an item
    with the current status draws the current look, a center dot and a stronger title, with no `aria-current` (D-3). The
    marker and the line are `aria-hidden`; the status goes in the text, as a hidden text at the start of the title; the
    pending item says it is waiting by the visible word; the date is a `time`. The list has no role of its own: the APG has
    no timeline pattern, and the Feed pattern does not apply, because the list loads by a button and not on scroll.

11. **Invalid input (Q11, the rule of P21).** Draws nothing and emits `console.error` in development, once per cause: an
    `items` that is not a list, an item that is not an object or has no `title`, and a `status`, `marker` or `type`
    outside its list. Draws and emits `console.warn`, once per cause, because the texts may arrive after the first render:
    a list with no accessible name, a status with no text for it, a `when` with no `datetime`, `has-more` with no
    `more-label`, `live` with no `new-label`, a status on a dot or an avatar, more than one current item, a repeated `id`
    (the slot of the second one gets no content), a list that loads with no `loading-label`, and a list with no items and
    no `empty-heading`. An empty `items` is a mount.

12. **What the task does not change (Q12).** No token is created or changed; every `timeline/*` token is consumed,
    `border/width`, the pending color `color/border` and the thickness come from `nph-separator`, and the tokens that point
    straight to the core keep the decision recorded with the tokens. `nph-separator`, `nph-icon`, `nph-avatar`,
    `nph-button`, `nph-skeleton` and `nph-empty` change nothing: the timeline uses them and sets on them, from outside,
    only the color of the line.

**Known limits.**

- The code draws three skeleton rows; Figma draws an avatar and a line with no number (D-1).
- The first new item that takes the focus on the last batch of "Show more" draws no ring (D-2).
- On the history an item with the current status draws the current look and no `aria-current` (D-3).
- The line sits on a whole pixel, so its center falls half a pixel off the center of the marker column: the price of a
  sharp 1 px line (item 12 of the accepted decisions).
- The outline of the error and warning circles stays below 3:1 against the background in light; the icon carries the
  meaning. The description of those two tokens in Figma is a foundation task.
- Two items with the same `id` share one slot name, and the second one gets no content.
- The list takes the width of where it lives and has no scroll of its own.

**Source.** Documentation frame `5237:3423` (page `1626:37`), root `5226:2261`, appendix `5240:5360` and sets `5216:304` and
`5216:701` of the Figma file `DS-IA-NEPHOS 5.0`, accepted by the design owner on 17/11/2026, with the 16 items of its test
round answered as recommended; the evidence of the `figma-docs-accepted` gate of DSA-89, which carries the contract
converted to text. The names and values of the API, `items` as a property, the slot named as the `id`, the texts as
attributes of the host, the paint of the line from the item, the focus of the last batch, the announcements, the number of
skeleton rows and the way the list is named are a technical proposal of this implementation.

**Effects on other pieces.** None. `nph-separator`, `nph-icon`, `nph-avatar`, `nph-button`, `nph-skeleton`, `nph-empty` and
`nph-stepper` do not change; the timeline only uses the first six.

**Out of scope.** A child element for the item. A hover, a click or a focus of the item. A role feed and a load on scroll.
An animation of the arrival of events. A change of `nph-separator` or a hook of color on it. A token, new or changed. A color
property. The fetch of the earlier events, which is the product's. The formatting of the date, which is the product's. A
history in columns, which is `nph-table`. A vertical stepper, which is `nph-stepper`.

**Pending decisions for the design owner.**

- **D-1 — the number of rows of the loading state.** Figma shows an avatar `sm` and a line, with no number of rows. The code
  draws three rows, an avatar and two lines each. The design owner decides whether Figma shows another number, or lines of
  other widths.
- **D-2 — the look of the item that takes the focus.** On the last batch of "Show more" the button goes away and the focus
  moves to the first new item, as the accepted behavior asks. The contract gives the item no focus and no focus token
  exists for it, so the code draws no ring on that `li`. The design owner decides whether a visible mark is wanted and
  which one.
- **D-3 — the current status on the history.** The contract denies `aria-current` on the history type but does not say how
  an item with the current status looks there. The code draws the current look with no `aria-current`. **Confirmed by
  Indiane on 23/11/2026 (DSA-89, D-3).**

**Status.** Anatomy and behavior accepted by the design owner on 17/11/2026. D-1 to D-3 of DSA-89 are answered: D-3 on 23/11/2026
and D-1 and D-2 on 26/11/2026. API and semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P133 — `nph-date-picker` and `nph-calendar`: API and semantics

**Technical conflict.** The accepted documentation (frame `6673:62837`, page `1364:2`, root `6662:55010`, sets `6666:32`,
`6662:56378` and the grid `4015:28204`) draws a date field with a calendar in two modes, a single date and a range, and a date
grid that the scheduler mini month will reuse. It leaves to the code how the date is given and read, how a field that holds the
text and a button is named by the `nph-field`, how the two months of a range move, how the panel finds its place, how the
shortcuts are written, how a typed date is checked and what the grid fires. Five limits of the platform and of the system shape
the answer:

- the `nph-field` names and describes **one** control (P83), and the control row of the date picker holds an `nph-input` and an
  icon-only button, side by side;
- the month names, the weekday names and the order of day, month and year belong to the language, and `Intl` knows them;
  `Intl` does not know on which day the week starts;
- a date is a calendar day, and a `Date` carries an instant and a time zone, so a day crosses a change of the clock or a time
  zone wrong;
- the `nph-option` is written only as a child of the list that owns it, and the shortcut list of the date picker is not an
  `nph-select`;
- `npm run test:package` counts one `customElements.define` per component folder, and the date picker needs a second element
  that is not a component.

**Decision.** Two Web Components with **open Shadow DOM** (P01): `nph-date-picker`, in `src/components/nph-date-picker/`,
and `nph-calendar`, in `src/components/nph-calendar/`. Every measure and color comes from the semantic tokens and the nine
component tokens of the task (`calendar/*` and `date-picker/*`); **no token is created or changed**. They have no `::part` and no
color property. What they reject renders nothing and emits `console.error` only in development, once per cause: the rule of
P21. The names follow P64.

1. **Two elements (Q1).** `nph-calendar` is its own exported element, the owner of the date grid, with its sheet: the header
   (arrows and title), the weekday row, six week rows, the month view and the year view. `mode` is `single` or `range`, `size`
   `default` or `large`, and `months` is `1` or `2`: the two consecutive months of a range are one element, so the arrow keys
   cross from the last day of the left month to the first day of the right month, the two months move together and the title of
   either month opens the month or the year view in both columns (P135, which replaces "the month whose title was chosen gives
   way to the view"). The `nph-scheduler` keeps its own grid; replacing it with this
   one, its day radius and its day focus are an adjustment task of the scheduler after this one (DSA-77 D-1, item 7 of the
   acceptance). `nph-date-picker` composes the field, the calendar button, the panel, the shortcuts and the footer.

2. **A date is the text `YYYY-MM-DD` (Q2).** The properties `value` (single), `start` and `end` (range), `min`, `max`, `month`
   (`YYYY-MM` or any day of it) and `now` (the date of today, for tests and stories; absent, the clock of the machine) are text,
   the same format as the `nph-scheduler`, so no time zone and no `new Date(string)` is in the way. A date that does not exist
   (`2026-02-30`) draws nothing and says so in development. The logic works on whole days counted in UTC (`nph-calendar.logic.ts`).
   The date picker is **form-associated**: `name` puts the date of a single picker in the form data; `start-name` and `end-name`
   put the two dates of a range; `required` makes an empty picker `valueMissing`, and a typed text that is not a date makes it
   `badInput`; `form.reset()` brings back the `value`, `start` and `end` attributes.

3. **The control row is an internal element (Q3).** The `nph-field` writes `label`, `description`, `invalid`, `required` and
   `disabled` on ONE custom element that takes the contract. The row is `nph-date-picker-control`, defined in
   `nph-date-picker-control.ts` and drawn by the date picker, which takes that contract in the place of its `nph-input` and hands
   it on: the input gets the name (the label of the field), the description (the hint or the error sentence) and the state; the
   calendar button keeps its own name, its tooltip, and fades with `disabled`. It is **not public**: no folder, no `exports`
   entry, no sheet; the manifest drops it because its path is not `src/components/<tag>/<tag>.ts`, and `@internal` and `@ignore`
   say it in the source. `scripts/test-package.mjs` lists it in `INTERNAL_ELEMENTS`, so the count of definitions still catches a
   second element that is not on the list. Alternatives discarded: a second slot child in the field, which makes the field warn
   about more than one control and stacks the two; placing the button over the field with a measured offset, which breaks when
   the label wraps; writing a field of its own inside the date picker, which repeats the label, the message line and the error.

4. **Every text comes from the consumer; the names come from `Intl` (Q4).** `labels` is one object with every text the piece
   writes, already localized (the piece writes no word of its own). An object with no key at all draws nothing and says so, because the
   data comes by the property; a key missing from an object that has others renders anyway and says which keys, once.
   The names of the months and of the weekdays, the title of a month and the full name of a day come from `Intl.DateTimeFormat`
   in the language of the nearest `lang`, as the scheduler reads it. The text of the field is written in the order of that
   language, two digits for the day and the month, four for the year and the slash as the separator (`10/20/2026` in `en`,
   `20/10/2026` in `pt-BR` and `es`); the hint in `labels` says the same in words. `week-start` is `sunday` (default) or
   `monday` (DSA-77 decision 8).

5. **A typed date (Q5, D-4).** No mask (DSA-16 D1). The text is read when the person leaves the field, or clears it: day and
   month with or without a leading zero, a four-digit year, the slash. One message at a time, in this order: empty (an error
   only when the field is `required`), invalid, outside the limit (it cites the min, the max or both), unavailable by rule, an
   End before the Start. The message goes through the `nph-field` (`status/error-text`, the border `status/error`, no icon);
   a date with a problem is not committed, the value it replaces stays, and the field keeps what was typed. A typed End before
   the Start does not reorder; only a pick in the panel does. A Start typed after the End gets the same message on the Start field. A click in the field is not a click outside, and typing with the
   panel open moves the panel to the date once it is valid. A message the screen owns (`error`, `start-error`, `end-error`) is
   shown when the piece has none of its own.

6. **The panel (Q6).** A surface of its own, not an `nph-popover`: its widths stop at 400 and the range is 762. It is a
   `popover="manual"`, so it lives in the top layer, as the select list and the popover. It opens `date-picker/panel-offset`
   below the control row, aligned to its start, flips above with the same gap when it does not fit and the room above is larger,
   and, when neither fits, keeps the larger side and shrinks with an inner scroll. It follows the field on scroll and resize.
   Esc closes it without change and gives the focus back to the calendar button (the End button of a range); a press outside
   closes it like Cancel and leaves the focus where the person put it; the button again toggles it; **Tab after the last item
   closes it like Cancel and gives the focus back to the button**, so the panel is not a trap and a period counts only on Apply.
   In the month or year view the first Esc goes back to the days. A panel opened by the markup (`open` on the first render) draws
   and takes no focus, because nothing the person did asked for it; opened later, the focus goes to the date of the field, or
   to today, or to the nearest allowed day when today is outside the limit (item 9 of the acceptance). It enters with opacity and
   a 4 px slide and leaves with the exit role; with reduced motion, opacity only (DSA-29 D2).

7. **The range (Q7, D-5 to D-11).** The shortcuts are seven `nph-option` in a `listbox` that the date picker owns: one Tab stop,
   the arrows move the active option (it takes the hover look), Enter and Space choose; the options keep their own roles (the
   list needs no `NPH_OPTION_CHANGED`). The period of each one is the one of D-6, cut by the min and the max, and a shortcut
   with no allowed day is disabled. Choosing one fills the band and waits for Apply; `Custom` changes nothing and moves the
   focus to the grid; picking days by hand marks `Custom`, or the shortcut whose period is the same. Clear empties the selection
   in the panel and the shortcut mark at once and stays open; the fields change only on Apply, a pick and a shortcut included, and
   Cancel brings the previous period back (D-8). A third pick starts over; one day is a valid period; Apply stays enabled, applies an empty period when
   nothing is chosen and one day when only the Start is (D-10). The period is announced in a live region (`labels.period`).
   The panel switches to one month with the shortcuts on top when the viewport does not fit the panel of the size in use plus the
   page margin (D-7): the shortcut column (`date-picker/shortcuts-width`, D-12), two grids and the border, plus
   `space/container-padding` on each side (D-14). The period of each shortcut and when one is disabled are the ones of P135
   (D-6): Last 7 days and Last 30 days end yesterday, and a shortcut with a day outside the min or the max is disabled, except
   This month. The text above that cuts a shortcut by the limit is superseded by it.

8. **The grid (Q8, D-1 to D-3, D-9, D-11).** Six week rows always, filled with days of the previous and the next month; a day
   outside the month can be picked, and in a single date the month moves to it. The weekday names use `text/label-sm`. A day
   outside the min or the max is a disabled `button` under `state/disabled-opacity`, out of the Tab order; a date unavailable
   by rule is a `button` with `aria-disabled`, no opacity, focusable, never chosen (item 9). Each grid is one Tab stop (the
   chosen date, then today, then the first allowed day), the arrows cross between the two grids, Page Up and Page Down move
   the months and Shift the year, Home and End the week. The title of a month opens the month view in its place, the year title
   of that view opens a block of twelve years that starts at the decade, a year picked opens its months and a month picked opens
   its days; the arrows move one year and twelve years; a month or a year is disabled only when none of its days is allowed. The
   month and year views are as high as the day view and keep the width of the panel (P135, D-2; "their drawn size, centered" is
   superseded). The band behind the Start and the End
   and the fill of the middle run straight across the turn of the week, as a pseudo-element of the cell. Events: `nph-pick`
   (`detail: { date, start, end }`) when the person picks and `nph-month-change` (`detail: { month }`) when the person moves the
   months; both bubble and are composed; code that sets a property fires nothing.

9. **The events of the date picker (Q9).** One event, `change`, on the host: when a date is applied or a typed date is
   committed (single), or the period is applied or a typed field is committed (range). The `input` and `change` of the inner text
   and the `nph-pick` of the grid never leave the piece. `open` reflects, and opening and closing fire nothing.

10. **No property to choose what the evidence fixes (Q10).** There is no property for the first day other than `week-start`, for
    the format of the text, for the shortcuts (the seven are fixed in v1; the product cannot pass its own) or for the months
    shown by the date picker (the range shows two, or one when narrow).

**Rules of the first version (superseded in part by P135).** The design owner answered D-1 to D-11 on 18/11/2026, as
recommended. D-1, D-3, D-4, D-7, D-8 and D-11 stand as written below; D-2, D-5, D-6, D-9 and D-10 were changed by P135. The
list is kept as the record of what the first version did, for each one, following the column "Until the design owner answers"
of the task: **D-1** six rows; **D-2** the month and year
views at their drawn size, the panel shrinking with the open view, a year opens its months and a month opens its days; **D-3**
`text/label-sm` on the weekday names; **D-4** the typed-date rules of item 5; **D-5** both arrows on each month, the two months
move together, the Start month on the left, the focus on the Start day; **D-6** the periods of item 7; **D-7** the switch by the
width available; **D-8** Clear; **D-9** the ladder of item 8, with the year title icon as drawn (`chevron-up`); **D-10** the
selection cycle; **D-11** a day outside the month is picked, one Tab stop per grid, the arrows cross, only the End filled opens
on the End.

**Out of scope.** A month-only, year-only, week, quarter or time picker. Replacing the scheduler grid. A token, new or changed.
A radius semantic for floating layers. Shortcuts of the product. A mask. A read-only state. Locale-aware parsing beyond the order
of day, month and year and the slash.

**Pending decisions for the design owner.** D-1 to D-11 were answered on 18/11/2026 (P135). The code added three: D-13 was
confirmed on 23/11/2026 and D-14 answered on 26/11/2026, and D-12 was decided on 29/11/2026:

- **D-12 — measures with no token.** *(Decided by the design owner on 29/11/2026, DSA-90, and applied in DSA-130.)* The shortcut
  column is 192 wide, the header 40 high and the month and year cell 84 wide in Figma. They got five tokens:
  `date-picker/shortcuts-width` (192), `calendar/header-height` (40) and `calendar/header-height-large` (44),
  `calendar/period-cell-height` (36) and `calendar/period-cell-height-large` (44). The width of the month and year cell has no
  token: it is a third of the week row (84 on default). No measure changed.
- **D-13 — a typed Start or End with the panel closed.** The evidence says how typing works with the panel open and what Apply
  does; it says nothing about the panel closed. The code commits each field when the person leaves it, so a Start without an End
  can stay, and fires `change` for each. **Confirmed by Indiane on 23/11/2026 (DSA-90, D-13).**
- **D-14 — the page margin of D-7.** The narrow switch needs a margin around the panel; the code uses `space/container-padding` on
  each side of the viewport. **Answered by Indiane on 26/11/2026 (DSA-90, D-14, option 3):** the margin follows the breakpoint,
  `layout/margin-compact` below 768 and `layout/margin-default` from 768, as `nph-toast-region`; it is not in the code yet.

**Status.** Anatomy and behavior accepted by the design owner on 17/11/2026. D-1 to D-11 were answered on 18/11/2026 (P135);
D-13 was confirmed on 23/11/2026, D-14 answered on 26/11/2026 and D-12 decided on 29/11/2026. API and semantics are reviewed in the pull request that
brings them; the merge is the approval.

---

## P134 — `nph-rich-option` and the rich option: API and semantics

**Technical conflict.** The accepted documentation (frame `6935:11785`, page `4128:26259`, root `6910:6824`, sets `6910:6828` and
`6910:7093`) draws two pieces of one idea: a form choice with a title and a description where the whole card checks the option,
and the same rich look, with a description below the label, as the option of the `nph-select` and `nph-combobox` list. It leaves to
the code who holds the role and the focus of the card, how the card gets its control, its state and its form value, how a group
of radio cards forms one group, how the card learns it is invalid, whether the width is fixed or shrinks, what turns the rich look
of the option on, how the list tells the option that the active option came from the keyboard, how the description reaches the
screen reader while the focus stays on the field, and what happens with an input that does not fit. Five limits of the platform and
of the system shape the answer:

- the three controls of the card, `nph-checkbox`, `nph-radio` and `nph-switch`, have no `::part` and no property that hides their
  own focus ring, and Figma draws the focus around the whole card and none on the control;
- an `id` does not cross a shadow root, so a title and a second line cannot name and describe the card by `aria-labelledby` and
  `aria-describedby` from inside;
- the `nph-radio` forms its group by `name` in the same root, and the radio that the card draws is in the shadow root of each card,
  so it cannot be the group of the cards;
- the `nph-field` reads its role from the **class** of its children, and one class cannot be a `radiogroup` option and a `group`
  option at once;
- the list, not the option, knows whether the active option got there by the keyboard or by the pointer.

**Decision.** `nph-rich-option` is a Web Component with **open Shadow DOM** (P01), form-associated, with the `rich-option/*`
tokens, `layout/rich-option-width` and `text/label-md` and `text/caption`; **no token is created or changed**, and every
`rich-option/*` token is consumed. The rich option is the `nph-option` (P91) with the
`select/option-*` tokens, in a file of its own, `nph-option.rich.css`, so the plain option does not move; every `select/option-*`
token is consumed. Neither has a `::part`, a color property or a slot. What they reject renders nothing and emits `console.error`
only in development, once per cause: the rule of P21. The names follow P64.

1. **Who holds the role and the focus: the card (Q1).** The host IS the control, as the host of `nph-radio` is (P82): its role is
   `checkbox`, `radio` or `switch`, with `aria-checked` and `aria-disabled` set through `ElementInternals`, and it takes the focus
   itself. The control drawn at its start is an `nph-checkbox`, `nph-radio` or `nph-switch` at the default size, `inert` and
   `aria-hidden`, a visual indicator of the state of the card, as the box of `nph-option` is (P92, P96). The other path, the real
   control inside holding the focus with the card drawing `:focus-within`, needs a way to hide the ring of the control, which the
   three controls do not have; adding it would change three finished pieces for a look that does not change. A click on the card
   reaches the host, because an `inert` element takes no pointer, so the whole card is the click area.

2. **The API of the card (Q2).** `control` is `checkbox` (default), `radio` or `switch` and reflects. `checked` is the current
   state and does not reflect; the `checked` attribute is the initial state and the one `form.reset()` returns to, and moves the
   current state only while the card is not dirty, the rule of the native controls and of P81 and P82. `name` and `value` reflect,
   `value` is `on` by default. `text` is the title, a property and not a slot, as the `text` of the three controls is, and it is
   the accessible name; it wraps. `description` is the second line, empty turns it off. `icon` is a core name of `nph-icon`, drawn
   `light` after the control, empty turns it off. `shortcut` is the keys separated by spaces, each in an `nph-kbd`, empty turns it
   off. `keyShortcuts` is the `aria-keyshortcuts` value. `invalid` and `disabled` reflect. The events are the native `input`
   (bubbles, composed) and then `change` (bubbles), only when the person checks or toggles the card.

3. **The group of radio cards (Q3).** The group is not an element: cards with `control="radio"` and the same non-empty `name`, in
   the same root and with the same form owner, are one group, as in `nph-radio`. Checking one unchecks the others, from the person or
   from code; one Tab stop per group, on the checked card or, with none checked, on the first that responds; the arrow keys move
   the focus to the next or previous card that responds, wrapping, and check it; Space checks the focused one. Enter follows the
   control the card holds: it checks nothing on a checkbox or radio card, as `nph-checkbox` and `nph-radio` do, and toggles a
   switch card, as `nph-switch` does. The accepted table also says Enter "submits the form, if there is one"; the two controls the
   card follows do not submit, so the card does not either, and this is a declared difference from that table. The group settles when a card leaves, changes `name` or changes `control`. A checkbox card and a switch card are one Tab
   stop each, Space toggles, the arrows do nothing. A radio card with no `name` is a group of one and warns nothing.

4. **The form (Q4).** The card is form-associated. A checked checkbox or radio card enters the `FormData` as `name=value`; `reset`,
   a disabled `<fieldset>` and the restoration of the history work as in the native controls. The card with a switch submits
   nothing, as `nph-switch` is not a form member: a choice that goes with a submission is a checkbox.

5. **The name and the description (Q5).** The title is the name of the control and the second line its description, both written
   through `ElementInternals` (`ariaLabel` and `ariaDescription`), because an id does not cross the shadow root; the second line,
   the icon and the shortcut are `aria-hidden`. The shortcut draws a hint and binds no key (D-2): `keyShortcuts` becomes
   `ariaKeyShortcuts` only when it is filled in, and a disabled card announces none.

6. **The states and the outline (Q6, D-1).** The outline is the stroke inside the card and takes no room: an `outline` of
   `rich-option/border-width` with a negative offset of the same width, which follows the corner. The precedence is error, then
   focus, then rest, and disabled wins over all (T11). Hover is a layer under the content, `rich-option/background-hover` at
   `rich-option/background-hover-opacity`, and only the layer takes the opacity; it never changes the outline, so error with hover keeps
   the error outline and focus with hover keeps the focus outline and the halo. The hover layer sits inside `@media (hover: hover)`,
   and a disabled card takes none. The focus is the outline in `rich-option/focus-border` and a halo outside the card of
   `rich-option/focus-ring-width` in `rich-option/focus-halo`, in `rich-option/focus-halo-error` when the card is invalid; it shows
   only for the keyboard. The focused card sits over its neighbors. `invalid` is visual only: `aria-invalid` is not supported on the
   `radio` and `switch` roles, and the written message belongs to the `nph-field` of the group.

7. **The width (Q7).** `layout/rich-option-width` with `max-inline-size: 100%`: a maximum width that shrinks with its container, so
   on a narrow screen a group stacks in one column.

8. **The control hover (Q8, item 15).** The control inside is `inert`, so it takes no hover from outside and the card passes none:
   the known limit of DSA-45 D-3, until the box, the circle and the track get an API.

9. **The card in the field (Q9).** `static nphFieldRole = 'option'`: the field writes only `invalid` and `disabled`, and wraps the
   cards in a `group`. A group of radio cards inside the field is read as a `group` and not as a `radiogroup`, a known limit
   (see below); the cards still have the `radio` role, the arrow keys and the one Tab stop of the group.

10. **What turns the rich look of the option on (Q10).** The boolean attribute `rich` on `nph-option`, which reflects, and `description`
    for the text below the label. `rich` with no description is valid; a `description` without `rich` is not drawn. It is a choice of
    the option and not of the list, so one list holds both looks: the create row of `nph-combobox` is a plain option (DSA-46 D-1) and
    keeps today's look. In the `nph-combobox` and `nph-multi-combobox` data an entry may carry `rich` and `description`; an entry
    whose `rich` is not a boolean or whose `description` is not text is left out with one `console.error`.

11. **The rich option (Q11).** The hover and the active option are a layer under the content at `select/option-background-hover-opacity`;
    the selected option has no background, whatever the marker, and keeps the check or the checked box (a declared deviation from
    DSA-29 D8 and D-3, only for the rich option); the disabled option is the whole option at `select/option-disabled-opacity`, its
    secondary text and description in `select/option-foreground`, and with `marker=checkbox` the box stays at its default; the
    description is `text/caption` and wraps; the label is cut with an ellipsis on its line (DSA-29 D3).

12. **Keyboard or pointer (Q12).** The option gets one more property written by the list, `keyboard`, as `selected` and `active`
    are: it is not reflected and shows as the state `:state(keyboard)`. Only the rich option that is `active` and `keyboard` draws
    the 1 px focus border outside it, `select/option-focus-border`, and the 4 px halo outside that border, `select/option-focus-halo`,
    the pattern of the `nph-dropdown-menu` items, and it sits over its neighbors with `z-index`. The `nph-select`, the `nph-combobox` and the
    `nph-multi-combobox` keep "the last input was the keyboard": a key press sets it, a real pointer move or a click clears it, and a
    pointer position the browser repeats after the list scrolled under a parked pointer is not a move (`pointerMoved`, compared by
    coordinates). The plain option ignores `keyboard`: no ring, and the full `color/accent` it has.

13. **The description of the option for the screen reader (Q13).** The list points to the active option from the field with
    `aria-activedescendant`, and the option is the host with its role through `ElementInternals`; the description is its `ariaDescription`,
    and the line that draws it is `aria-hidden`, so the name stays the label and the secondary text.

14. **The halo at the edge of the list (Q14).** The scroll box of the list keeps its `overflow-y: auto`, so it clips the outer pixel of
    the halo at the edge, as Figma's list clips its content with the same padding. The clip stays.

15. **Invalid input (Q15, the rule of P21).** The card draws nothing and emits `console.error` in development, once per cause and
    accumulating: a `control` outside the three, an `icon` outside the core, a `shortcut` with the `switch`, and no `text`. The option
    keeps the errors of P91; `rich` and `description` add none.

16. **A change outside the piece (Q16).** `nph-radio` does not run its composition check on a radio that is `inert`: that radio is a
    visual indicator inside another piece and not a group, so the card does not log the warning "without name" for the radio it draws.
    It amends P82 in one line, with a regression test.

17. **What the task does not change (Q17).** No token is created or changed, and `focus/halo-error` gets no dark value (item 13). The look of
    the plain option of the `nph-select` and `nph-combobox` does not change: the selected background with `marker=check`, the full
    hover, no focus border and the radius stay, and a test proves it with the keyboard state on. The option gets no shortcut: the shortcuts
    stay in the combobox footer (DSA-46 D-2). `nph-field`, `nph-checkbox` and `nph-switch` change nothing.

**Known limits.**

- A group of radio cards inside `nph-field` is read as a `group` and not as a `radiogroup`, because the field reads `nphFieldRole`
  from the class and the class is `option`; letting the field read the role of the instance is a follow-up, not part of this task.
- Enter does not submit the form around a checkbox or radio card (see item 3); the accepted table lists a submit.
- The description of the option and of the card reaches the screen reader through `aria-description` by `ElementInternals`, proved
  in Chromium only.
- The control inside the card shows no hover on card hover (DSA-45 D-3).
- The card has no `forced-colors` or right-to-left treatment; the arrow keys are physical.
- In light mode of the default brand, `focus/border` measured 2.92:1 against the halo, as `design.md` recorded; since DSA-92 it is 4.26:1 and the limit is gone.
- The outer pixel of the halo of the rich option is clipped at the edge of the list.
- The piece owns the `tabindex` of the host: a `tabindex` the consumer writes is replaced.

**Source.** Documentation frame `6935:11785` (page `4128:26259`), root `6910:6824`, appendix `6935:12295` and sets `6910:6828` and `6910:7093`
of the Figma file `DS-IA-NEPHOS 5.0`, accepted by the design owner on 18/11/2026, with the 17 items of its approval answered as recommended
and D-1 to D-3 answered after a preview in light and dark; the evidence of the `figma-docs-accepted` gate of DSA-91, which carries the contract
converted to text. The names and values of the API, the path of the card holding the role, the `rich` attribute, the `keyboard` property,
the description through the internals and the width that shrinks are a technical proposal of this implementation.

**Effects on other pieces.** `nph-option` gains `rich`, `description` and `keyboard`, and a CSS file for the rich look; `nph-select`,
`nph-combobox` and `nph-multi-combobox` keep the last input and write `keyboard`, and the combobox data gain `rich` and `description`;
`nph-radio` skips its composition check when inert. The sheets of `nph-option`, `nph-select`, `nph-combobox`, `nph-multi-combobox` and `nph-radio`, and the option API of the `nph-select` Docs page, say so. The
other pieces do not change.

**Out of scope.** The look of the plain option (a task of its own of the select, with the same focus pattern, items 9 to 11). A dark value of
`focus/halo-error`. A shortcut on the option. A slot for the title. The bound shortcut key. A hover on the control from the card. The
role of the instance in `nph-field`. A token, new or changed.

**Pending decisions for the design owner.**

- **D-4 — the alignment of the icon on the card.** The anatomy says the parts are aligned to the top and the control to the first line of
  the title; it does not say where the 20 px icon sits. The provisional rule: the icon is centered on the first line of the title, with the
  same lowering as the title (the touch area of the control is 24 and the line is 20). If the icon should sit flush at the top with the
  control, the design owner decides. It does not block the pull request.

**Status.** Anatomy and behavior accepted by the design owner on 18/11/2026. D-4 waits for the design owner and does not block the pull
request. API and semantics are reviewed in the pull request that brings them; the merge is the approval.

---

## P131 — Browser tests of the Azure pipeline in a private network namespace

**Technical conflict.** The Test stage failed on most pull requests from 16/11/2026, in agents of both
families (`myagent*` and `ic-lv-az-*`), and P106 did not stop it. In the builds 632342, 630749 and
624535 the shard failed in all three attempts. Each failed log holds hundreds to thousands of
`net::ERR_NETWORK_CHANGED` (11 040 in build 632546), in bursts every 15 to 60 seconds, while Vite
logged `200 OK` for the same files; a shard takes one to two and a half minutes, so a rerun meets the next
burst. The agents are not containers, but they run Docker for other jobs: on the host, `docker0`, a
dozen `br-*` bridges and dozens of `veth*` interfaces appear and disappear (probe of build 632787).
Chromium on Linux drops every request in flight, localhost included, when an address or an interface of
its network namespace changes (P106), and no switch turns that off.

**Decision.**

- The browser tests run in a private network namespace with only the loopback interface:
  `node scripts/in-private-netns.mjs <command>` runs the command under
  `unshare --user --map-root-user --net`, brings `lo` up and runs it. It wraps `npm test` in each shard of
  the `Component tests (Chromium)` step and `npm run test:package` in the Build stage. The browser
  installation stays outside.
- Where the namespace cannot be created (macOS, an agent without unprivileged user namespaces) the command
  runs as it is and the log carries an Azure warning. Nothing locally changes: the script is only called by the
  pipeline.
- The browser tests get 30 s per test (`testTimeout` in the two projects of `vitest.config.ts`) instead of the
  15 s that browser mode gives by default. The sleeps of `nph-tooltip.test.ts` that must outlast a few
  round trips to the browser (`WIDE_EXIT`, the `vi.waitFor` windows, and the hover wait of "a mouse hover
  opens it after motion/hover-delay, not before") are widened the same way. No test is skipped or
  loosened in what it asserts: the lower bound of that test is now the widened wait.
- P106 stays as it is, for a failure the namespace does not prevent. The step also records the link and
  address changes of the host with `ip monitor` and prints them at the end, to show what the
  namespace kept away from Chromium.

**Reason.** Chromium only watches the network of its own namespace, and the tests talk to Vite through
`localhost` only. The change attacks the cause, the host network, instead of the window in which it hurts:
the exposed requests (`optimizeDeps`), the number of shards or workers (P102, #142), the server host or the
timeouts do not change what the host does, and the code of Chromium has no switch for it. The probe of build
632787 showed that an agent allows the namespace and serves `localhost` inside it; build 632866 ran green
with 866 host network events recorded during the run and no `net::ERR_NETWORK_CHANGED`.

**Impact.** Only `azure-pipelines.yml` and `scripts/in-private-netns.mjs`. No component, token or test changes.
A test that needs the network beyond the loopback would fail in the namespace; none does today (the URLs in the
tests are strings checked by the code, not requests).

**Second cause.** With the network fixed, the runs that still failed (builds 632933, 632987 and 633071,
agents `myagent-11`, `-13` and `-19`) had no `net::ERR_NETWORK_CHANGED` and failed on the load of the shared
host, 13 to 35 on 8 cores before the job began: documentation stories of `nph-scheduler`, `nph-data-table` and
`nph-multi-combobox` over the 15 s budget (`nph-data-table.docs.stories` takes 5 s at load 1 and 11 s at
load 15), a `click` of `nph-sidebar.test.ts` that waited the whole 15 s, and two sleeps of `nph-tooltip.test.ts`
shorter than a few browser round trips. That is why the budgets above are raised. The load itself stays an
infrastructure decision (a dedicated pool or fewer agents per host), and fewer workers or shards are not
changed: they only shrink our own share of a load that comes from other jobs (#142).

**Declared risk.** The fix is for the network. A documentation story can still exceed its budget when the
shared host passes a load of 20 on 8 cores, and the Test stage then fails on a timeout and not on the code. The
two runs on the final head show it: build 633808 (agent `myagent-20`, load 20 to 12) was green with the
shard in 231 s, and build 633823 (agent `ic-lv-az-ag03-lv`, load 21 to 33) failed only because
`nph-data-table.docs.stories` timed out at 30 s, with the shard in 791 s and no `net::ERR_NETWORK_CHANGED` in
either. The merge was authorized as the network fix; a rerun of the stage is the answer for such a failure
until the load of the pool is treated.

**Amendment of 08/12/2026 (proposal, PR #317).** *Conflict:* the declared risk above now fails the Test stage
on most runs. `nph-scheduler.docs.stories` > Documentation, the slowest story (16.7 s locally at load 13, the
next one 12.1 s), timed out at 30 s in build 654708 (load 80 to 22 on 8 cores) and again in build 654782 (load
20 to 34), with every other file green. *Proposal:* the `storybook` project of `vitest.config.ts` gets 60 s per
test; the `unit` and `behaviors` projects keep 30 s. A story renders and runs the accessibility check only, so
a longer budget hides no wrong assertion; a story that hangs still fails, after 60 s. The Test job limit of
`azure-pipelines.yml` goes from 30 to 60 minutes in the same PR, because its steps in series passed 30 minutes
on a loaded agent. The load of the pool stays out of scope. *Review:* in PR #317; the merge is the approval.

**Out of scope.** The load of the shared host.

**Status.** Not a component decision. Reviewed in the pull request that brings it; the merge is the approval.

---

## P135 — `nph-date-picker` and `nph-calendar`: the answers of 18/11/2026

**Technical conflict.** P133 shipped the date picker with a provisional rule for the eleven questions the documentation left open
(D-1 to D-11). The design owner answered them on 18/11/2026, all as recommended by the market research, and Figma draws the
answers (page `1364:2`; the evidence of the `design-decision` gate of DSA-96). Five of the answers and one measure change what
P133 does: the month and year views (D-2), the arrows of the range (D-5), the shortcuts (D-6), the year title icon and the views
in the range (D-9), a period across an unavailable day (D-10) and the header of the large grid. A period across an unavailable day
is the one that needs a new public property, and a limit of the grid that P133 never had to meet: the window of the End depends
on the rule `unavailable`, which may be a function that is called for any date.

**Decision.** The code of DSA-96 follows the answers. **No token is created or changed**: the large header and the cell height
are `control/height-large` and `control/height-default`, which exist. The rules of P133 that these answers replace are named
below; every other rule of P133 stands.

1. **The month and year views at the height of the day view (D-2).** A cell is as high as the day of the size
   (`control/height-default` or `control/height-large`) and a third of the week row wide. The view has the height and the width of
   the day view: the first of the four rows is one cell high and each of the other three is two cells high with its cell at the
   bottom, so the gap between rows is one cell, like the six week rows of the days. The panel keeps its size when the view
   changes and the arrows stay where they are. It replaces "the month and year views keep their drawn size, centered" of item 8.
2. **One arrow on each outer edge of the range (D-5).** With `months` 2, Previous month is only on the first month and Next month
   only on the last. The other arrow keeps its space, so each title stays centered on its grid, and is hidden with `visibility`,
   which takes it out of sight, of the Tab order and of the accessibility tree at once; the element count of the header does not
   change. The two months move together, one month per click. The accepted range panels (`6662:55039` and `6662:55042`) already
   draw it, and the D-5 row of DSA-90 described them wrongly.
3. **Shortcuts without today, off outside the limits (D-6).** Last 7 days and Last 30 days are the whole days up to yesterday.
   A shortcut with any day outside the min or the max is disabled, with the disabled look of `nph-option` as it is, and the
   keys skip it; a disabled shortcut is never matched. This month is the exception: the max cuts it (with the max on today it
   would always be disabled). It is disabled when no day of it is allowed. The shortcut list keeps the rest of P133 item 7.
4. **`chevron-down` on the year title, and both columns together in a range (D-9).** The year title takes `chevron-down`, as the
   month title. With `months` 2, the title of either month opens the month view in both columns, two consecutive years, or the
   year view in both columns, two consecutive blocks of twelve years. The first column is anchored on the first month shown
   (its year, or the block of twelve that starts at the decade of that year), so no month on screen is lost. A month chosen
   in either column comes back on the left, with the next month on the right; a year chosen comes back as the first of two
   years. The 24 cells are one sequence for the arrow keys, as the two grids of days are, and one Tab stop; the focus goes to the
   chosen item, else to the item of the title. The arrows of the views are only on the outer edges too and move one year, or twelve
   years, per click, both columns together.
5. **A period does not cross an unavailable day (D-10).** The new boolean property `allowsNonContiguousRanges`
   (attribute `allows-non-contiguous-ranges`), on `nph-calendar` and `nph-date-picker`, named as `allowsNonContiguousRanges` of
   React Stately, is off by default. Off, while only the Start is chosen, a day past the first unavailable day after it, or
   before the first one before it, cannot be the End: it is disabled like a day outside the limits, the arrows skip it and a pick
   refuses it, also when the pick comes with no help from the `disabled` attribute. The window is **not** part of `min` and
   `max`: the arrows of the months and the month and year cells ignore it, so the navigation is never locked. It is looked for in
   `periodReach` (`nph-calendar.logic.ts`), only as far as the months shown, or the day the keyboard or the pick asks about, so
   a rule given as a function is called a bounded number of times; the rule is not called for a day outside the limits. On, a
   period may hold unavailable days. *(A typed period and a shortcut were not checked in the first
   version; D-15, answered on 23/11/2026, changes that: see item 7.)*
6. **The header of the large grid is 44.** 40 on default
   (`calendar/header-height`, since D-12 of 29/11/2026, DSA-130) as before, and `calendar/header-height-large` on large (the value of
   `control/height-large`), the height of its arrows.
   The large day view is 340 by 392, the large single panel 342 by 394 and the large range panel 874 by 463.

7. **A shortcut or a typed period across an unavailable day (D-15).** *(Added on 23/11/2026, applied in DSA-115.)* D-15
   follows D-10. While `allowsNonContiguousRanges` is off, a shortcut whose period holds a day unavailable by rule is disabled
   with the disabled look of `nph-option`, as one outside the limits: it is skipped by the arrows, never marked and never
   chooses. `This month` is judged cut by the max, as for the limits. A typed Start or End that makes the period hold one
   shows `errorPeriodUnavailable` on the field typed and is not committed; the unavailable day itself keeps `errorUnavailable`,
   which comes first. The period is the typed day and the other end, from the draft while the panel is open. A rule given as
   a function is called once per day of the period. With the property on, both are accepted, as in D-10. `holdsUnavailable` and
   the `refuses` argument of `shortcutRange`, `shortcutDisabled` and `matchShortcut` carry the rule, and the new label
   `errorPeriodUnavailable` is the one text the piece gains: a `labels` object written before it renders anyway and says the key
   is missing, once. React Spectrum asks for an error on a range across an unavailable day, and MUI disables a shortcut that
   fails validation.
**Alternatives discarded.** Putting the window of the End in `min` and `max`: the arrows and the cells would lock the navigation
as soon as a Start is chosen. A `display: flex` on the view rows, or a negative margin on a table with `border-spacing`: the
first changes the semantics of the table in some browsers, the second would lay a box of one cell over the header, over the
clicks of the arrows. Removing the hidden arrow from the layout: the title would leave the center of its grid.

**Pending decisions for the design owner.** D-13 and D-14 stay as in P133 and DSA-90; D-12 was decided on 29/11/2026 (P133). The code adds four, each with the rule it
follows, recorded in DSA-96:

- **D-15 — a period that is not picked day by day.** *(Answered by Indiane on 23/11/2026, as recommended, and applied in
  DSA-115: item 7.)* The first rule was that a typed period and a shortcut that hold an unavailable day commit and fill their
  period.
- **D-16 — the views in a range.** *(Confirmed by Indiane on 23/11/2026.)* The first column is the year of the first month shown, the arrows are only on the outer
  edges and move one unit per click, and the 24 cells are one sequence for the keys. The answer says only that both columns
  switch together and where a chosen month comes back.
- **D-17 — This month with a min inside the month.** *(Confirmed by Indiane on 23/11/2026.)* It is disabled by the general rule of D-6; the exception of the answer is
  only for the max.
- **D-18 — the look of a day that cannot be the End.** *(Answered by Indiane on 26/11/2026, option 1, and drawn in Figma at node 4015:28020.)* It is the disabled look of a day outside the limits.

**Out of scope.** What P133 leaves out, and a token. The `nph-scheduler`, which keeps its own grid until DSA-77 D-1. D-13 and D-14.

**Status.** The answers of the design owner on 18/11/2026. API and semantics are reviewed in the pull request that brings them; the
merge is the approval. D-12 was decided on 29/11/2026; D-13 and D-15 to D-17 were answered later, by Indiane on 23/11/2026, and D-14 and D-18 on 26/11/2026.

---

## P136 — `nph-accordion` and `nph-accordion-item`: API and semantics

**Technical conflict.** The accepted documentation (frame `7428:43770`, page `1626:29`, root `7227:25867`, sets `7227:26169`,
`7227:26332` and `7227:26993`) draws a list of sections with a title that the person opens and closes in place, in three
appearances, two expansions and three sizes, and leaves to the code how the items are declared, how the appearance, the
expansion and the size reach every item, how an item gets its title, description, start, tag, status, indicator and states,
how a short description is told from a long one, when the content is a region, what the single expansion does in the cases
Figma does not draw, how the divider takes the color of `accordion/divider`, and what happens with an input that does not fit.
Four limits of the platform and of the system shape the answer:
- the heading, its button and the content have to live in one shadow root, so the name of the trigger (title, tag,
  description and status as the text of the button) and the `aria-controls` and `aria-labelledby` between the button and the
  content need the item to be a custom element, not a list that the accordion reads;
- `nph-separator` fixes its color at `color/border` and may not change, and the divider has to be `color/border-subtle`
  through `accordion/divider`;
- the item fades as a whole when disabled, but the divider and the outline of a separated block belong to the container and
  must stay at full;
- the `nph-collapsible` does not yet have the start media, the tag, the status, the heading or the open that does not
  close, and the evidence says the item stays its own part until that adjustment.

**Decision.** `nph-accordion` and `nph-accordion-item` are two Web Components with **open Shadow DOM** (P01). Anatomy only
through semantic tokens: the 23 `accordion/*` ones of the accepted frame, and the `collapsible/*` ones the evidence names for
the item (a temporary exception to the token layers, written in the evidence, until the `nph-collapsible` adjustment); **no
token is created or changed**. The text styles are `text/label-md`, `text/label-lg`, `text/body-sm` and `text/body-md`. They
have no `::part`, no color property and no form association; their one event is `nph-toggle`, and the item has one slot, the
content. What they reject renders nothing and emits `console.error` only in development, once per cause: the rule of P21. The
names follow P64.
1. **Two tags, items as children (Q1).** The accordion is `nph-accordion` and each section is an `nph-accordion-item`
   child. Unlike the `steps` of `nph-stepper` (P117), the item holds free content in a slot and its own heading and button,
   so it is an element. Anything else inside the accordion is ignored and warned once. The accordion hands the item its `size`,
   its `heading-level` and its `region`, by property, on every update and on every `slotchange`; an item never keeps a size of
   its own, and an accordion that is not drawn hands nothing on, so an invalid value is reported once and not once per item.
2. **The properties of the accordion (Q2).** `appearance` (`grouped`, `separated`, `flush`; `grouped`), `expansion`
   (`multiple`, `single`; `multiple`), `size` (`compact`, `default`, `large`; `default`) and `heading-level` (1 to 6; 3,
   because the level comes from the page). The first three reflect, because the CSS reads them. The container paints the
   divider and the block with `::slotted`, so the item never knows where it is: grouped gives the host the background, the
   soft outline, the corner, the padding and `elevation/raised`; separated gives each item the same background, outline,
   corner and padding with no shadow and `accordion/item-gap` between them; the divider is a 1 px line in `border/width` and
   `accordion/divider`, with `accordion/divider-spacing` above and below, on every item but the first, in grouped and flush.
3. **The properties of the item (Q3).** `label`, `description`, `start`, `icon`, `media-src`, `start-label`, `tag`, `status`,
   `status-label`, `indicator` (`end`, `start`), `open`, `disabled` and `persistent`; `size`, `heading-level` and `region` are
   set by the accordion. `start` is one of `icon`, `tile`, `avatar`, `image`, `status-success`, `status-warning`,
   `status-error` and `status-pending`, and empty draws none; `icon` names the `nph-icon` of `icon` and `tile`, `gear` and
   `folder` when empty, as the Figma start set draws; `media-src` is the photo of the avatar or the picture of the image,
   which the item sizes by its own size (24, 32 and 40; the image 24, 32 and 48) and keeps decorative. The tag is an
   `nph-badge` primary light, and the end status an `nph-badge` light of the tone of the status, `pending` in secondary,
   always with text: a `status` with no `status-label` is not drawn, and warns.
4. **The words come from the consumer (Q4).** Every text is a property of the item, **already localized**: the piece writes no
   word of its own, and has no translation key. A status icon at the start, with no end status, carries the hidden text
   `start-label`, which the item writes last in the button so it is read after the title, the tag and the description; with
   the end status the icon is decoration and the text is not drawn. A status start with neither warns once.
5. **A short description is the `description`; a long one is the content (Q5).** There is no property, slot or length rule to
   tell them apart: `description` is always short and is read inside the name of the button, after the tag and before the
   status (item 11); what does not fit in a few words goes in the default slot, where it is the first paragraph of the
   content.
6. **Name, heading and region (Q6).** The trigger is a `button` with `aria-expanded` and `aria-controls`, the only child of a
   `div` with `role="heading"` and `aria-level` from `heading-level`, and has no `aria-label`, so the tag, the description
   and the status are part of its name. The content takes `role="region"` with `aria-labelledby` on the trigger, except
   when the accordion says `region` is false, which it does for the `multiple` expansion with more than six items
   (`NPH_ACCORDION_REGION_LIMIT`); the single expansion keeps the region, because only one panel is open. The indicator and
   the start media are `aria-hidden`; the avatar is decorative by having no `label`, and the image by an empty `alt`.
7. **The open item that does not close, and the locked section (Q7).** `persistent` is the APG case: `aria-disabled="true"`
   on the trigger, which stays in the Tab order and does nothing, with the plain open look and no hover; it opens a closed item.
   The locked section is `disabled` with `open`: the button is disabled, the content stays in view, and the opacity is on
   the inner box of the item, not on the host, so the divider and the block of the accordion stay at full. `aria-disabled`
   is not added to the locked section: the disabled button is in the accessibility tree and the evidence leaves that a
   consideration, not a rule.
8. **The single expansion, the cases Figma does not draw (Q8).**
   (a) More than one item open when the accordion starts, or when `expansion` changes to `single`: the first item that the
   person cannot close (`persistent`) stays open, else the first in the document, the others close, and a warning says so once.
   (b) An item with `persistent` when another opens: it closes and the mark moves to the item that opened. This follows from
   the APG, which keeps one panel open and puts `aria-disabled` on its button, and is a deduction, not its text.
   (c) A locked section: the person did not open it and cannot close it, so the rule leaves it as it is and it is not the open
   item. The items the rule closes fire no event: setting `open` from code is silent in Nephos, and the event of the item
   the person opened says what happened. Changing back to `multiple` closes and opens nothing.
9. **The event (Q9).** `nph-toggle`, `bubbles` and `composed`, `detail: { open }`, as in `nph-collapsible` and
   `nph-sidebar-item`, fired by the item only when the person opens or closes it (click, Enter, Space, the search of the page or
   a link to an id inside it), never for an `open` set by the page. The accordion listens to it to apply the single expansion.
10. **Direct link and page search (Q10).** Closed content is `hidden="until-found"` and a disabled closed one is plain
    `hidden`; `beforematch` opens the item without growth and fires the event. Where the browser has no `beforematch` event, the
    item that holds the element of the `#id` of the address opens when it renders and on `hashchange`. The evidence table
    (read on 2026-11-16) says Chrome and Edge 102, Firefox 148 and Safari 26.2 in part; the Firefox release notes on MDN say
    139, so the two disagree and the code tests the feature, not the browser.
11. **Motion (Q11).** The content grows by the rows of a grid and the indicator turns in `collapsible/expand-duration` with
    `collapsible/expand-easing`, as `nph-collapsible` does (DSA-78, D-3); with reduced motion nothing moves. The open item
    that is open from the first render does not animate.
12. **The divider is drawn by the accordion, not by `nph-separator` (Q12).** The evidence offers two paths: the accordion
    sets the color of the separator it holds, or it draws its own line. The separator is a custom element inside the shadow
    root of the item, and a line between two items is the container's, so the accordion draws its own 1 px line with
    `border/width` in `accordion/divider`, as a `border-block-start` on the item it slots. `nph-card` takes the other
    path (P130, item 10: it writes the color on the separator it holds); the accordion cannot, because the line belongs to
    the container and not to the item. `nph-separator` is untouched and gains no hook.

**Out of scope.** The adjustment of the `nph-collapsible` that brings the start media, the tag and the end status to it
and moves `collapsible/title-gap` to 2 (items 7 and 8 of the evidence), after which the item becomes an instance of it and
`accordion/title-gap` leaves. A Docs page in Storybook (the stories point to the sheet). A token of inner padding of a
small piece, which is a foundation task. Item 10 of the approval page, which had no answer and changes nothing in the piece.

**Status.** Anatomy and behavior accepted by the design owner on 19/11/2026. API and semantics are reviewed in the pull request
that brings them; the merge is the approval.


## P137 — `nph-popconfirm`: API and semantics
**Technical conflict.** The accepted documentation (frame `7389:104`, page `4128:35277`, root `7222:3379`, set `7222:3568`) draws
a short confirmation anchored to a trigger, in three types, two sizes, four sides, three alignments and with or without the
arrow, and leaves to the code how the trigger is linked, how the type, size, side, alignment, arrow, icon, description and the
two labels reach the component, how the consumer hears Confirm and Cancel with the source, how it sets Confirm loading, where
the focus goes when the trigger is gone, what the actions do when they do not fit, how the divider takes the color of
`popconfirm/divider`, which easing the motion uses and what happens with an input that does not fit. Four limits of the
platform and of the system shape the answer:
- an `alertdialog` that does not make the page inert and keeps the Tab between two buttons departs from the APG, which treats
  it as modal, and was accepted by the design owner (item 8);
- the surface and the position are the family of `nph-popover` (P111), but the popover lets the Tab leave and closes on focus
  out, takes the first focusable element on open and has a close button and compact buttons, none of which the popconfirm has;
- `nph-separator` fixes its color at `color/border` and may not change;
- `nph-button` keeps its label on one line and offers one public focus hook, `--nph-button-focus-border` (P116).

**Decision.** `nph-popconfirm` is one Web Component with **open Shadow DOM** (P01). Anatomy only through semantic tokens: the
`popconfirm/*` ones of the accepted frame; **no token is created or changed**. It has no `::part`, no slot, no color property
and no form association. What it rejects renders nothing and emits `console.error` only in development, once per cause: the
rule of P21. The names follow P64.
1. **The trigger, as the popover (Q1).** `for` is the `id` of the trigger, looked up in the same root, and the trigger stays
   outside. The popconfirm writes `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` (the host) on it, and the
   `nph-button` that carries them draws the open trigger (P111). A disabled, `aria-disabled` or loading trigger opens nothing.
2. **The properties (Q2).** `open` (reflects), `heading` (required), `description`, `type` (`default`, `warning`,
   `destructive`; `default`), `size` (`sm`, `md`; `sm`), `side` (`bottom`, `top`, `right`, `left`; `bottom`), `align` (`start`,
   `center`, `end`; `center`), `arrow`, `hide-icon`, `confirm-label` and `cancel-label` (both required), `loading`.
   `hide-icon` is true to hide, because a boolean attribute cannot start on and be turned off. The Figma `descrição` is an empty
   `description`. The texts come by property, not by slot: the piece writes no word of its own.
3. **Events (Q3).** `nph-confirm` (bubbles, composed, cancelable) fires when Confirm is pressed and is not loading; unless
   `preventDefault()` is called, the popconfirm closes. `nph-cancel` (bubbles, composed) fires before it closes when the person
   gives up, with `detail.source`: `cancel-button`, `escape`, `outside`, `trigger` (the trigger pressed again) or
   `other-layer`. It is cancelable, except `other-layer`. Setting `open` from code fires neither.
4. **The slow confirm (Q4, D-3).** The consumer calls `preventDefault()` on `nph-confirm`, sets `loading`, and sets `open` to
   `false` on success; on failure it clears `loading` and the surface stays open. `loading` goes to the loading state of
   `nph-button`, which carries `aria-disabled` and drops the click, so a repeated press does nothing. Cancel stays enabled.
   Cancel, Esc, a press outside and another layer close the surface during the wait, and the consumer hears the source on
   `nph-cancel`. The component does not undo the request already sent.
5. **Focus (Q5).** On open, Cancel in `warning` and `destructive`, Confirm in `default`. Tab and Shift+Tab move only between
   the two buttons, in the order they appear on screen, handled by the keydown on the surface. Esc, Cancel and Confirm give the
   focus back to the trigger; a press outside leaves it where the person pressed (item 9). When the trigger is gone, the focus
   goes to `return-focus-to`, a property that takes an element; without it the focus is left to the browser. If the popconfirm
   leaves the page with the trigger, the consumer places the focus. The fallback is named here and in the sheet, and nothing is
   guessed about the next row.
6. **One layer at a time (Q6).** As `nph-popover`: the one that opens takes the focus, a press outside closes the open one, and
   the focus leaving it closes it as `other-layer`, also while its Confirm loads. There is no global registry, so a page can
   draw several open for validation by opening them in turn. Esc belongs to the last one shown.
7. **Actions that do not fit (Q7, D-2).** The code measures the natural width of the two buttons against the band; when they do
   not fit, `data-stacked` turns the band into a column with Confirm on top and each button at the full width. The surface keeps
   its width. A single label longer than the band stays outside: it needs `nph-button` to wrap.
8. **Focus border of the primary Confirm (Q8, D-1).** The primary Confirm (default and warning) sets
   `--nph-button-focus-border` to `focus/border`. The danger Confirm and Cancel keep their own. `nph-button` is not changed.
9. **The divider and the motion (Q9).** The popconfirm draws the divider through the `nph-separator` it holds, setting
   `--nph-color-border` and `--nph-border-width` in scope to `popconfirm/divider` and `popconfirm/border-width`, as the
   popover does; the separator gains no hook. The easing is `motion/enter-easing` and `motion/exit-easing`, as the popover; the
   durations are `popconfirm/enter-duration` and `popconfirm/exit-duration`. With reduced motion there is no transition.
10. **The title (Q10).** The title is plain text with the id the `alertdialog` points to, not a heading, so the piece assumes no
    heading level of the page. The look does not change.
11. **Position and width (Q11).** The position, the flip, the arrow and the follow of scroll and resize are those of
    `nph-popover`, copied and not shared, as the focus helpers of P87 were: sharing would change `nph-popover`, which this
    task does not touch. The width is the fixed token of the size and never goes beyond the window minus `layout/margin-compact`
    on each side.

**Out of scope.** The wrap of a long label inside `nph-button`. The focus fix of `nph-button` per brand and scheme (item 10).
The change of the DSA-67 text that says the focus returns to the trigger on a press outside. A popconfirm inside a dialog. A
Docs page in Storybook. The reading in NVDA, JAWS and VoiceOver of an `alertdialog` with no `aria-modal` and the Tab kept
inside, which has no read source.

**Status.** Anatomy and behavior accepted by the design owner on 19/11/2026; D-1, D-2 and D-3 answered on 22/11/2026. API and
semantics are reviewed in the pull request that brings them; the merge is the approval.


---

## P138 — `nph-tree-select`: API and semantics, and the rows of `nph-tree` as a module

**Technical conflict.** The accepted documentation (frame `7145:9081`, sets `6339:8107` and `6339:8110`) draws a form field that
opens a panel with a tree, in three modes and two sizes, and leaves to the code how the tree sits in the panel, how the field
of each mode is reused, what the value is, what happens when a whole branch is checked, how the load on demand is passed on
and how the whole path reaches the accessible name. The APG combobox with a tree popup keeps DOM focus on the field and points
to the active `treeitem` by `aria-activedescendant`, and two limits of the platform and of the system shape the answer:
- an `aria-activedescendant` (or `ariaActiveDescendantElement`) set on the field cannot point into the shadow root of another
  element, and the `nph-tree` draws its rows in its own shadow root and moves the DOM focus between them;
- the fields of the family draw their own box in their own shadow root, with no shared field part: the only module they share
  is the list of the `nph-combobox` (P95).

**Decision.** `nph-tree-select` is one Web Component with **open Shadow DOM** (P01), form-associated (P80), consuming only
semantic tokens: the eight `tree-select/*` ones of the accepted frame, which came with this work, and the tokens of the field
it reuses. It has no `::part`, no slot and no color property. What it rejects renders nothing and emits `console.error` only in
development, once per cause: the rule of P21. The names follow P64.
1. **The tree as a popup (path A).** The rows of the `nph-tree` become two modules, as the list of the `nph-combobox` did
   (P95): `nph-tree.model.ts` (the rows, the check states with the cascade, the next list of checked ids) and
   `nph-tree.rows.ts` with `nph-tree.rows.css` (the drawing of the items, of the error row, of the first load and of the empty
   tree). The `nph-tree` consumes them with no change of behavior, and the tree select draws the same rows in its own shadow
   root, so the field points to a row by `aria-activedescendant`. The rows take no `tabindex` there, and the active row draws
   the focus border of the item by `data-focus`, only when the last input was the keyboard. The path with a popup mode in the
   `nph-tree` was left out: it cannot give a valid `aria-activedescendant`.
2. **The field of each mode.** The field is drawn in the shadow root of the tree select, with the tokens and the structure of
   the `nph-select` (single), of the `nph-combobox` (search) and of the `nph-multi-combobox` (multiple, chips and counter),
   because none of the three exposes its field as a part another piece can take. The chip, the counter, the clear target and the
   arrow area follow those pieces.
3. **The value.** `value` is the id of the chosen item in `single` and `search` (an empty string for none); `values` is the list
   of the ids of the checked items in `multiple`. When a whole branch is checked, `values` carries the parent and every enabled
   item under it, as `checked` of the `nph-tree` does, and the field shows one chip, the parent's. Removing that chip unchecks
   the branch. The form submits the id in `single` and `search`, and one entry per checked id in `multiple`.
4. **The properties and the events.** `mode` (`single`, `search`, `multiple`; `single`), `size` (`default`, `large`), `items`,
   `expanded`, `value`, `values`, `query`, `placeholder`, `counter`, `subject`, `icons`, `loading`, the texts (`remove-label`,
   `clear-label`, `empty-*`, `no-result-*`, `error-text`, `retry-text`), `open`, `name`, `required`, `disabled`, `invalid`,
   `label` and `description`. `input` and `change` when the person changes the value; `nph-tree-toggle` and `nph-tree-load` with
   the detail of the `nph-tree`, for the branches that open in the panel. Setting a value, `query` or `open` from code fires
   nothing.
5. **The filter.** The text matches as in the `nph-combobox` (no difference of case or accent); an item is kept when it matches
   or when one of its loaded descendants does, and the kept ancestors are open. The first match becomes active. The check states
   come from the whole tree, so a filter never changes what is checked.
6. **The letter in `single` (D-1).** As decided on 18/11/2026: closed, the letter opens the panel on the next visible item after
   the chosen one that starts with it, from the first with no value; open, it moves the active item. Quick letters form a prefix
   for 500 ms, as the `nph-select`; the same letter cycles; a Space inside a quick search is part of it; only visible items
   count, and no closed branch opens. The visible items of a closed field are the tree as it will open, with the path to the
   chosen item open.
7. **The whole path in the accessible name.** The field shows only the label of the chosen item; a hidden text with the path
   (`Documents, Contracts, Contract 2025.pdf`) is added to the name of the field, after the label, in `single` and `search`.
8. **The panel.** A `popover="manual"` in the top layer, as the list of the `nph-select`: below the field, aligned to its start,
   `tree-select/panel-offset` away; above with the same distance when it does not fit below. Its width is the width of the field,
   with `tree-select/panel-width` (`tree-select/panel-width-multiple` in `multiple`) as the minimum. The code of the position
   is copied and not shared, as the other pieces did.

9. **The whole label of a cut item.** The `nph-tooltip` is drawn beside the rows, in the same shadow root, only for the rows whose label is
   cut (measured on the screen), with `relation="name"`. The rows take `tabindex="-1"` in this mode, so the balloon opens on hover after
   `motion/hover-delay` (P77); a press on the panel keeps the focus on the field. Since the focus never reaches a row, the balloon of the
   active item is opened by its `open` property when the keyboard put the item there.

**Out of scope.** Checking the parent and the children independently, a small size, a warning status, a "+N" chip and a highlight of
the searched part (out of the v1 by the accepted documentation).
**Status.** Documentation accepted by the design owner on 18/11/2026; D-1 answered the same day. API and semantics are reviewed
in the pull request that brings them; the merge is the approval.


## P139 — `nph-chart`: API and semantics, and D3 as a math utility
**Technical conflict.** The accepted documentation (frame `7817:4454`, page `1626:31`, root `7649:2`, sets `7653:286`, `7650:79`,
`7649:20`, `7651:77`, `7651:147` and component `7651:151`) draws ten types, five states of the area and four pieces, and leaves to the
code how the data reaches the chart, where the geometry comes from, what each key does in the horizontal types, where the text
comes from and how the area is read without sight. Three limits shape the answer: the tokens are CSS custom properties in `rem`, so
the geometry has to be read in pixels from the browser; D3 is a low-level toolbox, and its selection modules compete with Lit for
the DOM; and D3 brings no accessibility.
**Decision.** `nph-chart` is one Web Component with **open Shadow DOM** (P01). Anatomy only through the `chart/*` tokens and the
foundation chart colors the evidence names; **no token is created or changed**. No `::part`, no color property and no form
association. What it rejects renders nothing and emits `console.error` only in development, once per cause: the rule of P21.
1. **D3 as a math utility.** Only `d3-scale`, `d3-shape` and `d3-array`, the modules that do not touch the DOM; Lit draws the SVG.
   They are `devDependencies`, bundled into `nph-chart` by the library build, so the consumer installs nothing and the package does not depend on the version the application has; they are ISC.
2. **Data.** `categories` (strings) and `series` (`{ name, values, others? }`, one value or `null` per category). A donut slice is a
   series with one value. Up to six series keep their color; the component groups the seventh on, and any series marked `others`, into one series named by `others-label`, with the values summed per category, drawn in `chart/muted`.
3. **Pieces in the component.** The highlight, the legend, "View as table" and the tooltip are inside it; the card, with the title,
   the description and the period, is composed around it by the screen.
4. **Strings.** Every visible text is a string property, already localized, with no default, as in `nph-table`. The consumer writes `summary`; the component builds the rest of the description (`type-label`, the visible series and the range of the categories). The change of the highlight is read from `changeLabel`. The goal is drawn in the vertical types only; the others warn in development.
5. **Keyboard.** One Tab stop (roving tabindex). Left and Right along a series and Up and Down between the visible series; in the
   horizontal types the pairs swap, so Up and Down follow the categories on the screen. Home and End, and Esc for the tooltip.
6. **Events.** `nph-retry` and `nph-series-visibility-change`, bubbling and composed, never fired by code.
7. **Measures.** The geometry is computed from the tokens read in pixels through hidden probes, and the text width from a canvas
   with the computed font; both are measured again on resize and when the fonts load.
**Out of scope.** The `sparkline` cell of `nph-table`, the compact `nph-select`, `arrow-down` in `nph-icon` and the foundation sentence
on chart text, each in its own task.
**Status.** Documentation accepted on 22/11/2026. API and semantics are reviewed in the pull request that brings them; the merge is
the approval.
---

## P140 — `nph-toast-region`: API, announcement, keyboard and queue

**Technical conflict.** The accepted documentation (frame `7819:4737`, page `5415:32`, root `7689:2`, set `7689:288`) draws the
fixed region that stacks the toasts of the `nph-notification` and leaves to the code how the application gives the toasts to it,
how it pauses them, who listens to Esc, how it announces them and where the announcement goes under a modal dialog. The
`nph-notification` (P108) runs a private timer, always sets its own role and has no Esc handling; the `nph-dialog` has no live
region; and the region must stay below the scrim of a modal dialog that opens after it.

**Decision.** `nph-toast-region` is one Web Component with **open Shadow DOM** (P01). Anatomy only through the `toast-region/*`
tokens; **no token is created or changed**. No `::part`, no color property and no event. A development warning, once per cause,
says what it rejects: the rule of P21.
1. **API.** Declarative, one region per page: the application appends `nph-notification` with `placement="toast"` as a child and
   removes it on `nph-close`. The only property is `label`, the accessible name already localized (P109, item 5). An imperative
   shortcut may come later on top of it.
2. **Quantity and queue.** At most three in view. The fourth and the next ones stay mounted, `hidden` and `inert`
   (`data-nph-queued`), in order of arrival, with no countdown and no announcement, and come into view when a toast leaves. A toast
   that leaves keeps its place for the length of the exit. No priority in v1.
3. **Layer.** `popover="manual"`, shown while the region is connected, so a modal dialog opened afterwards goes above it and its
   scrim covers it; the browser holds the region inert under the dialog. No `z-index` and no layer token (P77).
4. **Announcement.** Two hidden live regions, mounted even when empty; error and warning in the assertive one. A toast is announced
   when it comes into view and again when its severity, heading or description change in place. Under a modal dialog the two live
   regions of the region are inert, so two others are appended to the open `nph-dialog` (or `dialog`) and removed when it closes.
5. **The `nph-notification` changes in three small ways.** It has no `role` inside an `nph-toast-region`; it has a reflected
   boolean `paused` that holds the countdown; and, inside the region, Esc with the focus in it closes it with `detail.source`
   `escape`, the word `nph-dialog` already uses. The region sets `paused` for the pointer on the region, the focus inside it and an
   open modal dialog.
6. **Keyboard.** F6 goes to the first control of the newest toast that has one and back; with none, to the list only while it
   scrolls, and F6 is left alone otherwise. When the focused toast leaves, the focus goes to the next toast with a control or back
   to where F6 came from.
7. **Motion.** A toast enters and leaves with opacity and transform only, sliding half its own height, a percentage and not a token;
   with reduced motion only opacity. The exit shows while the element stays in the page. The toasts above move up with no animation.
8. **A window lower than the stack (D-1).** The list gets a height limit, scrolls kept at the bottom, and takes the focus only while
   it scrolls, with a ring in `color/foreground`, which is not in Figma and does not follow the brand. The limit is on only while the stack does not fit, because a scrolling box clips the
   shadow of its toasts.
**Out of scope.** A "close all", a priority in the queue, a collapsed stack, a region in another corner, the removal of
`notification/stack-gap` (DSA-103) and the `nph-alert-dialog`.
**Status.** Documentation accepted by the design owner on 22/11/2026; D-1 answered the same day. API and semantics are reviewed in
the pull request that brings them; the merge is the approval.

---

## P141 — `nph-tree-table`: API and semantics

**Technical conflict.** The accepted documentation (frame `7812:13461`, page `1626:47`, root `7618:6203`, sets `7617:6784` and
`7604:167`) joins the tree of `nph-table` (P101) with the selection, the sorting, the bars and the footer of `nph-data-table`
(P105), and leaves to the code how a row declares its children, its loading and its failure, how the selection cascades, where
the branch error row lives in a treegrid and how the row is the only Tab stop when the box, the more and the switch sit in it.
Today `nph-data-table` leaves out a row with children and lists a tree of records under "do not create without a decision", and the
`nph-table` tree has no selection and no error row.

**Decision.** `nph-tree-table` is one Web Component with **open Shadow DOM** (P01) that **extends `nph-data-table`**, as that one
extends `nph-table`: it takes their whole API, cells, bars and states, and adds the hierarchy. Anatomy only through the
`tree-table/*` tokens, the `table/*` and `data-table/*` ones it inherits; **no token is created or changed**. No `::part` and no
color property. What it rejects is left out and emits `console.error` or `console.warn` only in development, once per cause: the
rule of P21.
1. **Extension points.** `nph-table` gains protected members that by default draw what it draws today: `opensBranch`, `rowLoading`,
   `rowBusy`, `afterToggle`, `renderRowExtra`, `extraRowDrawn` and `activateRow`, with `checkCell` and the Tab stop made protected.
   `nph-data-table` gains `drawsTree` and makes its selection members protected. Neither table changes what it does.
2. **Rows.** `children` is the next level, up to three in all; `children` empty is a leaf (D-1); `branch` marks a branch whose
   children are not loaded; `error` marks a failed load; `loading` and `open` are the ones of `nph-table`. As in `nph-tree`, an open
   `branch` with no `children` and no `error` is loading.
3. **Load.** `nph-row-load` `{ row, retry }`, bubbling, fires once when a branch that is not loaded opens, and again on Try again.
   Closing and opening a failed branch shows the error row and does not ask again. The row that loads carries `aria-busy`, and the
   chevron is the loading button, with no skeleton row. Only the first load of the whole table is the loading state.
4. **Error row.** A row of the treegrid at the level of its children, with `aria-posinset` and `aria-setsize` 1, outside the count of
   its siblings, as the `nph-tree` error row. `error-text` and `retry-text` are strings already localized; an empty one warns once.
   Enter and a click try again, the error row leaves, and a focus it held goes to the branch row.
5. **Selection.** The box stays in its own column, as in `nph-data-table`. Checking a parent checks its loaded children at any depth;
   a parent is checked when all of them are and partial (`indeterminate`) when only part is. A parent whose children are not loaded
   is checked by itself, and the children that arrive under it come checked and are reported in `nph-selection-change`. `selected`
   lists parents and children, and the bulk bar counts its keys.
6. **Tab stop.** One row is the Tab stop; the box, the ⋮ and the switch of the other rows leave the Tab order with `tabindex="-1"` on
   their hosts, and a closed menu leaves no `aria-expanded` on a focusable host. While the pointer is over a cut text its row takes
   the Tab stop, as `nph-tree` does, and gives it back.
7. **Focus.** The row takes the halo and the border with corners of `tree-table/focus-*`, drawn as layers of the row so the selected
   bar stays above them. A focused cell keeps the ring of `nph-table`.
8. **Colors.** The selected row, the title, the caption and the label of the page size keep the `data-table/*` and `table/*` tokens the
   accepted contract names; the five colors DSA-120 adds to `tree-table/*` are read by that task.
9. **Sorting, search and pagination** are the page's, as in `nph-data-table`: the table says what the person chose and the page sends
   the rows. The sort works inside each level, the search brings the parents, and `total-items` is the number of first level rows.
10. **Tree column.** The first column is the tree column: its plain text is cut to one line with an ellipsis and a tooltip, its width
    is the page's and `tree-table/tree-column-min-width` is the floor (D-2).
**Out of scope.** A disabled row, expand and collapse all, a fixed tree column, a stripe, independent or single selection, a fourth
level and a row for a first load that fails.
**Status.** Documentation accepted by the design owner on 22/11/2026; D-1 and D-2 answered the same day. API and semantics are
reviewed in the pull request that brings them; the merge is the approval.

## P142 — `nph-button`: the corners at a junction, the focus halo hook and the tooltip of an icon-only menu trigger (extends P116 and P77)

**Technical conflict.** The `nph-split-button` (DSA-109) joins two `nph-button`s and asks for three things the button does not do: 4 px inner corners at the
junction, with a focus border of 5 px and a halo of 9 px there (Pend. 2 and 7); the same focus border and halo color in every type (Pend. 12); and a
tooltip of the arrow that stays hidden while the menu is open and does not reopen when the focus comes back (Pend. 13). The button drew `radius/control` on
four corners, `focus/border-radius-control` and `focus/radius-control-with-border` on its focus, and had one focus hook, `--nph-button-focus-border` (P116).

**Decision.** **No token is created or changed.** Every hook is unset by default and, unset, the button draws and behaves as before.

1. **Corner hooks, per logical side.** `--nph-button-radius-inline-start` and `--nph-button-radius-inline-end` set the two corners of one side of the
   button; `--nph-button-focus-border-radius-inline-start` and `-inline-end` set those of its focus border; `--nph-button-focus-halo-radius-inline-start`
   and `-inline-end` set those of its halo. The sides are logical, so right to left mirrors. The circular shape (P86) keeps `radius/full` on the side no
   hook names. The host sets them on the button at the junction only, with `split-button/inner-radius`, `split-button/focus-border-inner-radius` and
   `split-button/focus-halo-inner-radius`.
2. **Halo color hook.** `--nph-button-focus-halo` recolors the halo only, as `--nph-button-focus-border` does the border. Set on the button, never on a host that
   holds other buttons: a custom property inherits.
3. **Tooltip of a menu trigger.** On an icon-only button whose host carries `aria-haspopup="menu"`, the balloon is held from the moment `aria-expanded` is
   `true`. While held, the tooltip host is `hidden` and the button closes it whenever it opens itself (the focus return, a key press). The hold ends on a new
   pointer entry or when the focus leaves the button with the menu closed, so the balloon comes back only on a new hover or a new keyboard focus. The native
   button keeps its `aria-label` and the `aria-labelledby` the tooltip writes, so the name is announced as before. Another `aria-haspopup` value, or none,
   changes nothing. The `nph-tooltip` is not changed.

**Why not the alternatives.** One hook for the three corner layers cannot work, because their values differ (4, 5 and 9 px). Taking `for` away from the
tooltip while the menu is open would drop the name reference, and the new tooltip would open on the focus it finds already on the button.

**Out of scope.** The `nph-split-button` itself (DSA-109), the focus of the primary `nph-button` alone in dark, and the stacking of the part with focus.

**Status.** Foundation decision recorded in `docs/operacao/evidencias/DSA-110/`. API and semantics are reviewed in the pull request that brings them; the merge is the approval.

---
## P143 — `nph-rich-text-editor`: API and semantics, Lexical as the editing library and the square `nph-togglebutton`
**Technical conflict.** The accepted documentation (frame `7926:14926`, page `1626:45`, root `7742:1107`, sets `7744:282` and `7743:137`) draws a form field
with formatted text and a toolbar, and leaves to the code which library edits the text, what the value is, how a paste and a link are cleaned, how the
toolbar chooses between wide and narrow, and what the field hands to a form. Three limits shape the answer: the text area lives in an open shadow root
(P01), so the selection has to be read across it; the value reaches a server, so the editor cannot trust the markup it receives or produces; and the
`nph-togglebutton` icon only hugs its icon, while the toolbar draws 28 × 28 squares.
**Decision.** `nph-rich-text-editor` is one Web Component with **open Shadow DOM** (P01), form associated as `nph-textarea` (P93). **No token is created
or changed.** No `::part`, no color property and no size. What it rejects renders nothing and emits `console.error` only in development, once per cause: the
rule of P21; the piece has no enumerated property, so it renders and warns when it has no name or a footer in read only.
1. **Lexical as the editing library.** `lexical` and the `@lexical/*` packages it needs (`rich-text`, `list`, `link`, `history`, `html`, `selection`,
   `utils` and `text`) are `devDependencies`, bundled into the component by the library build, so the consumer installs nothing and the package does not
   depend on the version the application has; they are MIT. Lexical documents an open shadow root out of the box. It was tested here in Chromium, where the
   selection, the keyboard and the paste work in the shadow root; **Safari and Firefox were not tested** and stay a known limit until someone does.
2. **Value.** Clean HTML with only the allowed marks: `p`, `h1` to `h3`, `strong`, `em`, `u`, `s`, `ul`, `ol`, `li`, `blockquote`, `a[href]` and `br`. The
   editor writes its own serializer from the Lexical state and does not use `$generateHtmlFromNodes`, which writes classes and styles. With no visible text
   the value is the empty string. HTML that arrives by `value` goes through a sanitizer with the same list (a DOM walk in an inert document, so no script
   runs and no image loads); a paste keeps only what the Lexical nodes registered here can hold, and a style that arrives with it is dropped. The consuming
   server sanitizes too.
3. **Link.** Only `https:`, `http:` and `mailto:`; an address with no protocol gets `https://`; `javascript:`, `data:` and any other protocol is refused with
   an error in the field "Link address". The link opens in a new tab with `rel="noopener noreferrer"`, and the value keeps `a[href]` alone.
4. **Form.** `ElementInternals.setFormValue` with the value, `valueMissing` through `setValidity` when `required` and empty, `formResetCallback` back to the
   `value` attribute, and the field contract of P83 (`label`, `description`, `invalid`, `required`, `disabled`). Enter makes a paragraph or a list item and never
   submits; Shift+Enter breaks the line.
5. **Counter.** The consumer writes the counter text; the editor has no limit and gives `textLength`, the length of the visible text by grapheme.
6. **Texts.** The names of the buttons, the menu groups and the link surface are in the `texts` property, already localized, over English defaults.
7. **Toolbar.** The `nph-toolbar` (P104), compact, with its roving tabindex. Wide when the box has room and narrow otherwise, measured on the box width with a
   `ResizeObserver`; narrow keeps history, link and More, and More is one flat `nph-dropdown-menu` with three labeled groups, three separators and twelve
   items (D-1). The elements survive the change, so the link surface keeps its trigger. A press on the toolbar does not take the focus off the text; a command
   that runs while the focus is elsewhere (a menu that stays open) carries `skip-dom-selection`, so Lexical does not pull the focus back and close the menu.
8. **Ctrl or Cmd + K.** With the focus in the editor the editor calls `preventDefault` and opens the link; it does not stop the propagation, so `nph-command`
   hears the key and ignores it, as it ignores any event already handled.
9. **`nph-togglebutton` `shape`.** `default` (hugs the icon) or `square` (as wide as high), reflects, only for icon only; `square` with text is invalid input.
   Every other consumer keeps the default.
**Why not the alternatives.** Tiptap and ProseMirror and Quill had only forum reports of selection problems in a shadow root; a hand-written
`contenteditable` would repeat years of work on selection, history and paste. `$generateHtmlFromNodes` would put Lexical's classes and styles in the value.
**Out of scope.** The nested menu of `nph-dropdown-menu`, the change of `nph-textarea` to `layout/multiline-*` (DSA-107), the `nph-toolbar` slot property in
Figma, and an image, a table, a slash command and the markdown shortcuts (out of the v1).
**Pending decision.** The Storybook stories carry one accessibility exception, written in the stories file: the More button, an `nph-button` that is a menu
trigger inside the `nph-toolbar`, has `aria-expanded` and a roving `tabindex` on its host, and axe reports `aria-allowed-attr`. Opening an exception is a
human decision.
**Status.** Documentation accepted on 22/11/2026; D-1 answered on 23/11/2026; the library chosen on 30/11/2026. API and semantics are reviewed in the pull
request that brings them; the merge is the approval.
---

## P144 — The repository as an npm workspaces monorepo, with `@iatec/nephos` in `packages/web-components` (amends P03 and P75)

**Technical conflict.** The repository will also hold the Angular, React and Vue packages of Nephos, and three current rules
stop that: P03 fixes the layout at `src/components/<name>/` at the root, P75 item 4 says "custom elements only", and `AGENTS.md`
and `design.md` §1 rule 2 forbid frameworks without telling writing a component apart from exposing one. No decision mentions a
monorepo or workspaces.

**Decision.** Agreed by Helielton and Elvys in the meeting of 27/11/2026, at 11:00. The move is task `DSA-134`.

1. **Layout.** The repository root is a private package, `nephos-monorepo`, with the npm workspaces `["packages/*"]`. The Web
   Components package lives in `packages/web-components`: its `package.json` (`exports`, `files`, `publishConfig`, the peers and
   the package scripts), `src/` (`components`, `tokens`, `styles` and `shared`, with the P03 pattern inside), `assets/illustrations/`,
   the scripts `build-lib`, `test-package` and `test-package.browser.test`, and `vite.config.lib.ts`, `vitest.package.config.ts`,
   `custom-elements-manifest.config.mjs` and `tsconfig.build.json`. The root keeps `.storybook/`, `stories/`, `docs/`, `fichas/`,
   `design.md`, `AGENTS.md`, `CLAUDE.md`, `GOVERNANCA.md`, the READMEs, `LICENSE`, the repository scripts in `scripts/`,
   `tsconfig.json`, `vitest.config.ts`, `cspell.config.yaml`, the two pipelines, `.npmrc.pipeline` and the single `package-lock.json`.
2. **The folder name is the distribution target**, written in full: `web-components`, next to `angular`, `react` and `vue` later.
   The public name does not follow the folder.
3. **The token scripts stay at the root.** `scripts/build-tokens.mjs`, `scripts/test-invariance.mjs` and `scripts/tokens-lib.mjs`
   do not move: the gates of `DSA-81` and `DSA-84` run the first two, and P64 freezes the file names cited in a command of
   `docs/operacao/`. Only their default paths change, resolved from the script itself.
4. **The path rule.** A code comment inside the package names a path from the package. Every other text of the repository names
   a path from the root.
5. **Names.** The repository stays `IATec.Nephos`; the root is `nephos-monorepo`, private; the package stays `@iatec/nephos`. The
   framework packages, later, are `@iatec/nephos-angular`, `@iatec/nephos-react` and `@iatec/nephos-vue`, in `packages/<framework>`.
6. **Only npm.** npm workspaces give the structure, with no orchestrator, and `npm version` moves the version; no dependency is
   added. The `devDependencies` stay in the root `package.json`, and the package declares only its `peerDependencies`. The root
   keeps every `npm run <x>` name: `build:tokens` and `test:tokens` as today, and `build:lib`, `test:package` and `pack:check`
   passed to `npm run <x> -w @iatec/nephos`. `version:rc` runs
   `npm version prerelease --preid rc -w @iatec/nephos --no-git-tag-version`.
7. **Lockstep.** Every package follows the version of `@iatec/nephos`. The tag stays `v5.0.0-rc.N`, on the merge commit, as
   `docs/release.md` says.
8. **The published package does not change.** `npm pack -w @iatec/nephos` packs the same files as before the move, with the
   same name, version, `exports`, `files`, `publishConfig` and peers, and every file of `dist/` byte for byte, except the order
   of the modules in `custom-elements.json`, which the analyzer does not fix between two runs. The `package.json` in the tarball
   differs only in `scripts` and `devDependencies`, which item 6 moves. The `prepack` of the package copies the three README
   files and `LICENSE` from the root (npm packs every `README*`), and `postpack` removes the copies; Git ignores them.
9. **A framework package is an output of the custom elements.** A component is written only in Lit. A framework package only
   exposes the custom elements of `@iatec/nephos` to its framework and carries no markup, CSS or behavior of its own.

**The design and task flow does not change.** In `docs/operacao/`: the schema, the six states, the `figma-docs-accepted` gate,
`DOCS_ACCEPTORS`, the evidence format, V01 to V32, `--proxima`, `--exemplos` and `--gerar-metadata`. The paths of the scripts
cited in commands: `scripts/verificar-operacao.mjs`, `scripts/build-tokens.mjs` and `scripts/test-invariance.mjs`. `fichas/`,
`design.md`, the order of `component-handoff.md`, the `npm run` names and the Storybook artifact `files`. What changes is where
the tokens and the components live: `packages/web-components/src/tokens/source/` and `packages/web-components/src/components/`.
`CLAUDE.md`, `AGENTS.md` and the documents Claude reads change in the same pull request as the move, and two guards fail a file
written under the old path: `build-tokens.mjs` if `src/tokens/` comes back at the root, and `test-naming.mjs` if `src/` does.
`--proxima` and `--exemplos` are compared before and after the move.

**Code owners.** In the same meeting, Elvys named Helielton responsible for the project next to him. Either of them owns a
component task, writes component code and sheets with his agent, and merges the pull requests, under the rules of `AGENTS.md`;
`helielton` is a valid task `owner`.

**Reason.** The framework packages expose the custom elements, so they belong next to them: one repository keeps them under the
same proofs, the same version and the same review. npm workspaces do it with the package manager the repository already uses,
and a folder per distribution target leaves room for them without moving the package again.

**Out of scope.** Creating or generating a framework package, and how the version moves the dependency between workspaces, which
is for the task of the framework packages. Adding `@slot`, `@csspart`, `@cssprop` or `@fires` to the components for the manifest.
Renaming the repository or the pipelines. Rewriting the history: the done tasks, the evidence and `docs/validation/angular-rc2/`
keep the paths of their time. Creating or changing a token.

**Status.** Agreed by Helielton and Elvys on 27/11/2026, at 11:00. It amends P03, which Indiane adopted on 24/08/2026, and P75:
her confirmation is requested in the review of the pull request that brings this decision. Reviewed in that pull request; the
merge is the approval.

**Annotation of 01/12/2026.** P146 amends item 1 (the workspaces become `["packages/*", "apps/*"]`) and item 9 (a framework
package adapts the custom elements to its platform, with no markup, CSS or visual of its own). The text above stays as it was
written.

---

## P145 — The behaviors package `@iatec/nephos-behaviors`, private and bundled into `@iatec/nephos` (extends P03 and P144)

**Technical conflict.** The components re-implement the same behavior file by file. The roving tabindex of
`nph-toggle-group` and `nph-toolbar` is the same code; `nph-radio` and `nph-tabs` repeat its arithmetic; six components
carry their own typeahead; four listbox popups carry the same `revealActive`; and the comment of `nph-popover` says it in
words: "copied: there is no shared helper". The copies already diverge, and every fix is made once per copy. The tests
repeat the same keyboard checks in each component, all in a browser. P03 fixes the layout of a component and allows
`src/shared/` only when the piece requires it, P144 item 9 says a framework package carries no behavior, and the
`AGENTS.md` write table lists no other package: no decision says where shared behavior lives.

**Decision.** Agreed by Helielton on 30/11/2026, in the session that planned task `DSA-135`.

1. **The package.** `packages/behaviors`, named `@iatec/nephos-behaviors`, `private: true`, `sideEffects: false`. It is
   never published and is never a dependency of a published package: `@iatec/nephos` does not list it in `dependencies`
   or `peerDependencies`. Its `exports` point to the TypeScript source, and the library build of `@iatec/nephos` inlines
   it, as it inlines `d3` in `nph-chart` (DSA-101).
2. **Three layers.** `src/core/` is pure: it compiles with `lib: ["ES2022"]` and no DOM types, so a `document`,
   `HTMLElement`, `KeyboardEvent` or `setTimeout` there fails the typecheck. It receives keys as data (`KeyInput`) and the
   clock and the timers as parameters, and it reads no global, clock or randomness of its own. `src/dom/` holds the thin
   bindings that need the browser. `src/testing/` holds the test helpers and the contracts by WAI-ARIA pattern. The package
   has no `lit` and no other framework: it is framework-free, as the core of ui-sdk is.
3. **The adapter of Lit** is code of the Web Components package, in
   `packages/web-components/src/components/controllers/`, and a component imports it by a relative path. It is inside
   `src/components` on purpose: the declaration build of `@iatec/nephos` has `rootDir: "src/components"`, and a relative
   import of a file outside it, such as `src/shared/`, fails with TS6059. The folder has no `nph-` prefix, so the library
   build, the package proof and the manifest do not take it for a component; its declaration is emitted next to the
   others. An adapter is a function that registers a plain object with `host.addController(...)`; it exists only where a
   behavior has a lifecycle to clean, such as a set of managed elements, and it declares its own return type, so no type of
   the behaviors package reaches a published declaration. A behavior with no lifecycle is a function the component calls.
4. **Style of the code.** Functions composed, not classes or mixins. Iteration with an explicit stack, not recursion. No
   effect when a module is imported: a document listener is installed lazily and counted. Each behavior stands alone and
   does not import another; the component composes them. The names follow the vocabulary of ui-sdk (`create*` for a
   stateful behavior, `use*` for an adapter, `bind*` for a DOM binding), which, with zag.js, is a design reference only:
   no code is copied and neither is a dependency.
5. **The public contract does not change.** A type of the behaviors package appears only in a `private` member, so it
   never reaches a published `.d.ts`; a migrated component gains no reactive property and no state. `test-package.mjs`
   fails if a file of `dist/`, a declaration or `custom-elements.json` names the package.
6. **Tests.** `src/core` runs in a Vitest project with the `node` environment: P21 item 5 asks for a real browser because
   layout and focus need one, and the pure core has neither. `src/dom` and `src/testing` run in the browser project. A
   component test checks its pattern with one contract call; a contract proves it fails when the behavior is broken on
   purpose before it replaces the copied checks.
7. **Floating UI.** `@floating-ui/dom` (MIT) is the positioning library of the floating layer, used only in `src/dom`,
   bundled like the rest, in task `DSA-136`. This decision does not install it.
8. **No CSS changes.** The package changes behavior and accessibility only; the CSS of the components stays as it is.
9. **A migration is identical.** A component moves to a behavior with no change of behavior: what differs between the copies
   today becomes an option, set by each component to the value it uses. Unifying a difference is a decision of the design
   owner, recorded apart.

**Reason.** A behavior written once is fixed once and tested once, without a browser for the part that is only arithmetic.
Keeping the core pure and the adapter next to Lit leaves the core usable by any later output, and keeping the package
private and inlined leaves the published package, its exports and its peers as they are.

**Out of scope.** Publishing the package. Any change of behavior or of CSS. The floating layer, the dismiss stack and
presence, which are `DSA-136`. Form association, grids, trees, drag and the other families, which are later tasks.

**Status.** Agreed by Helielton on 30/11/2026. Reviewed in the pull request that brings it; the merge is the approval.

---

## P146 — The Angular package `@iatec/nephos-angular`, the proof app and the rules that allow them (amends P144 items 1 and 9; extends P75 and P145)

**Technical conflict.** The Angular applications of IATec use the custom elements of `@iatec/nephos` and the rc.2 validation
found what a template alone cannot give them: no typed inputs or outputs, no integration with Angular Forms (B-19), `href` that
reloads the page in the Router (P0#4), and overlays that need the life cycle of the framework. Four current rules stop the fix.
P144 item 9 says a framework package "carries no behavior of its own", and the package needs dependency injection, forms,
routes and the life cycle of overlays. `AGENTS.md` and `design.md` §1 rule 2 forbid writing anything with Angular without telling
writing a component apart from adapting one. P144 item 1 fixes the workspaces as `packages/*`, which has no place for an
application. The table of `AGENTS.md` lists no directory for the package or for the app, and an agent never writes outside it.
No decision records the form of any of this, so the next task would be invention.

**Decision.** Brought by task `DSA-141` on 01/12/2026, from the plan of `DSA-140` to `DSA-160`.
1. **What the package is.** `@iatec/nephos-angular`, in `packages/angular`, adapts the custom elements of `@iatec/nephos` to the
   Angular platform: injection, forms, routes and the life cycle of overlays. It has no markup, CSS or visual of its own.
   Keyboard, focus and ARIA stay in the components and in `packages/behaviors` (P145). This is the new wording of P144 item 9.
   A component is still written only in Lit.
2. **Workspaces.** `["packages/*", "apps/*"]` (amends P144 item 1). `apps/angular-poc` is a private Angular application that
   proves the package; it is never published and `npm pack` of the workspaces does not include it. The change of the root
   `package.json` is made by the task that creates the app (`DSA-155`).
3. **Dependencies.** As P144 item 6 says, the `devDependencies` of Angular stay in the root `package.json`. The package declares
   only peers: `@angular/core`, `@angular/common`, `@angular/forms`, `@angular/router` and `@angular/cdk`, all `^22.3.0`,
   `rxjs`, and `@iatec/nephos` at the exact version of the package (P144 item 7, lockstep).
4. **TypeScript `~6.0` at the root** (`DSA-140`, merged in PR #237). `@angular/build`, `@angular/compiler-cli` and
   `ng-packagr` 22.3 accept only `typescript >=6.0 <6.1` (checked in the registry on 01/12/2026), so a second compiler in the
   tree would depend on how npm hoists it. TypeScript 7 is out: its package exposes no stable compiler API, which the Angular
   compiler needs.
5. **Tooling.** One `angular.json` per project, next to its `package.json`, and none at the root. Angular CLI only, with no Nx and
   no Analog. The package is built by `ng-packagr` through `@angular/build:library`, and the tests run through
   `@angular/build:unit-test` (Vitest in headless Chromium). The `tsconfig` files of the package do not extend the root one:
   its `useDefineForClassFields: false` is for Lit.
6. **Names.** A directive is `Nph<Name>Directive`, with the suffix, because `Nph<Name>` is the class of the element. Its selector
   is the tag of the element. Inputs and outputs are camelCase (`text`, `nphChange`); a native event (`change`, `input`) is never
   an output.
7. **Configuration.** `provideNephos(...features)`, built with `makeEnvironmentProviders`, the way `provideRouter` and
   `provideHttpClient` are: a repeated feature throws, and the defaults of a feature merge over the defaults of the components,
   never replace them. `provideNephos` and `withLabels` are in the primary entry point, which registers no element.
   `withToasts` lives in `/toast`, `withRouterIntegration` in `/router` and `withDialogDefaults` in the entry point of the dialog
   controller, so an application that does not use a service does not load its code. The entry point of each element imports
   only `@iatec/nephos/<tag>` and the entry points it composes.
8. **Routes.** The native `RouterLink`, `RouterLinkActive` and `isActive()` stay the way to use routes. The package adds only
   `withRouterIntegration()`, the `NphRouterLinks` directive and `injectRouterHref()`, and every navigation ends in
   `router.navigateByUrl`. `nph-card` and `nph-hover-card` are used with the native `routerLink`, with no `hostDirectives`. The
   cancelable `nph-navigate` event on the pieces with `href` is a new API: it stays a pending item of the code owners, and would
   replace only the listener of `NphRouterLinks`.
9. **Where the events come from.** The source code of the components (`new CustomEvent<T>('nph-...')`, resolving the constant),
   not the manifest alone: the manifest lists an event fired through a constant by the name of the constant and gives it no
   `detail`, and the global `HTMLElementEventMap` cannot give two details to one name (`nph-item-select`, `nph-toggle` and
   `nph-close` exist in more than one piece). The properties come from the manifest. A table in the generator lists every
   element that takes part in a form, with the kind of control and the event that carries its value, and the generator checks
   it against the manifest and the source.
10. **Form controls.** The form of the integration with Angular Forms (a control for Signal Forms only, or a control and an
    accessor) was decided with tests in `DSA-144`: see the amendment of 01/12/2026 below. The
    integration never writes `invalid` on a control and sets neither `required`, `label` nor `description`: `nph-field` owns
    them.
11. **Generated code.** `@lit-labs/gen-wrapper-angular` is not published (404 in the registry on 01/12/2026), so the generator is
    written here, in `packages/angular/scripts/generate.mjs`, and runs as `npm run generate:angular` after `build:lib`. Its
    output is under `packages/angular/<tag>/`, committed, marked with the notice of generated code and never edited by hand. The
    pipeline fails when the committed files differ from the output, when the source fires an event with no output, and when
    the generator cannot resolve an element or a table.
12. **Fallbacks.** The custom elements stay usable without the package and with `CUSTOM_ELEMENTS_SCHEMA`, as `docs/consuming.md`
    teaches today. A service called without the feature that configures it fails in development with a message that names what
    is missing. An unbound input never writes `undefined`: the default of the component stays.
13. **A destructive confirmation waits for `nph-alert-dialog`.** The sheet of `nph-dialog` says not to use the dialog to confirm
    a destructive action. `NphAlertController` (`DSA-154`) is built only when `nph-alert-dialog` exists, and the package never
    builds an alert on `nph-dialog`.
14. **The rules of the repository.** `AGENTS.md`, `design.md` §1 rule 2 and `GOVERNANCA.md` say a framework package adapts the
    custom elements and a component is written only in Lit. `AGENTS.md` lists `packages/angular/`, `packages/angular/scripts/` and
    `apps/angular-poc/` among the places the agent may write, and `packages/angular/nph-*/` among those it never writes.
    `npm run test:naming`, `npm run test:spelling` and the language proof read `packages/angular` and `apps/angular-poc`. The
    interface texts of the proof app are in Portuguese, in one dictionary,
    `apps/angular-poc/src/app/core/messages/messages.pt-BR.ts`, as the pt-BR dictionary of Storybook is. A word of it that the naming proof reads
    is an exception of class `ui-text` in `scripts/naming-exceptions.json`, with the keys of the dictionary in English (an
    exception covers a key or a value, not a variable), written by `DSA-155` together with the file (an exception for a file
    that does not exist is an unused exception and fails), and the spelling ignores its path. Every name in the code is
    English (P64). The branch prefixes of `contributing.md` need no change.

**Reason.** The adaptation to Angular is code that only Angular can prove, and one repository keeps it under the same proofs,
the same version and the same review as the elements it adapts (P144). Generating it from the manifest and the source keeps one
source of truth per element, and the generated files in Git let a review see what a change of a component does to the package.
Entry points per element keep an application from registering the rich text editor, which bundles Lexical, because it used a button.

**Out of scope.** Server-side rendering and hydration. Test harnesses. `[(open)]` with `model()`. The sheet and the card of
Ionic. Custom animation. The alert with inputs. Publishing the package, the version script and the pipeline of publication
(`DSA-160`; P75 item 4 stays true for `@iatec/nephos`, which ships custom elements only). The form of the form controls
(`DSA-144`). The event for the end of the entry and of the exit of `nph-dialog` (`DSA-142`). A React or Vue package.

**Amendment of 01/12/2026 (DSA-144): the form of the form controls.** The spike of `DSA-144` (tests in
`packages/angular/src/form-controls.spike.spec.ts` and `scripts/test-production-forms.mjs`; the table of answers in
`docs/operacao/evidencias/DSA-144/spike-2026-12-01.md`) ran on Angular 22.3.0 and decided item 10.
1. **Controls only, with no `ControlValueAccessor`.** A directive on the element whose `value` (or `checked`) is a `model()`, with a
   `touch` output and the inputs of the field it takes, is found by `[formField]`, `formControl`, `formControlName` and `ngModel` alike,
   in development and in a production build. An accessor also works with `[formField]`, but it would be a second class per element for
   no gain, and it would hide `touched` and `disabled` behind callbacks. The spike ran on 22.3.0, the floor of the peer range
   `^22.3.0`; an older version was not tried.
2. **One directive per element.** For an element of kind `value`, `checked` or `group` in `scripts/form-controls.json`, the generator
   writes the control instead of the plain directive, not beside it. Two directives on one host both declare `value`, and the compiler
   types the field against both (a range slider failed with `Type '{ start, end }' is not assignable to type 'number'`).
3. **Names the field owns.** The compiler refuses, on a `[formField]` host, any attribute or binding named `errors`, `dirty`,
   `disabled`, `disabledReasons`, `hidden`, `invalid`, `name`, `pending`, `readonly`, `touched`, `max`, `maxLength`, `min`, `minLength`,
   `pattern`, `required`, `value` or `checked` (NG8022). So the control declares only the ones it needs to receive (`disabled`, `name`,
   `min` and `max` of a number control) and never `invalid`, `required`, `errors`, `touched` or `dirty`: Angular writes every declared
   one, and a declared `invalid` marks the control with no message, which `nph-field` forbids (item 10).
4. **What the generator builds.** The value rises on `input` when the element fires it and on `change` otherwise, because waiting for
   `change` leaves the field stale and valid while the person types. `touch` comes from `focusout` of the host. The checkbox keeps
   `checked` as the model and gives its `value` the input name `submitValue`. A group of `nph-radio` is a directive on the container,
   with the value of the checked radio. `nph-slider` single mode has a number `value`; range mode needs a `{ start, end }` model and
   its own directive, and its bounds, `min` and `max`, are banned names: how the bounds enter is a decision of `DSA-148`.
   `nph-multi-combobox` copies its list on every read, and the control compares nothing by reference. `nph-toggle-group` is not a
   control (it has no `disabled`).
5. **The reset.** `form.reset()` of a form with `ngModel` or `formGroup` reaches the model through `NgForm`, and both end empty, not at
   the literal `value` attribute. With `[formField]` nothing tells the field, so the control reads the element again after the `reset`
   event of its form. `field.reset()` and `control.reset()` write the element.
6. **The error stays in the app.** The app derives the message of `nph-field` from the state of the field; the field writes `invalid`.
   The control never does.
7. **Without a control.** A directive with inputs only, which is what the generator writes today, fails: `[formField]` throws NG01914
   and `formControl` throws NG01203 in development and a `TypeError` on `writeValue` in a production build.

**Amendment of 01/12/2026 (DSA-148): the generated controls.** `DSA-148` builds what the amendment above decided and closes the four
decisions it left open. The spike is not rewritten.
1. **One class per element, beside the plain one.** The entry point of each element of kind `value`, `checked` or `group` in
   `scripts/form-controls.json` exports `Nph<Element>ControlDirective` (the group of radios, `NphRadioGroupDirective`) in the same file
   as the plain `Nph<Element>Directive`. The control answers to `formField`, `formControl`, `formControlName` and `ngModel`; the plain
   one takes the complement of that selector (`:not([formField]):not(...)`), so the two never sit on one host and an element used with
   no form keeps its plain directive. Both have the same `exportAs`. An application that binds a form to the element imports the
   control; the plain directive is still the one for an element with no form. Each file imports only its own `@iatec/nephos/<tag>`,
   Angular and `@angular/forms/signals`, so the entry points of `DSA-149` stay independent.
2. **The bounds.** `min` and `max` are the names the field owns, and the control declares them: with `[formField]` they come from the
   rules `min()` and `max()` of the field, and with `formControl`, `formControlName` and `ngModel` they are plain inputs. For a range
   control (`nph-slider`, `nph-date-picker`) their write type is `unknown` and a value that is not the type of the bound is ignored,
   because Angular types the `min` of a field with the type of the whole value and a field of `{ start, end }` would not compile
   otherwise. No alias and no new name is created.
3. **The range.** `nph-slider` and `nph-date-picker` have one control each, with the model `value` of type `Nph<Element>Value`: the
   number or string in `single` mode and `{ start, end }` in `range` mode, chosen by the `mode` of the element at the time of each read
   and write. A second directive for the range is not written: it would need a selector on a static `mode="range"` that a binding
   `[mode]` does not match.
4. **The group of radios.** The directive on the container is `[nphRadioGroup]`, exported as `NphRadioGroupDirective` from the entry
   point of `nph-radio`. Its value is the `value` of the checked radio, `disabled` reaches every radio, and `nph-radio` and the cards
   of `nph-rich-option` with `control="radio"` are its radios, found at each write and when a radio is added or removed. It declares no
   `name`: the radios keep the `name` that groups them.
5. **`nph-tree-select`.** One control with the model `value` of type `string | string[]`: the id in `single` and `search` modes and the
   list in `multiple` mode, which maps to `values` of the element.
6. **The reset.** With `[formField]` the control listens to `reset` on the form of the element and reads the element again one task
   later (`setTimeout`, not a microtask: a reset started by the person's click runs its steps after the listeners have returned).
   With `formControl`, `formControlName` and `ngModel` it does nothing, and `FormGroupDirective` and `NgForm` reset the control. A
   `formControl` outside a `formGroup` is not reset by a native form: the element goes back to its default and the control keeps its
   value.
7. **Not controls.** `nph-switch`, `nph-toggle-group` and `nph-togglebutton` are `none` in the table: they get no control, and
   `nph-toggle-group` has no `disabled` (A-14 of the triage of rc.2).
8. **Proof.** `npm run test:angular` runs `src/form-controls.spec.ts`, generated from the table, with seven tests of every control in each
   of `[formField]`, `formControl` and `ngModel`; `src/form-controls.integration.spec.ts` for the special cases; the unit tests of the
   generator; the two bindings the compiler must refuse on a control; and `scripts/test-production-forms.mjs`, which builds the
   control of `nph-input` for production and drives it with the four forms directives. A control of the table with no profile in
   `CASE_PROFILES` (`scripts/form-control-render.mjs`) fails `npm run generate:angular`.

**Status.** Brought by `DSA-148` on 01/12/2026. Reviewed in the pull request that brings it; the merge is the approval.

**Amendment of 02/12/2026 (DSA-149): the entry points.**
1. **Declared in `exports`, not in `ng-package.json`.** The library builder of the package, `@angular/build:library` 22.3, takes the
   entry points from the `exports` field of `packages/angular/package.json` and does not read a `ng-package.json` in a subfolder (that
   is the discovery of `ng-packagr` run directly, which this package does not use). The generator writes that field: `.` is
   `./src/public-api.ts` and each element of the manifest is `./<tag>`, whose file is `<tag>/<tag>.directive.ts`. No other field of
   `package.json` is generated.
2. **One bundle per entry point, with no shared chunk.** The output folder has one `fesm2022` file and one declaration file per
   entry point. Each element bundle imports, of the library, only `@iatec/nephos/<tag>`, and outside it only `@angular/core` and
   `@angular/forms/signals`. No entry point composes another today, and the primary one imports no element.
3. **Inputs, models and outputs are typed by name.** A declaration file must name the type of every public field; with one entry
   point per element, a field typed by inference (`input<NphTreeTable['actions']>()`) failed with TS2883 because the type lives in
   another element. The generator writes the type of each field (`InputSignal<NphX['y'] | undefined>`, `ModelSignal`, `OutputEmitterRef`)
   and imports those names as types.
4. **`sideEffects`.** `["./fesm2022/iatec-nephos-angular-nph-*.mjs"]`: the bundle of an element registers it through its bare
   import, which a bundler would drop under `sideEffects: false`, and the primary bundle has no side effect. Proved by
   `scripts/test-entry-points.mjs`: with `false`, a bare `import '@iatec/nephos-angular/nph-badge'` registers nothing.
5. **`pack:check`.** `npm run pack:check -w @iatec/nephos-angular` runs `publint --strict` and `attw --profile esm-only` on the output
   folder, in the Test job after `pack:dry`. The root `pack:check` stays on `@iatec/nephos`, because the Build job does not build the
   Angular package.
6. **`routerLink` reads the element when it is created.** `RouterLink` of Angular 22.3 decides in its constructor whether the host is
   a link, from `customElements.get(tag)?.observedAttributes` including `href`. The guide in `packages/angular/README.md` tells the
   application to import the directive of the element in the component that uses it; `src/router-link.spec.ts` proves both cases.
7. **Proof.** `npm run test:angular` builds the package, checks its output folder (`scripts/entry-points.test.mjs`), and builds for
   production a fixture that imports the package by name (`scripts/test-entry-points.mjs`): on load only the elements of the first
   screen are registered, a route with `loadComponent` and a `@defer` block register theirs on demand from their own chunk, an element
   named as a type only is not registered, and no bundle carries Lexical. The fixture is built from a copy at the root of the
   repository, because inside `packages/angular` the name of the package resolves to its own sources through `exports`.

**Status.** Brought by `DSA-149` on 02/12/2026. Reviewed in the pull request that brings it; the merge is the approval.

**Amendment of 02/12/2026 (DSA-160): the version, the publication and the guide.** `DSA-160` takes what the first decision left out of
scope, "publishing the package, the version script and the pipeline of publication".
1. **Lockstep.** `@iatec/nephos` and `@iatec/nephos-angular` have the same version, and the peer dependency of the Angular package on
   `@iatec/nephos` is that exact version (item 3), so a consumer never installs the two at different release candidates. `npm run version:rc`
   moves `@iatec/nephos` with `npm version` (`--workspaces-update=false`: the exact peer still names the old version at that
   moment, and the default update looks it up in the registry and fails with 404) and then runs `scripts/version-lockstep.mjs`, which
   writes the version and the peer in `packages/angular/package.json` and the three values in `package-lock.json`. `npm run version:check`
   (`--check`) fails when they differ, and runs in the Test job and in the version guard of Build. The script is the file this decision
   adds to `scripts/`; it has a `--self-test`. The private packages `@iatec/nephos-behaviors` and `@iatec/nephos-angular-poc` are not published
   and do not take part.
2. **What is packed.** `@iatec/nephos-angular` is packed from the output folder of `ng-packagr`, `packages/angular/dist/nephos-angular`,
   with `npm pack ./packages/angular/dist/nephos-angular`, and never from `packages/angular`, whose `exports` point to TypeScript. The
   output folder carries the README (`ng-package.json` `assets`), the LICENSE (`postbuild`), the `publishConfig` (the registry and the `rc`
   tag, the same as `@iatec/nephos`) and only peers. `scripts/entry-points.test.mjs` proves each of these. A `prepack` in the source package
   would not run on the output folder, so there is none. The proof application `apps/angular-poc` is private and is never packed or published.
3. **The pipeline.** Build runs `generate:check`, `build:angular` and `pack:check` for the Angular package, packs the two tarballs into the
   artifact `npm-package` and fails if there are not exactly two. Test keeps `test:angular`. Publish resolves both tarballs by name, refuses
   a pair whose versions or peer differ, refuses a prerelease that is not `-rc.N`, and refuses to start if either version already exists in
   the feed; then it publishes `@iatec/nephos` first and `@iatec/nephos-angular` second, both with the same dist-tag. If the second publish
   fails after the first succeeded, the first version stays in the feed (Azure Artifacts versions are immutable), and the next `rc.N` is the
   fix, as for any failed release. The generated directives are checked against the generator in Build, before the package is packed.
4. **`latest`.** The registry gives `latest` to the first version ever published of a package, whatever `--tag` says (the annotation of
   07/11/2026 of P75). `@iatec/nephos-angular` is expected to behave the same on its first publication; this is checked in the feed after it
   and recorded in `docs/release.md`.
5. **The guide.** The Angular section of `docs/consuming.md` and its translations, and `packages/angular/README.md`, replace the guidance to use
   `CUSTOM_ELEMENTS_SCHEMA`, which stays as the way to use the elements without the package. `docs/consuming.md` described every component event as
   declared in `HTMLElementEventMap`, which is not true of every element: the finding is a note for the owners,
   `docs/validation/angular-poc/events-outside-the-event-map.md`, and the guide uses the outputs that the package types.
6. **The findings.** B-19 and P0#4 of the rc.2 validation are recorded as resolved in `docs/validation/angular-rc2/README.md`, with the
   date, the owner and the evidence; `triage.md` receives only a note of supersession.

**Status.** Brought by `DSA-160` on 02/12/2026. Reviewed in the pull request that brings it; the merge is the approval.

**Annotation of 02/12/2026 (DSA-154).** Item 13 holds. Task `DSA-154` (`NphAlertController`) was removed from the queue by Helielton on
02/12/2026, because `nph-alert-dialog` does not exist and nobody schedules it; the task file is in the Git history. The package still has no
alert controller and never builds an alert on `nph-dialog`. When `nph-alert-dialog` exists, a new task opens with its own number.
**Amendment of 14/12/2026 (proposal, this pull request): a component per element, with plain inputs and no `effect`.** *Conflict:* item 6 names every generated
class `Nph<Name>Directive` "because `Nph<Name>` is the class of the element", and the generated class wrote each input to the element with an `input()` signal and
an `effect()`: two objects and one closure per input, a write that waits for the next change detection, and 418 KB of source for 70 elements. `@ionic/angular` 9.1.0
and `@stencil/angular-output-target` 1.6.0 generate a component (`selector` of the tag, `template: '<ng-content></ng-content>'`) whose inputs are properties that
write to the element when Angular binds them. Angular 22 has `OnPush` as the default (`ChangeDetectionStrategy.Eager` is the other one), so the component sets no
change detection. *Proposal:*
1. **A component per element.** Each element and each block is `Nph<Name>Component`, in `<tag>/<tag>.component.ts` (`blocs/<tag>/<tag>.component.ts` for a block),
   a `@Component` whose `selector` is the tag (the complement of the forms selector for an element that has a control, as the amendment of DSA-148 says), with the same `exportAs`,
   the same `element` field, the same outputs, and `hostDirectives: [NphRouterLinks]` on the same three elements. It replaces `Nph<Name>Directive`, which no longer
   exists. `Nph<Element>ControlDirective` and `NphRadioGroupDirective` are still directives, because they are: the control is added to an element that has `[formField]`,
   `formControl`, `formControlName` or `ngModel`, and the group is added to a container. The README and `docs/consuming.md` say "component" for the first and
   "control directive" for the second.
2. **A setter per input, no `effect`.** An input is `@Input() set severity(value)` that writes `element.severity` unless the value is `undefined`, with a getter that
   reads it back; a boolean input is `@Input({ transform: booleanAttribute })`, so `<nph-button disabled>` is still `true`. An input that is not bound is never
   written, and one bound to `undefined` writes nothing, as before (the generated `elements.spec.ts` binds every input to `undefined`). `strictTemplates` types a
   binding as before: `scripts/test-types.mjs` still rejects its 13 wrong bindings, with the same messages.
3. **The control keeps signals only for what the form writes.** `disabled`, `name`, `min`, `max` and `submitValue` stay `input()` signals with an `effect`, because Angular
   Forms sets them through the signal (`RECEIVED_FIELD_NAMES`), as do `value` and `checked`, which stay `model()`. Every other input of a control is a setter.
   `[formField]`, `formControl`, `formControlName` and `ngModel` work as DSA-148 proved: the 525 tests of the package, which include the generated spec of every control through
   the three APIs, pass with no assertion changed, only the class names.
4. **Not the runtime of Ionic and Stencil.** Their `ProxyCmp` defines the accessors on the prototype from a list of names, in a file the generated components import. Here
   an entry point cannot import a file of another one, and importing it from the primary entry point would break DSA-149: each element imports only its own
   `@iatec/nephos/<tag>` and the bundles share no chunk, which `scripts/entry-points.test.mjs` proves. A setter written in each component has the same effect at run time
   with no shared code, and the compiler types it with no declaration merging.
*Measured on the output of `npm run build:angular`:* the bundles of the elements go from 795,297 to 471,901 bytes (`nph-button`, 6,914 to 3,489; `nph-input`, 19,105 to 12,355),
and from 55,178 to 45,362 bytes together, gzipped. *What changes for a consumer:* the class to import (`NphButtonComponent`), and an input is no longer a signal of the
instance (`save.severity()` becomes `save.severity`, which reads the property of the element). The package is a release candidate, so no deprecation period is kept. The
documents and the proof app are updated in the same pull request; the evidence of the tasks before this date keeps the old names, as written.
*Review:* in the pull request that brings it; the merge is the approval.
---
## P147 — The React package `@iatec/nephos-react`: wrappers made with `@lit/react` and the hooks of the platform (extends P144 and P146)

**Technical conflict.** `docs/consuming.md` teaches React 19 to use the tag directly, and that leaves three gaps a template alone
cannot close: TypeScript does not know the tag or its properties, an `nph-` event needs a `ref` and a listener written by hand, and
the viewport (the compact layout below `md`) has to be read again by each application. P146 gave Angular a package for the same
gaps and left "A React or Vue package" out of scope, and `AGENTS.md` lists no directory for a React package, so the next task
would be invention.
**Decision.** Brought by task `DSA-168` on 03/12/2026, at the request of the code owners.
1. **What the package is.** `@iatec/nephos-react`, in `packages/react`, adapts the custom elements of `@iatec/nephos` to React:
   typed components, typed events and hooks. It has no markup, CSS or visual of its own. Keyboard, focus and ARIA stay in the
   components and in `packages/behaviors` (P145). A component is still written only in Lit. The wording of P146 item 1 holds.
2. **`@lit/react`.** Each component is made by `createComponent` of `@lit/react` (`^1.0.8`), the library of the Lit team for this.
   It sets each prop as a property of the element and binds the events listed to it. The package depends on it, as a
   dependency and not a peer, because it is runtime code that the consumer never writes. `react` is a peer (`^19.0.0`); the
   `devDependencies` of React stay in the root `package.json` (P144 item 6).
3. **Generated, from the same facts as Angular.** `@lit-labs/gen-wrapper-react` is not the source: the generator in
   `packages/react/scripts/generate.mjs` reuses the readers of the Angular one, so the properties come from the manifest and the
   events and their `detail` come from the source of the component (P146 item 9). It writes `packages/react/src/elements/<tag>/<tag>.ts`,
   committed, marked with the notice of generated code and never edited by hand. `npm run generate:react` runs after `build:lib`, and
   `npm run generate:check -w @iatec/nephos-react` fails when the committed files differ from the output or when an element, an
   event or a detail type cannot be resolved.
4. **Names and entry points.** The component of `<nph-button>` is `NphButton`, exported from `@iatec/nephos-react/nph-button`, one
   entry point per element, as `@iatec/nephos/nph-*` does. The class of the element is exported beside it as the type
   `NphButtonElement`, for a `ref`. The primary entry point registers no element: importing the wrapper imports the element.
5. **Events.** Each `nph-` event is a prop named `on` and the PascalCase of the event, `nph-tab-change` is `onNphTabChange`, typed
   `CustomEvent<Detail>`; an event with no detail is `CustomEvent<null>`. Each native event the element fires is a prop too, typed
   `Event`: `input` and `change` on every element, and the others the source fires (`cancel`, `error`, `scroll`, `resize`,
   `beforematch`). React 19 does **not** bind `onInput` or `onChange` on a custom element, because its change plugin knows only the
   native controls (checked in `packages/react/src/elements.test.ts`), so the wrapper binds them itself; `onClick`, `onFocus` and
   `onBlur` stay the ones of React. A handler runs only for the event of the element itself, never for the same event of an element
   inside it (`nph-item-select`, `nph-toggle` and `nph-close` exist in more than one piece, and `input` and `change` bubble): the
   check is `event.target === event.currentTarget`, in `src/internal/own-events.ts`, and an event that crosses a shadow root is
   already retargeted to its host. A form control takes `value` or `checked` as a prop and `onInput` or `onChange` for what the person
   types, so the form table of Angular (`form-controls.json`) is not reused and no integration with a form library is built.
6. **React 19.** The peer is `^19.0.0`. React 18 and earlier do not pass a prop to a custom element as a property, and the
   wrapper of `@lit/react` does not cover a native event there. `docs/consuming.md` keeps its text for those versions.
7. **The platform hooks.** `useNphMediaQuery(query)`, `useNphCompact()` and `useNphAtLeast(breakpoint)`, the equivalent of `NphPlatform`
   of Angular, built on `useSyncExternalStore` with one `MediaQueryList` per query. The breakpoints are written by the generator from
   `tokens_breakpoint` in `design.md`, in rem, as the media queries of the components write them.
8. **The provider and the services.** `<NphProvider>` is the equivalent of `provideNephos`: `labels` (the texts the services write on
   the elements, already localized), `toasts` (mounts the one `nph-toast-region`, with the defaults of the toasts), `dialogs` (the surface
   every dialog starts with), `navigate` and `basePath` (the router) and `onError`. The hooks `useNphToast()` and `useNphDialog()` give
   the controllers, the same object on every render, in the format of the controllers of Ionic that P146 follows (`create`, `present`,
   `dismiss`, `update`, `onDidDismiss`). The overlays are the same ones of the Angular package, written again for React in plain DOM:
   they build no queue, no position and no live region. The code of `nph-dialog`, `nph-notification` and `nph-toast-region` is
   loaded on demand, when a service first needs it, and `preload()` on each controller loads it ahead, on the intent of the person. A hook
   outside the provider throws and names the hook. The code follows the rules of `vercel-react-best-practices` that apply to a client-only
   package (re-render, bundle and JavaScript); the `server-*` rules do not apply.
9. **The content of a dialog is React.** `create({ heading, render, data })` renders `render(overlay)` in a portal into the `nph-dialog`,
   inside the provider, so it keeps the context of the application and uses hooks. `useNphDialogOverlay()` gives the overlay (`data`,
   `dismiss`), `useNphDialogState()` its state, and `<NphDialogFooter>` renders its children in the `footer` slot, in a box with
   `display: contents`, because the slot takes only direct children of the dialog. The dialog opens only after the content is
   committed, so the focus rule of the component finds the fields. An unmount of the provider closes every open dialog.
10. **The router.** The package knows no router. `navigate(to)` of the provider receives the address inside `basePath`, with the search and
    the hash, for the click on a link that an element draws from data: `nph-sidebar`, `nph-breadcrumb`, `nph-navigation-menu`, and any
    element with `data-nph-router-links` (the tables with link cells). It follows the rules of `RouterLink.onClick` that the Angular
    package follows: main button only, no modifier key, `target` empty or `_self`, same origin, no `download`, no fragment of the same
    page, inside the base. `nph-file-upload-item` never takes part: its `href` is a file.
11. **Server.** On the server and before hydration the hooks of the platform answer `false`, so the page renders the wide layout first.
    Server-side rendering of the wrappers (`@lit-labs/ssr-react`) is out of scope.
12. **Tests.** The wrappers, the hooks and the services are tested in Chromium, through the `vitest.config.ts` of the package, run by
    `npm run test:react`. The root `npm test` does not run them, because they import the built `@iatec/nephos`. The generator has its
    own test with `node --test`.
13. **The proof app.** `apps/react-poc`, private and never published, is a Vite application with React Router: the shell with the
    sidebar (mobile mode on `useNphCompact()`), and the dashboard, orders and settings pages of `apps/angular-poc`, written again with
    the wrappers, the provider, the toast and the dialog. It imports the packages from their built output, as an application that
    installed them would. Its interface texts are in Portuguese, in one dictionary, `messages.pt-BR.ts`, as P146 item 14 says.
14. **Private for now.** The package is `private: true`. It is not packed or published, and it is not in the lockstep of
    `scripts/version-lockstep.mjs`; the version of `package.json` is that of `@iatec/nephos`. The pipeline builds and tests it.
15. **A new component and a new block bring their wrappers.** Every new component and every new block is a Web Component and is delivered in
    the same pull request with its Angular directive and its React component, written by the two generators and committed. The pipeline
    fails when either differs from the output (`generate:check`), and `npm run test:react` fails when a property or an event of an
    element is missing from its wrapper, when the two packages cover different elements, when the elements that draw links from data
    differ, and when a form control of the Angular table has an event the wrapper does not bind.
16. **The rules of the repository.** `AGENTS.md` lists `packages/react/`, `packages/react/scripts/` and `apps/react-poc/` among the places
    the agent may write, and `packages/react/src/elements/` among those it never writes. `npm run test:naming` and the language proof
    read `packages/react` and `apps/react-poc`; the naming proof reads `.tsx` files since this decision, with its self-test case.
**The generator of the Lit team.** `@lit-labs/gen-wrapper-react` (0.3.5, with `@lit-labs/cli` 0.6.6) was run on `packages/web-components` on
03/12/2026 and is not the source of the wrappers. It runs only with a `tsconfig` that emits JavaScript: the analyzer asks the compiler for the
`.js` of each source, and `tsconfig.build.json` has `emitDeclarationOnly`, which gives "Could not determine output filename". With such a
`tsconfig` it wrote 71 files, and none of them is usable:
- `tagName: 'undefined'` in all 71. The components register with `customElements.define(TAG, Class)` after `customElements.get(TAG)`, and
  the analyzer reads only `@customElement('literal')` and `customElements.define('literal', Class)`.
- `events: {}` in all 71. The analyzer takes events from `@fires` in the JSDoc, and the components have none: they fire with
  `dispatchEvent(new CustomEvent(...))`. No `nph-` event and no native event (`input`, `change`) reaches a prop, and React 19 binds neither
  `onInput` nor `onChange` on a custom element.
- The import is `@iatec/nephos/dist/nph-tabs/nph-tabs.js`, a path the `exports` of the package does not allow (`@iatec/nephos/nph-tabs` is).
- It has no filter for the event of a child (`ownEvents`), no table of the elements and no test.
Using it would mean a `@fires` on each of the 70 components, a literal tag in each one, and a script that rewrites every file it writes, which is
the generator this package has already, with a second tool in front of it. It generates the same call, `createComponent` of `@lit/react`, which is
the part the package takes from the Lit team. To revisit when the analyzer reads `TAG` constants and `dispatchEvent`, run, from a folder with the
two packages installed and a `tsconfig` that extends `tsconfig.build.json` with `emitDeclarationOnly: false`:
`npx lit labs gen --framework=react --package=<that tsconfig> --out=<folder>`, and count the files with `tagName: 'undefined'`.
**Fidelity.** The generated wrapper of an element has no code of the Angular package: `packages/react/scripts/lib/read.mjs` reads the
manifest and the source by itself, so a change to one generator cannot break the other.
**Reason.** `@lit/react` is the way the Lit team gives React a custom element, so the package keeps one maintained behavior for
properties and events and writes only what is ours: which elements, which events and which details. Generating it from the manifest
and the source keeps one source of truth per element, as P146 does, and a new element reaches React and Angular from the same change.
**Out of scope.** Publishing the package, the version script and the pipeline of publication. `nph-alert-dialog` (P146 item 13 holds).
Server-side rendering and hydration. React 18 and earlier. An integration with a form library. A Vue package. The command palette,
the breadcrumb and the rich text editor in the proof app.
**Status.** Brought by `DSA-168` on 03/12/2026. Reviewed in the pull request that brings it; the merge is the approval.
**Annotation of 07/12/2026 (DSA-179).** "A Vue package" in the out-of-scope list above is superseded by P151, which adds `@iatec/nephos-vue`. The text above stays as it was
written.
**Amendment of 14/12/2026 (proposal, this pull request): one reader and one writer for the three generators.** *Conflict:* P147 item 3 and its fidelity
paragraph, and P151 item 3, say the generators of the React and Vue packages share no code with the Angular one, "so a change to one cannot break the other".
What that cost is in the repository: `packages/react/scripts/lib/read.mjs` and `packages/vue/scripts/lib/read.mjs` were two copies of the same 340 lines, and
the Angular generator held a third copy of the functions that read the manifest and the source (the events and their `detail`, the superclass chain, the
exports of a module, the breakpoints). A fix to how an event is read had to be made three times and could be made in one. *Proposal:* the reading and the
writing that are the same move to `scripts/wrapper-read-lib.mjs` (the manifest, the source, the errors of each generator) and `scripts/wrapper-write-lib.mjs`
(the tags, the context of an element, the file of breakpoints, the `exports` of the React and Vue packages, and the write and `--check` of the generated
files), and the helper of the two parity tests to `scripts/wrapper-parity-lib.mjs`. The render of a wrapper stays in each package, because what a wrapper is
made of is what makes the package; nothing a package publishes changes, and the output of the three generators is byte for byte the one before. The
independence P147 wanted is kept by two proofs that do not depend on the implementation: `generate:check` of each package compares the committed files with the
output, and `npm run test:generators` proves that Angular, React and Vue resolve every element of the manifest to the same events, details and inputs. The
`v-model` table of Vue stays its own and shares nothing with the form table of Angular (P151 item 5). *Review:* in the pull request that brings it; the merge is
the approval.
## P148 — `nph-dialog`: the event `nph-open-change`, fired when the entry and the exit have finished (extends P87)
**Technical conflict.** `nph-dialog` has only `nph-close`, which fires before the dialog closes and can be canceled. Nothing says that the entry or the exit
has finished, so whoever opens the dialog from code and has to remove the element, return a promise or restore the focus after the exit must guess the
duration of the animation. The Angular `NphDialogController` reads `--nph-motion-exit-duration`, a value copied out of the component. Only the component
knows when its transition ended, so this is API of the component (item B-03 of `docs/validation/angular-rc2/triage.md`).
**Decision.** Brought by task `DSA-142` on 03/12/2026. The shape was decided by Helielton, a code owner, on 02/12/2026
(`docs/operacao/evidencias/DSA-142/decision-two-events-2026-12-02.md`); the documentation was accepted by Indiane on 03/12/2026
(`docs/operacao/evidencias/DSA-142/figma-docs-accepted-2026-12-03.md`).
1. **One event.** `nph-open-change`, with `detail { open: boolean, source }`. It follows the `nph-<noun>` pattern of `nph-change` and `nph-close`. The two
   events with the names of Ionic were considered and not built: one event is one surface in the sheet and in the manifest, and the `toggle` event of the
   native dialog and popover also carries the new state.
2. **When it fires.** Once per change of `open`, after the transition has finished: `open: true` after `motion/enter-duration` and `open: false` after
   `motion/exit-duration`, both `motion/reduced-duration` with reduced motion. The duration is read from the computed style of the window, so the event
   follows the CSS and no value is copied. It also fires when `open` changes from code, and never twice for the same change. Setting `open` to the value it
   has fires nothing.
3. **`source`.** `escape`, `close-button`, `backdrop`, `open-key` or `command-run` when the exit follows an `nph-close` that was not canceled (the origin of
   that event), and `none` when the code changed `open` and for every entry.
4. **Not cancelable.** It bubbles and crosses the shadow root. The cancelable moment stays `nph-close`.
5. **Order.** For an exit asked by the person, `nph-close` comes first and `nph-open-change` after the exit. `open: false` is said last: the window has left
   the top layer, the page is released and the focus has gone back to the element that had it.
6. **Interrupted transitions.** A close that comes before the entry finished fires no `open: true`; its exit still fires `open: false`. Opened again
   during the exit, the dialog stays open and the exit says nothing; the entry is announced if it has not been yet. A dialog removed from the page while open
   or during its exit fires `open: false` once. A dialog the browser refused to show, or an invalid one, fires nothing.
**Reason.** The consumer needs one signal for "the transition ended", and the controller of the Angular package can build `onDidPresent` and `onDidDismiss` on
it with a check of `open`.
**Out of scope.** The event in another piece (the dropdown menu, the tooltip, the navigation menu: other tasks of B-03), the `[(open)]` binding of Angular, a
change to `nph-close`, to `requestClose` or to the focus, and moving the Angular controller to the event.
**Status.** Brought by `DSA-142` on 03/12/2026. Reviewed in the pull request that brings it; the merge is the approval.
## P149 — `nph-button`: the text in the default slot, and the `text` property deprecated (amends P68)
**Technical conflict.** P68 gave `nph-button` no slot and its text in the `text` property, because the button drew its own text inside its root to
name itself. The proof of DSA-166 (`docs/operacao/evidencias/DSA-166/slot-name-proof-2026-12-02.md`) read in Chromium that the name of a native
`<button>` is computed over the flat tree, slotted nodes included, so the text the consumer writes as content is the name and nothing has to be copied.
The property costs the consumer an unusual API: every framework writes text between tags, and Angular had to bind `[text]` on every button.
**Decision.** Brought by task `DSA-166` on 03/12/2026. Indiane accepted the documentation on 03/12/2026, for plain text only
(`docs/operacao/evidencias/DSA-166/figma-docs-accepted-2026-12-03.md`, frame `1197:5449`, `COMPONENT_SET` `461:13009`).
1. **The text is the content.** `<nph-button>Save</nph-button>`. The button draws a default `<slot>` where it drew the text, inside the same
   `<span class="text">`, so the look does not change: `text/label-md`, one line, the same spaces and icons. The accessible name comes from the
   slotted text; `aria-label` and `aria-labelledby` stay out of the button with text.
2. **Plain text only.** Bold, a counter or other markup inside the label is not part of the contract. A counter, if needed, comes back as a new request
   with a place of its own, decided in Figma.
3. **Icon only.** A button whose slot holds no text (only spaces and comments count as none), with no `text` and one icon, is the icon-only button of
   P86, named by `label`; its slot is not drawn. The button reads its light DOM before it draws and watches it (a `MutationObserver` on its children
   and their text), so text added, edited in place or removed after the first render switches between the two forms.
4. **Invalid input.** The rules of P68 and P86 hold with "text" read as "the slot holds text or `text` is set": no text and no icon is the mount,
   with no error; no text and two icons, no text and one icon without `label`, and `circular` with text draw nothing and emit `console.error` in
   development.
5. **The `text` property.** The code follows the recommendation of PD1 of `DSA-166`, which stays open until Helielton answers it: kept for one release candidate as the fallback of the slot: the slot wins over it, and with the slot empty the
   property is drawn as before. Setting it emits `console.error` in development, once per page. It is removed before 5.0.0, in its own task.
6. **Unchanged.** `description` and its `aria-describedby` (P127), `label`, the icon-only button (P86), the events, the tokens, the variants and the
   states. The Angular directive keeps its `text` input while the property exists. The pieces of the repository that draw an `nph-button` write
   their text as its content.
**Reason.** Web Awesome, Material Web, Spectrum, Ionic, Carbon and Fluent take the label of the button as its contents, and the platform computes the
name from it. One release candidate of overlap lets each product move without a breaking change inside the rc line.
**Out of scope.** Markup inside the label, a named slot for a counter, removing the `text` property, and the same change in another piece (the
`text` of `nph-togglebutton`, `nph-badge`, `nph-chip` and the others stays).
**Status.** Brought by `DSA-166` on 03/12/2026. Reviewed in the pull request that brings it; the merge is the approval.
## P150 — The blocks live in `src/blocs`, apart from the components, and a block may draw into its light DOM (extends P03, P144, P146 and P147)
**Decision.** Where the code of a block is, in the three packages, and the one exception to open Shadow DOM that the App launcher block needs.
1. **Source folder.** A block is a Web Component like any other (`nph-` prefix), but its code lives in `packages/web-components/src/blocs/<tag>/`,
   with the same four files as a component (`<tag>.ts`, `.css`, `.stories.ts`, `.test.ts`, plus the `.demo.ts` when the stories need one). A block
   imports the components it is made of by `../../components/<tag>/<tag>`. `src/components/` keeps only components.
2. **What does not move.** The public names. The build still writes the flat `dist/<tag>/<tag>.js` and `dist/<tag>/<tag>.d.ts`, so the `exports`
   pattern `./nph-*` of `@iatec/nephos`, and the manifest paths are the same as before (only the Storybook story IDs of the blocks change, below).
   The build reads both folders (`vite.config.lib.ts`, `tsconfig.build.json` with `rootDir: "src"`, the analyzer globs); `scripts/build-lib.mjs`
   flattens the declarations that `tsc` writes under `dist/components/` and `dist/blocs/`, and rewrites the `../../components/` specifiers of a
   block's declaration to `../`.
3. **The wrappers follow.** The Angular generator writes the directive of a block to `packages/angular/blocs/<tag>/<tag>.directive.ts`, and the React
   generator writes its wrapper to `packages/react/src/blocs/<tag>/<tag>.ts`. The entry point name is the same (`@iatec/nephos-angular/<tag>`,
   `@iatec/nephos-react/<tag>`): the Angular `exports` point to the new file, and the React `exports` get one explicit entry per block, which wins over
   the `./nph-*` pattern. A block is the element found in `src/blocs`; nothing else marks it. The folders of the blocks already in the repository
   (`nph-page-header`, `nph-filter-bar`, `nph-empty-and-loading-states`) moved with no change of code.
4. **Light DOM for `nph-app-launcher` (M-PD18).** `nph-popover` looks its trigger up by `id` in its own root (P111). The App launcher block draws the
   popover and its trigger lives in the top bar, so a popover inside a shadow root of the block would never find it. The block therefore renders into
   its own light DOM (`createRenderRoot() { return this; }`), so the popover and the trigger share a root, and adopts its stylesheet once in the root
   that holds it (`adoptedStyleSheets`, with a `<style>` as the fallback), as `nph-label` does with its global style (P62.1). Every selector of that
   stylesheet starts with the tag, which a test proves. Every other block and every component keeps the open Shadow DOM of P01.
**Reason.** A block is not reusable in any context: it solves a situation, and the repository already keeps its spec apart (`fichas/blocos/`). The code
folder says the same thing, and the generators and the verifier can tell the two levels by the folder instead of by a list. The light DOM is the only way
to keep `nph-popover` unchanged and still draw the panel from a trigger outside the block.
**Storybook.** The four blocks are titled `Blocs/<tag>/Validation` (story IDs `blocs-<tag>-validation--…`), in a `Blocs` group after `Components`; the
sidebar and claim keys of the three dictionaries follow.
**Out of scope.** A
`nph-popover` that accepts a trigger of another root; the same exception for another block, which needs its own decision.
**Status.** Brought by `DSA-163` on 03/12/2026. Reviewed in the pull request that brings it; the merge is the approval. M-PD18 stays open for Helielton
to confirm the light DOM or ask for a change in `nph-popover`.
## P151 — The Vue package `@iatec/nephos-vue`: wrappers made by a runtime of the package, `v-model` from a table of its own, the plugin and the composables of the platform (extends P144, P146, P147 and P150)

**Technical conflict.** `docs/consuming.md` teaches Vue 3 to use the tag directly, with `compilerOptions.isCustomElement` in the build, and that leaves
four gaps a template alone cannot close: the compiler has to be told that `nph-*` is a custom element, TypeScript does not know the tag, its
properties or its events, `v-model` on a custom element is the one of a text field (`value`, read on `input`) and does not fit `checked`, a radio
group, a date range or a list, and the viewport, the toasts, the dialogs and the router links have to be written again by each application.
P146 gave Angular a package for the same gaps and P147 gave one to React; both left "A Vue package" out of scope, and `AGENTS.md` lists no
directory for one, so the next task would be invention.
**Decision.** Brought by task `DSA-179` on 07/12/2026, at the request of the code owners. Decided in a conversation of 07/12/2026 with Helielton,
the code owner: one pull request, a `v-model` table of the package's own, the overlay code copied from React, and a host with `Teleport`. In a second message of the same day the other choices (the form of each `v-model`, who mounts the host, what `create` takes as content, the `.vue`
rule of the naming proof and the router) were left to the best fit, with Ionic Vue as the reference when a control is hard to bind; items 7, 9, 10 and 13 record them.
1. **What the package is.** `@iatec/nephos-vue`, in `packages/vue`, adapts the custom elements of `@iatec/nephos` to Vue 3: typed components,
   typed events, `v-model`, a plugin and composables. It has no markup, CSS or visual of its own. Keyboard, focus and ARIA stay in the components
   and in `packages/behaviors` (P145). A component is still written only in Lit. The wording of P146 item 1 holds.
2. **Vue 3.5 and above.** `vue` is a peer, `^3.5.0`; the `devDependencies` of Vue stay in the root `package.json` (P144 item 6). Vue 2 and Vue 3
   before 3.5 are not supported. The wrappers render the element with a string tag, so the compiler never meets an unknown tag: an application
   that uses them needs no `isCustomElement`. One that keeps `isCustomElement: tag => tag.startsWith('nph-')` renders the element itself and
   gets none of the wrapper (no types, no `v-model`), and the guide says so.
3. **A runtime of the package, generated wrappers.** There is no `@lit/react` for Vue, and `@lit-labs/gen-wrapper-vue` (0.4.2) is not the source for
   the reasons P147 gives for the React one: the analyzer reads neither `TAG` constants nor `dispatchEvent`. The package has one runtime,
   `defineNphElement` in `src/internal/define.ts`, and the generator in `packages/vue/scripts/generate.mjs` writes
   `packages/vue/src/elements/<tag>/<tag>.ts` (`src/blocs/<tag>/<tag>.ts` for a block, P150) from the manifest, the source of the component and
   `scripts/v-model.json`, with the notice of generated code, committed and never edited by hand. It has readers of its own
   (`scripts/lib/read.mjs`) and shares no code with the Angular or the React generator, as P147 item 3 says for those two.
   `npm run generate:vue` runs after `build:lib`, and `npm run generate:check -w @iatec/nephos-vue` fails when the committed files differ from the
   output, when an element, an event or a detail type cannot be resolved, and when the `v-model` table names an element, a property or an event
   that does not exist.
4. **Properties.** Each writable property of the manifest is a prop of the component and is set as a **property** of the element, never written as an
   attribute, when the vnode is created and after each update. A prop that is not given writes nothing, so the element keeps its default; a prop that
   goes back to `undefined` gets the default the element had on creation, which Vue does not do for a DOM property. A bare attribute of a template,
   `<nph-button disabled>`, reaches the wrapper as an empty string, which is false as a property: for the properties of type `boolean` the wrapper
   turns it into `true`, as Vue does for a native element. `icon-start` and `iconStart` are the same prop. `class`, `style`, `id`, `aria-*`, `slot` and
   the native listeners of Vue (`@click`) go to the element as Vue passes them.
5. **Names and entry points.** The component of `<nph-button>` is `NphButton`, exported from `@iatec/nephos-vue/nph-button`, one entry point per
   element and one explicit entry per block, as the other two packages have them. The class of the element is exported beside it as the type
   `NphButtonElement`, for a `ref`: `ref.$el` is the element. The type of the component is a constructor with `$props`, so `vue-tsc` checks a
   template and `h()` checks a call, and the interface of its events, `NphButtonEvents`, is exported by name. The primary entry point registers no
   element: importing the wrapper imports the element.
6. **Events.** Each `nph-` event is a listener, `@nph-tab-change` (`onNphTabChange`), typed `CustomEvent<Detail>`, and each native event the element
   fires is one too, typed `Event`: `input` and `change` on every element and the others the source fires. A listener runs only for the event of the
   element itself, never for the same event of an element inside it (`event.target === event.currentTarget`, the rule of P147 item 5).
7. **`v-model`, from a table of the package's own.** `packages/vue/scripts/v-model.json` lists, for each element that takes `v-model`, its models:
   the `name` (`modelValue` is `v-model="x"`, any other is `v-model:name="x"`), the `prop` of the element that holds the value, the `event` that says the
   person changed it, and the `kind`. The wrapper writes the model as the property, compares it with the element and not with the last write, and
   emits `update:<name>` with what it reads from the element when the event fires, before the listener of the application. The events follow Ionic
   Vue: a control that changes with each keystroke or while a handle is dragged updates on `input` (`nph-input`, `nph-textarea`, `nph-input-otp`,
   `nph-combobox`, `nph-slider`); a control that changes by a choice updates on `change` (`nph-select`, `nph-checkbox`, `nph-switch`, `nph-date-picker`,
   `nph-tree-select`, `nph-multi-combobox`, `nph-rich-text-editor`, so the editor is not written back while the person types) or on its own event
   (`nph-toggle-group`, `nph-togglebutton`). `nph-checkbox`, `nph-switch` and `nph-rich-option` hold a boolean in `checked`. `kind: radio` makes the model the
   value of the radio that is checked, as a native radio input does, and `by-control` is a radio when the `control` of `nph-rich-option` is `radio`. A
   list is compared by content, since some elements return a copy on every read. `nph-date-picker` in range mode and `nph-slider` in range mode take
   `v-model:start` and `v-model:end`, and `nph-tree-select` in multiple mode takes `v-model:values`. The table shares nothing with
   `packages/angular/scripts/form-controls.json`; `npm run test:vue` reads the Angular table only to fail when a form control has no `v-model` here,
   or a model holds a property or listens to an event the Angular control does not.
8. **The plugin.** `createNephos(options)` returns a Vue plugin that is also the object of the services, as `createRouter` does: `labels` (the texts the
   services write on the elements, already localized), `toasts` (mounts the one `nph-toast-region` with the application, with the defaults of the
   toasts), `dialogs` (the surface every dialog starts with), `navigate` and `basePath` (the router) and `onError`. Every option that is a value may be
   a ref or a getter, so the labels follow the language of the application. `nephos.toasts` and `nephos.dialogs` work outside a component. The code of
   `nph-dialog`, `nph-notification` and `nph-toast-region` loads on demand, and `preload()` on each controller loads it ahead. A composable called
   outside an application that uses the plugin throws and names itself.
9. **The overlay host.** The controllers are the ones of P147 item 8, in the format of the controllers of Ionic (`create`, `present`, `dismiss`,
   `update`, `onDidDismiss`), copied from `packages/react` and not shared with it: the two packages have one reason to change each, and a shared
   package would move the Angular and the React code as well. The content of a dialog is rendered by `<NphOverlayHost />`, which the application
   places once near the root, as `<ion-app>` is placed. The host teleports the content of each open dialog into its `nph-dialog` from inside the
   application, so the content keeps what the application provides: `provide`, the router, the i18n. `create({ heading, component, props, data })`
   takes a component, the format of the modal controller of Ionic Vue, or `render(overlay)` that returns vnodes; it throws when it has neither.
   `useNphDialogOverlay()` gives the overlay (`data`, `dismiss`), `useNphDialogState()` its state as a ref, and `<NphDialogFooter>` teleports its content
   into the `footer` slot, in a box with `display: contents`, because the slot takes only direct children of the dialog. The dialog opens only after
   the content is mounted, so the focus rule of the component finds the fields. `present()` rejects with an error that names `<NphOverlayHost />` when
   none is mounted. Unmounting the application closes every open dialog.
10. **The router.** The package knows no router and does not look for `$router`. `navigate(to)` of the plugin receives the address inside `basePath`,
    with the search and the hash, for the click on a link that an element draws from data, and follows the rules of P147 item 10 (the same
    `link-navigation.ts`, with the same list of elements, which `npm run test:vue` compares with the other two packages). With Vue Router it is
    `navigate: (to) => router.push(to)`; with Nuxt, `navigateTo`.
11. **The composables of the platform.** `useNphMediaQuery(query)`, `useNphCompact()` and `useNphAtLeast(breakpoint)` return a readonly ref, with one
    `MediaQueryList` per query and one listener for any number of readers; the query and the breakpoint may be refs or getters. The breakpoints are
    written by the generator from `tokens_breakpoint` in `design.md`, in rem. Where there is no `window` they are `false`.
12. **Tests.** The wrappers, the composables and the services are tested in Chromium, through the `vitest.config.ts` of the package, run by
    `npm run test:vue`, with the build of Vue that has the template compiler, so a template written as an application writes it is compiled in the test.
    The root `npm test` does not run them, because they import the built `@iatec/nephos`. The generator and the parity test have their own tests with
    `node --test`. The types are tested by the compiler, and the templates of the proof app by `vue-tsc`.
13. **The proof app.** `apps/vue-poc`, private and never published, is a Vite application with Vue Router: the shell with the sidebar (the mobile mode
    on `useNphCompact()`), and the dashboard, orders and settings pages of the other proof apps, in single-file components, with `v-model` on the filters,
    the dialog form and the settings form. It imports the packages from their built output. Its interface texts are in Portuguese, in one dictionary,
    `messages.pt-BR.ts`, as P146 item 14 says. `npm run test:naming` reads a `.vue` file: its `<script>` through the AST as TypeScript, each directive
    expression and `{{ }}` as code, and its template and `<style>` as markup and CSS, with a component in PascalCase read as the tag it renders. Known
    limit: the name that only a template declares (the alias of a `v-for`) is read where it is declared, not where it is used.
14. **Private for now.** The package is `private: true`. It is not packed or published, and it is not in the lockstep of `scripts/version-lockstep.mjs`;
    the version of `package.json` is that of `@iatec/nephos`. The pipeline checks the generated files, builds and tests it.
15. **A new component and a new block bring their Vue component.** Every new component and every new block is delivered in the same pull request with its
    Angular directive, its React component and its Vue component, written by the three generators and committed (`npm run generate:wrappers`). The pipeline
    fails when any of them differs from the output (`generate:check`), and `npm run test:vue` fails when the Vue and the Angular packages cover different
    elements, when the elements that draw links from data differ, and when a form control of the Angular table has no `v-model`.
16. **The rules of the repository.** `AGENTS.md` lists `packages/vue/`, `packages/vue/scripts/` and `apps/vue-poc/` among the places the agent may write, and
    `packages/vue/src/elements/`, `packages/vue/src/blocs/` and `packages/vue/src/platform/breakpoints.ts` among those it never writes. The language and
    the naming proofs read `packages/vue` and `apps/vue-poc`.
**The influence of Ionic Vue.** The package follows Ionic Vue where Vue has no rule of its own: a wrapper per element that declares one `modelProp` and one
update event (item 7), a plugin installed with `app.use` that holds the configuration (item 8), and imperative controllers with `create`, `present`,
`dismiss` and `onDidDismiss` that take a component and its props (item 9). It does not follow it in the lazy loader, which this package does not have:
each wrapper imports its element.
**Reason.** Vue already sets a property of a custom element and listens to its events, so what the package writes is only what is Nephos: which
elements, which events and which details, the models of the controls, and the services. Generating it from the manifest and the source keeps one source of
truth per element, as P146 and P147 do, and a new element reaches the three packages from the same change.
**Out of scope.** Publishing the package, the version script and the pipeline of publication. `nph-alert-dialog` (P146 item 13 holds). Server-side
rendering and Nuxt (the composables answer `false` on the server). Vue 2 and Vue 3 before 3.5. An integration with a form library (VeeValidate,
FormKit). A named slot written with `v-slot`: an element takes `slot="..."` on the child, as in Angular and React. A package shared by the overlays of
the three packages. The command palette, the breadcrumb and the rich text editor in the proof app.
**Status.** Brought by `DSA-179` on 07/12/2026. Reviewed in the pull request that brings it; the merge is the approval.
**Annotation of 14/12/2026.** "Shares no code with the Angular or the React generator" in item 3 is superseded by the amendment of 14/12/2026 in P147: the three generators share one reader and one writer. The text above stays as it was written.
## P152 — The agent skills: where they live, how they reach a consumer, their language and the source of each statement (extends P75, P144 and P151)
**Technical conflict.** An agent that builds a screen with Nephos reads `design.md`, the sheets and `docs/consuming.md`, which are written for the
contributors of this repository. It has no short, loadable guide that says which component to pick, which token to use, how the three framework packages
differ, or what the library does not do. Two ways fail: a skill written by hand repeats a rule of a sheet and goes stale at the next change, and a skill kept
in `.claude/` or `.agents/` is ignored by Git (`.gitignore`) and never reaches a person who installs the package. The repository also has no recorded place
for a directory of skills, and a new top-level directory is invented structure (`AGENTS.md`, "Where the agent may write").
1. **Source location.** The source of every skill is `skills/<name>/` at the repository root, tracked by Git, one directory per skill with a `SKILL.md`
   (front matter `name` and `description`) and its files. The name starts with `nephos-`. `.claude/`, `.agents/` and `.kiro/` hold local tools and cannot
   hold the source.
2. **Delivery to a consumer.** *Superseded by the amendment of DSA-190, at the end of this decision.* The skills ship inside `@iatec/nephos`, the package every consumer already installs: `@iatec/nephos-angular`,
   `@iatec/nephos-react` and `@iatec/nephos-vue` each declare it as an exact peer dependency. No package is created for the skills and no package needs a new
   dependency. The `prepack` of `packages/web-components` copies `skills/` into the package and the `postpack` removes the copy, the pattern it already uses
   for the README files and `LICENSE`; `files` lists the copied directory and `.gitignore` ignores it. The check of the package (`test:package`) proves the
   skills are in the tarball. The change of the package is DSA-190, not this decision.
3. **How a consumer uses them.** *Superseded by the amendment of DSA-190, at the end of this decision.* The consumer links or copies `node_modules/@iatec/nephos/skills/<name>` into the skills directory of its agent. The package
   writes nothing outside its own folder: no `postinstall`, no installer. `docs/consuming.md` says it (DSA-191).
4. **Language.** Decided by the requester on 07/12/2026. The text of every skill is English, and each skill tells the agent to answer in the language of the
   person it is talking to. The rest of the repository keeps P64.
5. **Source of each statement.** A skill holds no copy of a component rule written by hand. The per-component and per-block content, and the tokens, are
   generated into `skills/<name>/references/` from `fichas/**/*.md`, `custom-elements.json` and `packages/web-components/src/tokens/source/*.tokens.json`
   (DSA-181 and DSA-182). By hand go only the process, the decision trees and the framework binding, and each of those cites the section of `design.md`,
   the sheet or the decision it comes from. A skill never names a token, component, property or event that the sources do not hold.
6. **Maintenance.** A new or changed component or block regenerates its reference in the same pull request. A `--check` command fails when a reference is
   stale, a link is broken or a name does not exist (DSA-181); the pipeline runs it, as it runs `generate:check` for the wrappers (P146, P147, P151).
7. **Scope.** As many skills as needed, covering the design contract, the choice of component, every component and block, the use in Angular, React and Vue,
   and the composition of a screen. Layout and composition use only what this repository holds: `design.md` section 2f, the shell, the grid and the documented
   blocks. No layout template is invented. A skill is accepted against a versioned set of evaluation scenarios written before the skill (DSA-183).
8. **React and Vue.** `@iatec/nephos-react` and `@iatec/nephos-vue` are private and not published (P147, P151). Each framework skill says so and keeps the
   no-package path of `docs/consuming.md`.
9. **The rules of the repository.** `AGENTS.md` lists `skills/<name>/` among the places the agent may write, and `skills/*/references/` among those it never
   writes by hand. The naming, language and spelling proofs read `skills/` when DSA-181 adds the generator.
**Alternatives considered.** (a) A package only for the skills: rejected, the requester asked not to install a package for them and `@iatec/nephos` already
reaches every consumer. (b) The source in `.claude/skills/`: rejected, it is ignored by Git and tied to one agent. (c) Skills written only by hand:
rejected, they would repeat the sheets and go stale. (d) Skills only in the repository, with no delivery: rejected, a consumer outside the repository would
get nothing.
**Reason.** One source in Git, one copy in the package every consumer has, and generated content for everything that already has a canonical source. It is
the model of the wrappers (P146, P147, P151) applied to documentation: a single truth per statement and a command that fails when it drifts.
**Out of scope.** Writing any skill, the generator, the check and the evaluation runner (DSA-181 to DSA-189). The change of `prepack`, `files` and the package
check (DSA-190). The contribution guide, the hook and the translated documentation (DSA-191). An installer or a `postinstall`. A skill for the contributors of
this repository.
**Open item.** `AGENTS.md` and `GOVERNANCA.md` listed only the first twelve components as implemented; DSA-192 corrects it.
**Status.** Brought by `DSA-180` on 08/12/2026. Reviewed in the pull request that brings it; the merge is the approval.
**Amendment of 08/12/2026 (DSA-190), items 2 and 3.** Decided by the requester: the skills stay in `skills/` at the root of the repository and do not go inside
`@iatec/nephos`. `files`, `prepack` and `postpack` of `packages/web-components` do not name `skills/`, and the package check `test:package` fails when `files`
or a pack script names it or when the files an `npm pack` would send hold a path under `skills/`. The framework packages gain nothing. A consumer outside the
repository takes `skills/<name>/` from a clone or a checkout of the repository, at the tag that matches the version of `@iatec/nephos` it uses, and links or
copies the folder into the skills directory of its agent; nothing is installed and no script writes outside the repository. No package, artifact or installer
is created for the skills. The text of `docs/consuming.md` that says this is DSA-191. Open item: a consumer that cannot clone the repository has no way to
get the skills; a separate artifact of the pipeline would be a new decision.
**Amendment of 10/12/2026 (DSA-202), items 5, 7 and 9.** Decided by the requester: a seventh skill, `nephos-code-style`, is added for the code of an application that
uses Nephos (TypeScript in Angular, React and Vue): names, folders by feature, import order, size, flow, types, errors, comments and performance habits, with the
configuration of the formatter and the linter. Three things change in the items above.
(a) Item 7 gains this scope. The skill does not choose a component or a token and does not copy a sheet.
(b) Item 5 holds in a different way for this skill. Nothing in it comes from the sheets or the manifest, so nothing is generated: the rules are written by hand, and
each one cites the style guide of its framework (Angular, Vue, React) or the Oxc documentation, or says that it is a choice of the skill. What the skill claims is
proved by running it: the code of every page of `examples/` passes `oxfmt --check`, `oxlint` with its type-aware rules and the type checker of its framework with
the shipped configuration (the run is in `docs/operacao/evidencias/DSA-202/`), and `scripts/skill-code-style.test.mjs` keeps the three configurations equal where
they must be equal.
(c) Item 9 gains folders. Besides `SKILL.md`, the hand-written files of `nephos-code-style` are `rules/`, `examples/` and `config/` (the configuration files:
`.oxfmtrc.json` and `.oxlintrc.json` per framework, `.editorconfig`, `.gitattributes` and `tsconfig.base.json`). `skills/*/references/` stays generated.
**Oxc is a tool of the consumer, not of this repository.** Oxfmt and Oxlint (with `oxlint-tsgolint`) are not dependencies of any workspace, run on no code of this
repository and are not in the pipeline. The skill only ships their configuration, for a project that has no style of its own; a project that has one keeps it. The
skill pins the tested versions (`oxfmt` 0.82.0, `oxlint` 1.97.0, `oxlint-tsgolint` 7.0.2009), because Oxfmt is a `0.x` release and its output can change.
**Alternatives considered.** (a) Prettier and ESLint: rejected by the requester, who chose Oxc alone. (b) ESLint only for the Angular and Vue templates, which Oxlint
does not read: rejected by the requester; templates are checked by review and the skill says so. (c) A CI test that installs the pinned Oxc versions and runs the
configuration: rejected for now, because it would add a dependency to a repository that does not use the tool; the equality test of the configurations needs none.
**Out of scope.** Running Oxc on this repository. Evaluation scenarios for this skill in `skills/evaluation/` (the runner has no group for them; a new group is a new
decision). A linter for Angular and Vue templates. A skill for the code of the contributors of this repository.
**Open items.** The configuration pins an Oxfmt `0.x` release: raising the version is a change of this skill and is proved again with the examples. The index table at
the top of this note has no row for P152; it is not added here.
**Status.** Brought by `DSA-202` on 10/12/2026. Reviewed in the pull request that brings it; the merge is the approval.
**Annotation of 14/12/2026 (P154).** "Running Oxc on this repository" in the out-of-scope list above is superseded by P154 for Oxlint, which now runs on the repository; the formatter, Oxfmt, still does not. The text above stays as it was written.
**Annotation of 14/12/2026 (P155).** "A skill for the code of the contributors of this repository" in the same list is not done: P155 adds two skills for the process and the audit of the contributors, not a code-style one, and the code style of this repository is Oxlint (P154). The text above stays as it was written.
**Amendment of 14/12/2026 (proposal, this pull request): a summary per piece, a check of the neighbor rules, and a hook with no model.** *Conflict:* an agent that
chooses between neighbors (button or split button, popover or popconfirm or dialog) opens the reference of each one, and a reference is the whole sheet: 91 files and
1,093,256 bytes, 12,014 on average and 24,638 at most (`nph-card`), most of it the constraint of each API entry, the accessibility and the tables of the manifest, which
choosing does not use. And the hook `review-skills-on-api-change` handed the review of the hand-written text to an agent, which does not give the same answer twice and
cannot be tested. *Proposal:*
1. **A summary beside each reference.** `skills/nephos-choose-component/references/summaries/components/<tag>.md` and `summaries/blocks/<name>.md`, written by the same
   generator from the same sheet: what it solves, use when, do not use when, the cited pieces that do not exist, the invalid combinations, the variants, the relations,
   the hints, and the API as name, type, values, requirement and default, with the slots and events of the manifest. It leaves out the constraint of each API entry, the
   accessibility, the states and the manifest tables, and links the full reference at the top and at the end. They are 453,364 bytes together, 4,982 on average and 8,963 at
   most. Nothing in them is written by hand, and `--check` fails when one is stale.
2. **The links go to the summary.** The tree of `SKILL.md`, `index.md`, `blocks.md` and `usage-evidence.md` link the summary of each piece, and `SKILL.md` says to choose with
   the summaries and to open the full reference before writing the tag. The generator fails when the skill leaves a summary out, as it did for the reference. The references
   keep their paths, so the links of the recipes and of the other skills hold.
3. **The neighbor rule is checked.** A line of the tree that names a neighbor (`Not for a file (nph-file-upload)`) fails when neither the sheet of the piece nor the sheet of the
   neighbor names it, by its tag or in words ("the Form section block"). The rule of a line cannot be one the sheets do not hold. It is a check of what the text names,
   not of what it means; whether a sentence is still true after a sheet changed is for a person.
4. **The hook is a command.** `scripts/skill-impact.mjs` compares, with the last commit (or `--base <ref>`), the contract of each sheet (the fields a skill depends on, not the
   constraint prose) and the public surface of each source (the keys of `static properties`, the events, the slots, parts and custom properties it declares), and prints the
   lines of the hand-written text that name each piece that changed: the SKILL.md files, the recipes, the rules, the examples and `skills/evaluation`, never `references/`. It
   prints nothing when no piece changed, and the same text for the same change. It does not read the file that was saved, because the documentation of the hooks does not
   say what the payload of a file trigger holds (https://kiro.dev/docs/hooks.md, read on 14/12/2026). The fix of a line is still made by the agent or a person, with the text
   of the hook as the list. `npm run skills:impact` runs it by hand, with `-- --base origin/v/5.0.0` for a whole pull request.
**Out of scope.** Deciding whether a hand-written sentence is still true (a person does it, from the list). Running an agent against `skills/evaluation`. A summary for the
design, token and framework references, which are already one file per topic.
**Status.** Brought in this pull request. Reviewed in the pull request that brings it; the merge is the approval.
## P153 — The React and Vue packages are published, in lockstep with `@iatec/nephos` and `@iatec/nephos-angular` (amends P147 item 14 and P151 item 14; extends P75, P144 and P146)

**Technical conflict.** P147 item 14 and P151 item 14 keep `@iatec/nephos-react` and `@iatec/nephos-vue` `private: true`, outside the lockstep and outside the pack of the
pipeline, while `docs/consuming.md` tells a React or Vue application to use the tag directly because the package is "not published yet". The two packages are complete
(generated wrappers, tests in a real browser, proof apps), and an application that wants the typed wrappers cannot install them. P146 already publishes the Angular package
from the same feed with the same version, so the three framework packages differ only in a flag.

**Decision.**
1. **Published, same feed, same tag.** `@iatec/nephos-react` and `@iatec/nephos-vue` lose `private: true` and get the `publishConfig` of the Angular package (the
   `IATec.Community` registry and the tag `rc`). The pipeline publishes them with the same dist-tag rule as the other two: `-rc.N` goes to `rc`, a stable version to
   `latest`, any other prerelease is refused.
2. **Lockstep of four.** The four packages have one version, and each framework package has an exact peer on `@iatec/nephos`. `scripts/version-lockstep.mjs` takes a
   list of followers (`packages/angular`, `packages/react`, `packages/vue`); `npm run version:rc` moves all of them, and `npm run version:check` and the Test stage fail
   when one differs, in its `package.json` or in `package-lock.json`.
3. **What is packed.** React and Vue are packed from their own workspace folder: `files` is `dist`, and `prepack` and `postpack` copy the `LICENSE` of the root in and
   out. Each has `pack:check` (publint and attw, as the Angular package) and the Build stage runs `generate:check`, the build and `pack:check` of both. The Build stage
   packs four tarballs and fails if there are not exactly four; the Publish stage resolves them by name, checks the lockstep of each, checks that no version exists
   in the feed before it publishes any, and publishes `@iatec/nephos` first.
4. **No new tool.** The monorepo keeps npm workspaces (P144). Lerna, Nx, Turborepo and changesets were considered and not adopted: the four packages move in lockstep
   by a rule that the 140-line script and the pipeline already prove, there is one build graph that `npm run` orders, and each of those tools would add a
   configuration and a dependency to solve problems the repository does not have (independent versions, a build cache, a changelog per package). The decision is
   reopened if the packages stop sharing a version or if the build time of the pipeline becomes a problem.
5. **The text that said "private".** `docs/consuming.md` (and its translations), the READMEs of the two packages, the skills `nephos-react` and `nephos-vue` and the
   generator of their references, `docs/release.md` and `AGENTS.md` say the packages are release candidates in the private feed, as they already say for Angular.
   Public publishing stays out of scope (P19, P75).

**Out of scope.** Publishing outside the private feed; a changelog per package; separate versions for the framework packages; the proof apps, which stay private.

**Status.** Brought by `DSA-197` on 08/12/2026. Reviewed in the pull request that brings it; the merge is the approval. The first publication of each package is checked in the
feed after the tag (`npm view <package> dist-tags`), as `docs/release.md` says; until that check has evidence, the item stays open.

## P154 — Oxlint runs on this repository, with its own configuration and a count of its warnings (amends the out-of-scope item of the amendment of DSA-202 to P152; extends P75)
**Technical conflict.** The skill `nephos-code-style` (DSA-202) ships a configuration of Oxlint for the application of a consumer, and left "running Oxc on this repository" out of
scope; `AGENTS.md` said the tools run on none of its code. The repository has more than 1,200 files, four packages, three proof applications and 40 scripts, and nothing reads
them but `tsc` and their own tests. The first run of the rules of the skill, with no change, gave 40,466 reports. Most of them were type-aware rules on tests and on
JavaScript, or style rules the code never followed; the ones left were real: five promises nobody awaited (`document.fonts?.ready.then(...)` in five components), a function nobody
called, a parameter passed through three functions to be read by a `void index` that never ran, two `!` where a narrowing was possible, a cycle between two scripts of the Angular
generator, and a `while` that waits for a dialog another component closes with no word on why.
**Decision.** Brought by the pull request of this note, at the request of the code owners.
1. **What runs.** `oxlint` 1.97.0 and `oxlint-tsgolint` 7.0.2009, pinned in the `devDependencies` of the root, the versions the skill proves. Linter only: Oxfmt is not adopted, because
   it would rewrite every file of the repository in one commit. `npm install` needs `--legacy-peer-deps` the first time, because `oxlint` declares an optional peer `vite-plus` whose
   own peer on `@vitest/browser-playwright` the root does not meet; the lockfile it wrote installs with `npm ci`.
2. **Its own configuration.** `.oxlintrc.json` at the root is the configuration of the skill with the differences listed in the file, each with its reason: no limit of 300 lines a
   file; `curly`, `import/no-unassigned-import`, `unbound-method` (Lit binds `this` in `@click=${this.onClick}`), `consistent-return` and `import/default` (the `?raw` of Vite) off;
   `eqeqeq` accepts `x == null`; tests, stories and demos, JavaScript and scripts have the overrides their code needs. The generated files are ignored: the tokens, the wrappers of the
   three packages and the references of the skills.
3. **Errors and warnings.** What the skill lists by name is an error, as in the skill. A rule the skill has at error, and the repository breaks in many places (`max-depth`,
   `max-lines-per-function`, `no-nested-ternary`, `prefer-template`, `promise/prefer-await-to-then`, `no-array-for-each`, `no-array-sort`, `require-await`), is a warning here, and so is each rule
   that only the three categories turn on and that is no bug (`no-shadow`, `no-unnecessary-type-assertion` and thirty more). The result is 0 errors and 2,389 warnings in 45 rules.
   A rule goes back to `error` when its count reaches 0.
4. **The count of the warnings.** `scripts/lint-baseline.json` holds how many warnings each rule reports, with the versions of the tools that counted them. `npm run lint:ratchet`
   fails on an error, on a rule that reports more than the baseline and on a rule the baseline does not have; it refuses to count before the four packages are built, because the type-aware
   rules read their declaration files and the count without them is another one (2,732 and 2,378 warnings). `npm run lint:ratchet -- --update` writes a lower baseline, and never a
   higher one without `--allow-increase`, which a new rule or a new version of the tools needs.
5. **What the first run changed in the code.** Only what a rule found and a line fixes: the five promises get `void`; the dead function of `scripts/skill-evaluation.mjs` and the unused
   parameter of `nph-participant-list` go away; `position.ts` takes `along` and `fit` as arguments instead of `!`; `GenerateError`, `inputDeclaration` and `inputSetter` of the Angular
   generator move to `packages/angular/scripts/render-inputs.mjs`, so `generate.mjs` and `form-control-render.mjs` stop importing each other; the loop of `nph-shell`, the `x = x` of a test
   and one import type say why in a `// oxlint-disable-next-line ... -- reason`; and `apps/angular-poc` names the `rootDir` of its two `tsconfig` files, which the type-aware rules
   require. No component changes its behavior.
6. **Where it runs.** `npm run lint` and `npm run test:lint` in the repository checks of `azure-pipelines.yml`, with `typecheck` and the naming proof; `npm run lint:ratchet` at the end of the
   Test job, after every build. `npm run lint:fix` applies the safe fixes of Oxlint.
**Out of scope.** A formatter. Raising a warning to an error, which each pull request that brings a count to 0 does for its rule. Fixing the 2,389 warnings. Linting the generated
files and the templates of Angular and Vue, which Oxlint does not read. A rule of its own for Lit.
**Status.** Brought in this pull request. Reviewed in the pull request that brings it; the merge is the approval.
## P155 — Two skills for whoever changes this repository, in `.kiro/skills/`, each with a script and scenarios written first (extends P152 and P154)
**Technical conflict.** The rule of how a change goes in is in `AGENTS.md`: a table of what goes by push and what goes by pull request, the proofs of each, the review of Copilot
and the rerun of the proofs on the final head. It has been broken twice in a way the base paid for (hotfixes #97 and #104), and an agent that reads the whole of `AGENTS.md` before every
commit does not apply all of it. The audit of a component has the same shape: the rules are in `design.md`, the sheet, `docs/behaviors.md` and the tests, nothing runs them together, and
most component tests already read their own CSS (`?raw`) for a literal, and no one reads every piece the same way, nor the sheet, the files and the wrappers beside it. The skills of P152 are for the consumer of Nephos and live in
`skills/`; nothing was for whoever changes it.
**Decision.** Brought in this pull request, at the request of the code owners.
1. **Where they live.** `.kiro/skills/<name>/SKILL.md`, the place Kiro reads for a workspace (https://kiro.dev/docs/skills.md, read on 14/12/2026), beside `.kiro/hooks/`. They are not in
   `skills/`, which is what a consumer takes from a clone, and are not shipped. `AGENTS.md` lists the folder among the places the agent may write.
2. **Two skills.** `nephos-pr-proof` says whether a change goes by push or by pull request and what to run, and `nephos-component-audit` audits a component or a block and writes a report
   with severity and `path:line`, editing nothing. Each follows the guidelines for authoring a skill (https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices, read
   on 14/12/2026): a description in the third person with what it does and when to use it, a `SKILL.md` under 500 lines, references one level deep, steps as a checklist, a script for what
   is deterministic, and evaluation scenarios written before the text, at least three.
3. **A script for what is deterministic.** `scripts/pr-proof.mjs` reads the changed files and prints their category, the flow and the proofs in order; the rule it encodes is tested against
   the table of `AGENTS.md`, so it cannot say what the rule does not. What the table leaves to judgment (a text fix that changes no rule, a decision already approved) it names and does not
   decide. `scripts/audit-component.mjs` checks the files of P03, the sheet and its keys and sections, the wrappers, and the CSS against A1, A2, A16, A24 and A32 and the removed focus and the
   motion. A violation fails it, a check does not, and an exception a decision allows is in `scripts/audit-component-exceptions.json` with where it is recorded. Run on the repository it
   finds 0 violations and 149 checks, with two exceptions applied (`nph-form-section`, DSA-175, and `nph-participant-list`, DSA-199); `nph-accordion-item` and `nph-file-upload-item` are read
   through the sheet of their parent, as P152 says.
4. **Scenarios first, and run.** `evaluation/scenarios.json` of each skill holds the requests and what is expected. The ones that can be decided by a script are run by `npm run
   test:dev-skills`: 8 of the proofs and 8 of the audit. The ones that need judgment (the keyboard, the API) are graded by a person against the answer, as `skills/evaluation/README.md`
   does. `scripts/dev-skills.test.mjs` also holds each skill to the format of Kiro and to the rules of authoring that a test can see, and that every command it names exists.
5. **The language proof reads them.** `.kiro/skills` is in the documentation groups of `scripts/language-lib.mjs` and in the files of `cspell.config.yaml`, so what the skills say is
   English and spelled like the rest of the documentation.
**Out of scope.** The audit as a gate of the pipeline: it is `npm run audit:components`, a command, and a pull request that wants it in `azure-pipelines.yml` records it. Deciding for
the person: the audit reports, the owners decide. Running an agent against the scenarios. Skills for the consumer (P152).
**Status.** Brought in this pull request. Reviewed in the pull request that brings it; the merge is the approval.
## P156 — The stable version `5.0.0`, published under `latest` (amends the out-of-scope item of P75; extends P144, P146 and P153)
**Technical conflict.** P75 left out of scope "a release that takes the `latest` tag", and the package contract enforces it:
`packages/web-components/scripts/test-package.mjs` fails on any version that is not `x.y.z-rc.N` and on a `publishConfig.tag` other than `rc`, and
`packages/angular/scripts/entry-points.test.mjs` asserts the tag `rc`. The pipeline already publishes a stable version under `latest`
(`azure-pipelines.yml`, the step that resolves the dist-tag), so the only thing between the release candidates and a stable version is the rule.
The four packages reached `5.0.0-rc.9` on `v/5.0.0`, with every task of `docs/operacao/tarefas/` done, and the products that consume them need a
version they can install without a tag.
**Decision.** Approved by Helielton on 22/12/2026, going from `5.0.0-rc.9` straight to `5.0.0`, without publishing `rc.9`.
1. **The version.** `@iatec/nephos`, `@iatec/nephos-angular`, `@iatec/nephos-react` and `@iatec/nephos-vue` are published as `5.0.0`, in lockstep
   (P144 item 7, P146, P153), with the exact peer on `@iatec/nephos`.
2. **The tag.** A stable version goes to `latest`; a release candidate keeps going to `rc`. `publishConfig.tag` of each package follows the version:
   `rc` for `x.y.z-rc.N`, `latest` for `x.y.z`. `test-package.mjs` and the tests of the Angular package check the pair, and any other prerelease
   stays refused, as in the pipeline.
3. **The release.** A pull request moves the four versions to `5.0.0` and `publishConfig.tag` to `latest`; after its merge, the tag `v5.0.0` on the
   merge commit is the release decision, as for a release candidate (`docs/release.md`). The feed is the same private feed; P19 and P75 on public
   publishing do not change.
4. **The documentation of the consumer.** `README.md`, `docs/consuming.md` and its translations, the READMEs of the framework packages and the
   skills install the version without the `@rc` tag, and no longer say the package is a release candidate.
**Out of scope.** Any public registry. A policy for the next versions (a patch, a minor, a new release candidate of `5.1.0`), which `docs/release.md`
describes only for this release. The license of the Font Awesome Pro artwork in a package, which P75 left to a later release.
**Status.** Brought in this pull request. Reviewed in the pull request that brings it; the merge is the approval.
---
## How to change one of these decisions

Do not change, replace or reopen P01, P02, P03, P17, P19, P20, P21, P62, P63, P64, P65, P66, P67, P68, P69, P70, P71, P72, P73, P74, P75, P76, P77, P78, P79, P80, P81, P82, P83, P84, P85, P86, P87, P90, P91, P92, P93, P94, P95, P96, P97, P98, P99, P100, P101, P102, P104, P105, P106, P107, P108, P109, P110, P111, P112, P113, P114, P115, P116, P117, P118, P119, P120, P121, P122, P123, P124, P126, P127, P128, P129, P130, P131, P132, P133, P134, P135, P136, P137, P138, P139, P140 or P141 without:

1. explaining the concrete technical conflict;
2. recording a change proposal;
3. requesting human review.

This applies to people and to agents.

## Where these decisions appear

| Document | What it says about them |
|---|---|
| [`../README.md`](../README.md) | Summary and pointer to this note |
| [`../AGENTS.md`](../AGENTS.md) | Mandatory reading rule before touching a component |
| [`../CLAUDE.md`](../CLAUDE.md) | Claude-only instruction; the common rule is in `AGENTS.md` |
| [`../GOVERNANCA.md`](../GOVERNANCA.md) | Current state of the repository |
| [`../design.md`](../design.md) | Foundations contract; §9 and §10 aligned with P03 and P17 |
| [`tokens.md`](tokens.md) | How P17 and P20 are applied: source, generation, consumption and validations |
| [`../fichas/<name>.md`](../fichas/) | How the decision reaches the component: contract, variants, states and tokens |
