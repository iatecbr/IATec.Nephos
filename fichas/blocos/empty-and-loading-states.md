---
piece: empty-and-loading-states
level: block
status: active
solves: >-
  Stands in place of the data of a list, table or area that has nothing to show yet, and tells
  the person what is happening: wait, nothing here yet, nothing found for the search, or the
  load failed. It shows that state and the one action that helps.
use_when:
  - "Loading, known shape: the shape of the content is known, such as the rows of a list."
  - "Loading, unknown shape: the shape of the content is not known."
  - "Fully empty: there is no record and no search or filter."
  - "No results: the search or the filter returned nothing, with Clear filters to undo it."
  - "Error: the load failed, with Try again. One line from 768 px of container, stacked below it."
  - "Inside the nph-data-table, only for the error: the component owns its loading and empty states."
do_not_use_when:
  - "With data on screen: the list or table shows the data and the block is not shown."
  - "As a skeleton for an empty state: use nph-empty."
  - "For the loading of a single piece, such as a button or a field: use the loading state of that piece."
  - "For a toast or a message that does not replace the data: use nph-notification."
  - "For the loading, fully empty and empty-by-search states of an nph-data-table: use the component's own states (loading, empty-heading, clear-label)."
api:
  state:
    type: enum
    values: [loading, loading-unknown, empty, no-results, error]
    required: false
    default: loading
    reflects: true
    constraint: >-
      The Figma `estado`. loading is the known shape (nph-skeleton lines), loading-unknown the
      unknown shape (nph-spinner with text), empty the fully empty, no-results the search with
      no result and error the failed load. The sixth value of the Figma set, the error on
      several lines, is not a state: it is the error below 768 px of container. Reflects because
      the internal CSS selects the layout of the state by it. A value outside the list draws
      nothing and emits console.error in development.
  lines:
    type: number
    required: false
    default: "3"
    reflects: false
    constraint: >-
      The number of skeleton lines of the loading state; the consumer decides it, the block
      defines the shape. A positive integer. Anything else draws nothing in the loading state
      and emits console.error in development.
  loading-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The waiting text, already localized by the consuming application: next to the spinner in
      loading-unknown, and the notice of the status region in both loading states. Without it
      the block still renders and emits console.warn in development, once, because the spinner
      would be the only signal.
  heading:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      What is missing, in empty and no-results: the heading of the nph-empty. Required in those
      two states; without it the nph-empty draws nothing. Says what is missing, never a vague
      word.
  description:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      What the person can do, in empty and no-results: the description of the nph-empty.
      Optional.
  count-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The result count of no-results, already localized, such as `0 results`. It is added to the
      notice of the status region and is not drawn.
  clear-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The text of Clear filters in no-results. With no text there is no button. The button is a
      sibling of the nph-empty, secondary outline, as in the nph-data-table.
  error-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      What happened and how to solve it, in error: the description of the nph-notification.
      Required in that state. Never guesses the cause.
  retry-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The text of Try again, in error. Required in that state: the error always has the action.
  event-nph-filter-clear:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fired on the host, bubbling, when Clear filters is pressed. The name and the meaning of
      the nph-data-table's own event. It carries no detail.
  event-nph-action:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The Try again event is the nph-action of the inner nph-notification, which is composed and
      reaches the host with detail action primary. The block adds no event of its own for it, so
      Try again and Clear filters stay apart (E-PD8).
variants:
  state:
    axis: appearance
    choose_when: "loading when the shape of the content is known; loading-unknown when it is not; empty with no record and no search; no-results when a search or filter found nothing; error when the load failed."
    do_not_combine_with:
      - "two states at once: each one replaces the data in the same area."
      - "a skeleton as the empty state."
  layout:
    axis: appearance
    choose_when: "The error is one line from 768 px of the container and stacked below it. The block chooses by the width it measures on itself, never by the window."
    do_not_combine_with: []
states:
  loading:
    token: "space/stack between the lines, space/section above and below"
    changes_for_user: "Static skeleton lines with the shape of the content; the host has aria-busy and the status region says the waiting text once."
  loading-unknown:
    token: "text/body-md and color/foreground for the waiting text, space/inline from the spinner"
    changes_for_user: "A medium spinner with the waiting text next to it; the status region says the same text once."
  empty:
    token: "space/section above and below"
    changes_for_user: "The nph-empty alone; the status region says its heading once."
  no-results:
    token: "space/stack between the nph-empty and the button"
    changes_for_user: "The nph-empty and Clear filters below it; the status region says the heading and the result count once."
  error:
    token: "space/section above and below"
    changes_for_user: "The inline notification with Try again, which is the alert; the status region stays empty."
business_rules:
  - "One state at a time, in the same area. With data on screen the block is not shown."
  - "One role=status region, always mounted before the messages and visually hidden; each state is announced once. The first render leaves it empty and fills it one frame later, so the text is a change of a mounted region."
  - "aria-busy is on the host while a loading state shows, and only there; it is not repeated on each piece."
  - "The alert of the error belongs to the nph-notification and is never repeated in the status region."
  - "The spinner is never the only signal: the waiting text goes next to it."
  - "The skeleton is static and has the shape of the final content."
  - "The block does not move the focus when a state appears (E-PD10): it stays on the control the person used. One exception: when Try again had the focus and goes away with the state change, the focus goes to the block, so it does not fall to the start of the page."
  - "The action goes outside the nph-empty. Clear filters is a sibling of it; the action to create, when there is one, is the button of the page."
  - "The table header, the pagination and the filter chips belong to the consumer, not to the block (E-PD2)."
  - "Inside the nph-data-table the block is mounted only for the error: loading and empty belong to the component (E-PD12)."
  - "The texts are consumer content, already localized; the block defines where they go."
domain_errors:
  - "The load failed: the error state with Try again."
tokens:
  above_and_below_the_state: space/section
  between_pieces_of_a_state: space/stack
  spinner_to_waiting_text: space/inline
  waiting_text: text/body-md
  waiting_text_color: color/foreground
ai_hints:
  - "Use nph-empty-and-loading-states in place of the data of a list, table or area that has nothing to show; set state, and put the texts in the properties."
  - "Use state loading when the rows have a known shape and loading-unknown when they do not; always give loading-label."
  - "Use no-results, with clear-label, when a search or filter found nothing; use empty when there is no record and no search."
  - "Use state error, with error-text and retry-label, when the load failed; listen to nph-action on the block for Try again and to nph-filter-clear for Clear filters."
  - "Inside nph-data-table use the block only for the error; use the component's own loading and empty states for the rest."
  - "Do not draw the table header, the pagination or the filter chips in the block: they belong to the page."
accessibility:
  semantics: "The block has one role=status region of its own, always mounted, and aria-busy on the host while loading. It creates no landmark or heading. The nph-notification of the error keeps its role=alert; the nph-empty has no role, and its illustration is decorative."
  accessible_name: "Clear filters and Try again are named by their visible text, as the nph-button does (WCAG 2.5.3). The spinner and its text are hidden from assistive technology: the status region gives the notice."
  keyboard:
    - "Only the controls of the state take focus: Clear filters in no-results, Try again in error. Loading and empty have none."
    - "Enter or Space on Clear filters fires nph-filter-clear; on Try again, nph-action."
  focus: "The block draws no focus of its own. It does not move the focus when a state appears; it only keeps it in the block when the control that had it, Try again, goes away with the state change (E-PD10, decided 2026-12-04)."
  contrast: "The waiting text uses color/foreground; each piece holds 4.5:1 by its own spec. The contrast of the block was not measured on its own (E-PD13); check it in the block stories."
  color_alternative: "Every message is text. The illustration of the nph-empty and the icon of the notification only reinforce it."
invalid_combinations:
  - "A state outside the five — the block draws nothing and emits console.error in development."
  - "lines that is not a positive integer in loading — the block draws nothing and emits console.error in development."
  - "A loading state with no loading-label — the block renders and emits console.warn in development."
  - "A button or a link inside the nph-empty."
  - "A spinner with no text next to it."
  - "The alert of the nph-notification repeated in the status region."
  - "An illustration in the error."
  - "The searched term repeated in the no-results heading, outside the nph-data-table (E-PD1, open)."
relations:
  combines_with: [nph-skeleton, nph-spinner, nph-empty, nph-button, nph-notification, nph-data-table]
  parents: ["list", "table", "content area"]
  children: [nph-skeleton, nph-spinner, nph-empty, nph-button, nph-notification]
  complements_block: []
  appears_in: []
  requires: [nph-skeleton, nph-spinner, nph-empty, nph-notification]
  acceptable_variations:
    - "the texts"
    - "the number of skeleton lines"
    - "the description of the nph-empty"
    - "Clear filters present or absent"
    - "the width of the container"
  layout_context: "The table, list or content area of a listing screen, in place of the data; inside the nph-data-table only the error. The Table with pagination block uses the error of this block, and the Filter bar block holds the filters that Clear filters resets; neither is in the repository yet."
  composition_goal: "Tell the person, in place of the data, whether to wait, create, change the search or try again."
anti_patterns:
  - "Using a skeleton as the empty state."
  - "Leaving the spinner as the only signal."
  - "Putting a button or a link inside the nph-empty."
  - "Repeating the alert of the notification in the status region."
  - "Writing Check your connection when the cause is not known."
  - "Writing a vague empty title, such as Empty, instead of what is missing."
  - "Putting an illustration in the error."
  - "Drawing the table header, the pagination or the filter chips inside the block."
  - "Giving the block a background, a border, a minimum height or a token of its own."
  - "Moving the focus when a state appears, except to keep it in the block when the control that had it goes away."
sources:
  design_md: "design.md, section 9, space/section, space/stack, space/inline, text/body-md and color/foreground"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-11-30, task DSA-161; pending decisions E-PD1 to E-PD14"
  tests: "packages/web-components/src/blocs/nph-empty-and-loading-states/nph-empty-and-loading-states.test.ts"
  usage_evidence: "A list of documents that fails to load, with and without the nph-data-table; a list that finds nothing for the filter"
  storybook: "packages/web-components/src/blocs/nph-empty-and-loading-states/nph-empty-and-loading-states.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 2:6, documentation 1592:856, delivery 1593:868 and COMPONENT_SET 226:43388"
---
# empty-and-loading-states
The element is `nph-empty-and-loading-states`. The name of a block has no `nph-` prefix in its
spec, as `fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every
other.
## Function
**The problem it solves:** in place of the data of a list, table or area, it tells the person
what is happening and the one action that helps.
**When to use:**
- Loading, known shape: the shape of the content is known, such as the rows of a list.
- Loading, unknown shape: the shape is not known.
- Fully empty: no record and no search or filter.
- No results: the search or filter returned nothing.
- Error: the load failed; one line from 768 px of container, stacked below it.
- In a table with the `nph-data-table`, only for the error.
**When NOT to use:**
- With data on screen: the list or table shows the data.
- As a skeleton for an empty state: use `nph-empty`.
- For the loading of a single piece: use the loading state of that piece.
- For the loading, fully empty and empty-by-search states of the `nph-data-table`: use the
  component's own.
## Variants
**By appearance:** `state` (five values) and the error layout, one line or stacked.
**By size:** `not_applicable`; the width is the container's.
**By density:** `not_applicable`.
**Choose this variant when:** `loading` for a known shape, `loading-unknown` for an unknown
one, `empty` with no record and no search, `no-results` after a search or filter, `error` when
the load failed. The error layout follows the width of the container and is never chosen.
**Do not combine with:** two states at once; a skeleton as the empty state.
## States
| State | Token | What changes for the person |
|---|---|---|
| `loading` | `space/stack`, `space/section` | Static skeleton lines; the status region says the waiting text once |
| `loading-unknown` | `text/body-md`, `color/foreground`, `space/inline` | A medium spinner with the waiting text next to it |
| `empty` | `space/section` | The `nph-empty` alone |
| `no-results` | `space/stack` | The `nph-empty` and Clear filters below it |
| `error` | `space/section` | The inline notification with Try again |
**Feedback and focus:** hover, focus and disabled belong to the `nph-button` of Clear filters
and to the Try again of the `nph-notification`; the block adds nothing and never moves the
focus.
**Business rule the piece carries:**
- One state at a time, in the same area.
- One `role="status"` region, always mounted, that announces each state once; the error is not
  announced by it.
- `aria-busy` on the host while loading.
- The spinner is never the only signal.
- The action stays outside the `nph-empty`; Clear filters is its sibling.
**Domain error states:** the failed load, drawn as the `error` state.
**Decisions:** E-PD2 to E-PD6, E-PD8 to E-PD11, E-PD13 and E-PD14 were decided by the code owner on
2026-12-04 (task DSA-161, `decision_refs`). Still open, with the provisional behavior: E-PD1 (echo of
the searched term) and E-PD7 (texts), for the design owner, and E-PD12 (announcement inside the
`nph-data-table`), which waits for its own task; a change goes back to this spec.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | One `role="status"` region and `aria-busy` on the host while loading; no landmark and no heading of its own; the error keeps the `role="alert"` of the `nph-notification` |
| Accessible name | Clear filters and Try again by their visible text; the spinner and its text are hidden from assistive technology |
| Keyboard and focus | Only Clear filters (`no-results`) and Try again (`error`) take focus; the block does not move it, except to keep it in the block when Try again goes away |
| Contrast | Each piece holds 4.5:1 by its spec; the block as a whole was not measured (E-PD13) |
| Alternative to color | Every message is text; the illustration and the icon only reinforce it |
| Touch target | Each control is the `nph-button` of its own spec |
| Announcement | The status region, once per state; nothing for the error |
## Relations
**Combines with:** `nph-skeleton`, `nph-spinner`, `nph-empty`, `nph-button`, `nph-notification`
and `nph-data-table`.
**What is the parent:** a list, a table or a content area, which gives the container.
**What is the child:** `nph-skeleton`, `nph-spinner`, `nph-empty`, `nph-button` and
`nph-notification`, all internal: the block has no slot.
**Which block this piece complements:** none.
**Appears in the layouts:** none yet.
**Requires:** `nph-skeleton`, `nph-spinner`, `nph-empty` and `nph-notification`; `nph-button` is
optional, for Clear filters.
**Acceptable variations:** the texts; the number of skeleton lines; the description of the
`nph-empty`; Clear filters present or absent; the width of the container.
**Layout context:** the table, list or content area of a listing screen. Inside the
`nph-data-table`, only the error. The Table with pagination block uses the error of this block;
the Filter bar block holds the filters that Clear filters resets.
**Composition goal:** tell the person, in place of the data, whether to wait, create, change the
search or try again.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Above and below the state | `space/section` |
| Between the pieces of a state | `space/stack` |
| Spinner to waiting text | `space/inline` |
| Waiting text | `text/body-md`, `color/foreground` |
**Usage restrictions:** the block has no token layer, no background, no border, no shadow and no
minimum height. The width is the container's. Each piece reads its own tokens by its own spec.
**AI hints:**
- Use the block in place of the data of a list, table or area with nothing to show; set `state`
  and the texts.
- Use `loading` for a known shape and `loading-unknown` for an unknown one, always with
  `loading-label`.
- Use `no-results` with `clear-label` after a search or filter, and `empty` with no record.
- Use `error` with `error-text` and `retry-label`; listen to `nph-action` for Try again and to
  `nph-filter-clear` for Clear filters.
- Inside `nph-data-table` use the block only for the error.
- Do not draw the table header, the pagination or the filter chips in the block.
## Examples
**Recommended case:** a list of documents fails to load, with or without the `nph-data-table`,
and shows the error with Try again, stacked if the container is below 768 px.
**Alternative case:** a list outside the `nph-data-table` finds nothing for the filter and shows
no results with Clear filters.
## Anti-patterns
- **Do not use a skeleton as the empty state** — use the `nph-empty`.
- **Do not leave the spinner as the only signal** — put the waiting text next to it.
- **Do not put a button or a link inside the `nph-empty`** — Clear filters is its sibling.
- **Do not repeat the alert of the notification in the status region.**
- **Do not write "Check your connection" when the cause is not known.**
- **Do not put an illustration in the error.**
- **Do not draw the table header, the pagination or the filter chips inside the block.**
- **Do not give the block a background, a border, a minimum height or a token of its own.**
- **Do not move the focus when a state appears** — except to keep it in the block when the control that had it goes away.
## Sources and decisions
- **The repository `design.md`:** section 9 and the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner
  on 2026-11-30 (task DSA-161); E-PD1 to E-PD14 pending.
- **Tests:** `packages/web-components/src/blocs/nph-empty-and-loading-states/nph-empty-and-loading-states.test.ts`.
- **Usage evidence:** a list of documents that fails to load, with and without the
  `nph-data-table`; a list that finds nothing for the filter.
- **Storybook:** `packages/web-components/src/blocs/nph-empty-and-loading-states/nph-empty-and-loading-states.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `2:6`, documentation `1592:856`,
  delivery `1593:868`, set `226:43388`.
