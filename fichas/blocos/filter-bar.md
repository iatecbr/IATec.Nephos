---
piece: filter-bar
level: block
status: active
solves: >-
  Lets the person search and filter a list of records: a search and a Filter button on one line
  above the list, a strip of removable chips for each applied filter, and a filter panel that
  opens on demand. It shows what is applied and takes filters away one by one or all at once.
use_when:
  - "At the top of a list or table of records, to search and filter."
  - "When the person needs to see each applied filter and remove one or all."
  - "When the filters do not fit on the search line and need a panel."
do_not_use_when:
  - "A short filter of few fields: use nph-popover."
  - "To act on checked items: that is the Bulk actions bar."
  - "For page actions such as export or create: they stay outside the block (B-PD2)."
  - "To change the page of the list: the pagination stays outside."
  - "On a list with no record at all: the consumer does not show the bar (B-PD11)."
api:
  label:
    type: string
    required: true
    default: ""
    reflects: false
    constraint: >-
      The name of the area the bar controls, such as `Filter documents`, already localized. It
      names role search and the bar of the search. Without it the block draws nothing and emits
      console.error in development.
  search-label:
    type: string
    required: true
    default: ""
    reflects: false
    constraint: >-
      The accessible name of the search, beyond the placeholder. Without it the block draws
      nothing and emits console.error in development.
  placeholder:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The example before typing. On narrow screens it is cut with an ellipsis on one line (B-PD17)."
  value:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The text of the search. It follows what the person types."
  filter-label:
    type: string
    required: true
    default: ""
    reflects: false
    constraint: >-
      The text of the Filter button, without the count. Without it the block draws nothing and
      emits console.error in development.
  count:
    type: number
    required: false
    default: "0"
    reflects: false
    constraint: >-
      The number of active filters. Above 0 it goes inside the Filter label as `Filter (n)`, at
      every width (B-PD1), never in an nph-badge. A value that is not a whole number from 0 up
      counts as 0 and emits console.error in development.
  open:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: >-
      The panel is open. The block sets it when the person opens or closes the panel, and the
      consumer may set it. The panel is a megamenu from 768 px of the window and a side panel
      below it; the shape is never chosen by a property.
  panel-title:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The title of the side panel, such as `Filters`, and the name of the panel dialog and of the Filter bar."
  panel-description:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The description under the title of the side panel."
  close-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The accessible name of the icon-only close button of the side panel."
  clear-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The text of Clear filters, in the panel footer and at the end of the strip."
  cancel-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The text of Cancel in the panel footer."
  apply-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The text of Apply in the panel footer."
  applied-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The name of the strip of applied filters, the group of the nph-toolbar."
  remove-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The word the X of each chip says before its text, such as `Remove filter`."
  removed-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The announcement after a chip leaves, with `{text}` for the text of the chip."
  cleared-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The announcement after Clear filters empties the strip."
  result-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The result of the last filtering, such as `12 documents` or `No results`, already
      localized. It goes in a status region that is always mounted and never visible (B-PD4).
  filters:
    type: "{ key: string; text: string }[]"
    required: false
    default: "[]"
    reflects: false
    constraint: >-
      The applied filters, one removable chip each, `Field: value`. The block never removes a
      chip: the consumer takes it out of the list on nph-filter-remove. Property only.
  slot-filters:
    type: slot
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The filter groups of the panel, the consumer's own controls, the same in the megamenu and
      in the side panel (B-PD20): nph-checkbox, nph-radio, nph-select. They go in as direct
      children with slot `filters`.
  event-nph-filter-search:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired on the host when the person presses Enter in the search, with `{ value }`."
  event-nph-filter-open-change:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired when the person opens or closes the panel, with `{ open, source }`."
  event-nph-filter-apply:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired when the person presses Apply. The panel closes. The consumer reads its own controls and applies."
  event-nph-filter-cancel:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired when Cancel, Esc, a press outside, the close button or Filter closes the panel, with `{ source }`. The consumer discards the pending choice."
  event-nph-filter-remove:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired when the person presses the X of a chip, with `{ key, text }`. The consumer takes it out of filters."
  event-nph-filter-clear:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired when Clear filters is pressed, with `{ source }`, `panel` or `strip`. The name and the meaning of the nph-data-table's own event."
variants:
  panel:
    axis: appearance
    choose_when: "Closed at rest; the megamenu from 768 px of the window and the side panel below it, once the person opens the panel. The window decides; the consumer never chooses."
    do_not_combine_with:
      - "the megamenu and the side panel at the same time."
  chips:
    axis: appearance
    choose_when: "The strip shows with at least one applied filter and is hidden with none."
    do_not_combine_with: []
states:
  closed:
    token: "space/inline between the search and Filter; space/stack-snug above the strip"
    changes_for_user: "The search and Filter on one line, with the count in the Filter label; the strip below when a filter is applied."
  megamenu:
    token: "color/popover, color/border with border/width, elevation/dropdown, radius/overlay-anchored, space/container-padding"
    changes_for_user: "A panel under the bar, as wide as the bar, with the groups and the footer; the page stays usable."
  side-panel:
    token: "color/dialog, elevation/drawer, overlay/scrim, layout/dialog-sm, space/overlay-padding, text/heading-sm, text/body-sm"
    changes_for_user: "A modal panel on the right, over the list, with a scrim, the title, the description and the close button; the body scrolls."
business_rules:
  - "The filters apply only on Apply, in the megamenu and in the side panel; Cancel, Esc and a press outside discard (B-PD15)."
  - "The panel shape follows the width of the window: megamenu from 768 px, side panel below it."
  - "The search and Filter share one line; Filter moves to a new line when there is no room (B-PD18). The bar works down to 320 px with no horizontal scroll."
  - "The count of active filters goes in the Filter label, never in an nph-badge (B-PD1)."
  - "The search is never a chip, and Clear filters does not clear it (B-PD16)."
  - "The block never removes a chip: the consumer takes it out of filters."
  - "The strip stays in the page while it is empty; nph-toolbar hides it, announces the removal and moves the focus to Filter."
  - "The panel footer always has Clear filters, Cancel and Apply, one primary button (B-PD24)."
  - "Role search is on the container of the whole bar (B-PD8)."
  - "On touch the search, buttons and fields are large, 44 px."
  - "The texts are consumer content, already localized; the block defines where they go."
domain_errors:
  - "The list loads with an error or finds nothing: the states belong to the list, through the Empty and loading states block, and the bar and the chips stay visible."
tokens:
  megamenu_surface: color/popover
  megamenu_border: color/border with border/width
  megamenu_shadow: elevation/dropdown
  megamenu_radius: radius/overlay-anchored
  megamenu_padding: space/container-padding
  side_panel_surface: color/dialog
  side_panel_shadow: elevation/drawer
  side_panel_scrim: overlay/scrim
  side_panel_width: layout/dialog-sm
  side_panel_padding: space/overlay-padding
  side_panel_title: text/heading-sm
  side_panel_description: text/body-sm
  gaps: space/inline, space/stack, space/stack-snug, space/stack-tight
ai_hints:
  - "Use nph-filter-bar above a list or table to search and filter; give it label, search-label and filter-label."
  - "Put the filter groups in the filters slot as nph-checkbox, nph-radio or nph-select, chosen by the number of options."
  - "Pass the applied filters in the filters property and the number in count; take a chip out of filters on nph-filter-remove."
  - "Apply the filters on nph-filter-apply, discard the pending choice on nph-filter-cancel, clear on nph-filter-clear."
  - "Do not choose the megamenu or the side panel: the window decides."
  - "Do not draw the loading, empty or error state in the bar: the list shows them with the Empty and loading states block."
accessibility:
  semantics: "The container is role search, named by label. Each bar is a role toolbar, and the strip is a role group with its own status region. The side panel is a modal dialog titled by panel-title; the megamenu is a non-modal dialog with the same name. Filter carries aria-expanded and aria-haspopup=dialog. One role=status region, always mounted, holds result-text."
  accessible_name: "The search has its own name beyond the placeholder. Each chip X names the action and the filter, such as `Remove filter Status: Signed`. The close button is named by close-label."
  keyboard:
    - "Tab and Shift+Tab follow the focus order; the search is a Tab stop of its own."
    - "Enter or Space on Filter opens the panel; Enter in the search fires nph-filter-search."
    - "Esc closes the megamenu or the side panel and returns the focus to Filter."
    - "Space checks a checkbox; the arrow keys move between radios."
    - "In the strip, each X and Clear filters are Tab stops of their own."
  focus: "On open the focus goes into the panel (the close button in the side panel). The side panel is modal, so the page behind is inert. On close it returns to Filter, except after a press outside the megamenu. After a chip X the focus goes to the next chip, else the previous one, else Filter; after Clear filters in the strip, to Filter."
  contrast: "Each piece holds its own contrast. The block as a whole is to be measured in every brand, light and dark, in the block tests (B-PD10)."
  color_alternative: "Every filter is text in a chip; the count is text in the label."
invalid_combinations:
  - "No label, search-label or filter-label: the block draws nothing and emits console.error in development."
  - "A count that is not a whole number from 0 up: it counts as 0 and emits console.error in development."
  - "An nph-badge for the count."
  - "Two primary buttons in the bar or in the panel footer."
  - "A panel with many groups inside nph-popover."
  - "The search turned into a chip."
relations:
  combines_with: [nph-toolbar, nph-input, nph-button, nph-icon, nph-chip, nph-checkbox, nph-radio, nph-select, nph-switch]
  parents: ["list", "table", "listing screen"]
  children: [nph-toolbar, nph-input, nph-button, nph-chip]
  complements_block: []
  appears_in: []
  requires: [nph-toolbar, nph-input, nph-button, nph-chip]
  acceptable_variations:
    - "panel closed, megamenu (wide) or side panel (narrow)"
    - "the strip present or absent"
    - "the filter groups of the panel"
    - "the texts"
  layout_context: "A listing screen, below the Page header and above the Table with pagination."
  composition_goal: "Search and filter a list of records, see the applied filters and remove each one."
anti_patterns:
  - "Chips on one line with horizontal scroll."
  - "A search with only a placeholder and no accessible name."
  - "Two primary buttons in the bar or in the panel footer."
  - "A panel with many filter groups inside nph-popover."
  - "A filter count in Filter with nph-badge."
  - "Removing the strip from the page when the last filter leaves."
  - "Disabling the search and Filter while the list loads."
  - "A panel without Clear filters or Cancel."
  - "A new drawer or megamenu component for this bar."
sources:
  design_md: "design.md, section 9, layout/dialog-sm, breakpoint/md, color/dialog, color/popover, overlay/scrim, elevation/drawer and radius/overlay-anchored"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-11-30, task DSA-162; the narrow screen V1 of 2026-12-01; decisions B-PD1 to B-PD26 (the code owner's closed on 2026-12-04 except B-PD10)"
  tests: "packages/web-components/src/blocs/nph-filter-bar/nph-filter-bar.test.ts"
  usage_evidence: "The Signature `Gerenciar` screen proves the bar with the search and Filter; the panel, the strip and the states come from the approved mock"
  storybook: "packages/web-components/src/blocs/nph-filter-bar/nph-filter-bar.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 2:4, documentation 114:2, delivery 131:2, COMPONENT_SET 103:758 and narrow screen 1667:7512"
---
# filter-bar
The element is `nph-filter-bar`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.
## Function
**The problem it solves:** above a list, it lets the person search and filter, see each applied
filter and take filters away one by one or all at once.
**When to use:**
- At the top of a list or table of records, to search and filter.
- When the person needs to see each applied filter and remove one or all.
- When the filters do not fit on the search line and need a panel.
**When NOT to use:**
- A short filter of few fields: use `nph-popover`.
- To act on checked items: that is the Bulk actions bar.
- For page actions such as export or create.
- To change the page of the list.
- On a list with no record at all.
## Variants
**By appearance:** `panel` (closed, megamenu, side panel) and `chips` (the strip shown or not),
the six variants of the Figma set. The panel shape comes from the width of the window.
**By size:** `not_applicable`; the controls are large on touch.
**By density:** `not_applicable`.
**Choose this variant when:** the panel opens as a megamenu from 768 px and as a side panel
below it, never by choice; the strip shows with an applied filter.
**Do not combine with:** the megamenu and the side panel at once.
## States
| State | Token | What changes for the person |
|---|---|---|
| closed | `space/inline`, `space/stack-snug` | The search and Filter on one line; the strip below |
| megamenu | `color/popover`, `color/border`, `elevation/dropdown`, `radius/overlay-anchored` | A panel under the bar; the page stays usable |
| side panel | `color/dialog`, `elevation/drawer`, `overlay/scrim`, `layout/dialog-sm` | A modal panel on the right, over the list, with a scrim |
**Feedback and focus:** hover, focus, disabled and loading belong to the pieces the block holds.
**Business rule the piece carries:**
- The filters apply only on Apply; Cancel, Esc and a press outside discard.
- The search and Filter share one line; Filter moves down when there is no room.
- The count goes in the Filter label.
- The search is never a chip.
- The block never removes a chip.
- The footer always has Clear filters, Cancel and Apply, with one primary button.
**Domain error states:** none of its own; the loading, empty and error states belong to the list.
**Decisions:** B-PD3, B-PD4, B-PD5, B-PD7, B-PD8, B-PD9, B-PD12, B-PD14, B-PD15, B-PD16, B-PD18, B-PD19,
B-PD20, B-PD21, B-PD24 and B-PD26 of the task DSA-162 were decided by the code owner on 2026-12-04, as
built or as written here. The ones about the composition around the bar: the bar requires the two bars, the
search, the Filter button and the chip strip (B-PD5); the level is WCAG 2.2 AA (B-PD7); while the list loads,
it is marked `aria-busy` and shows the loading of the Empty and loading states block, the search and Filter
stay enabled, with no indicator under 1 second (B-PD9); a load error belongs to the list, through that block,
and trying again keeps the filters (B-PD12); Apply closes the panel and the bar has no state with the panel
open (B-PD14); the page address is the consumer's: search, filters and page, and the block does not read it
(B-PD21). Still open: B-PD10 (the contrast in every brand, to be measured in the block tests) and the
decisions of the design owner; a change goes back to this spec. B-PD18 is solved with one toolbar for
the search and one for Filter, so the line wraps and `nph-toolbar` stays unchanged. B-PD19 keeps
`layout/dialog-sm` for the side panel, as the design owner accepted, which `design.md` reserves
for a short choice: the use is recorded here. B-PD26 uses `text/label-md-strong` for the group
labels the consumer draws.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | Role search on the container; role toolbar on each bar; role group on the strip; a dialog for the panel; one `role="status"` region |
| Accessible name | The search by `search-label`; each chip X by `remove-label` and the text; the close button by `close-label` |
| Keyboard and focus | Tab order search, Filter, groups, Clear filters, Cancel, Apply, chips; Esc closes and returns to Filter; the side panel is modal |
| Contrast | Each piece holds its own; the block is measured in every brand in its tests (B-PD10) |
| Alternative to color | Every filter is text; the count is text |
| Touch target | The minimum is 24 px; on touch the controls are large, 44 px |
| Announcement | The strip announces a chip removal and the clearing; the status region says the result |
## Relations
**Combines with:** `nph-toolbar`, `nph-input`, `nph-button`, `nph-icon`, `nph-chip`, `nph-checkbox`,
`nph-radio`, `nph-select` and `nph-switch`.
**What is the parent:** a list, a table or a listing screen.
**What is the child:** `nph-toolbar`, `nph-input`, `nph-button` and `nph-chip`, internal; the groups
of the panel are the consumer's, in the `filters` slot.
**Which block this piece complements:** none.
**Appears in the layouts:** none yet.
**Requires:** `nph-toolbar` (type `page` and type `applied-filters`), `nph-input`, `nph-button` and
`nph-chip`. The panel controls change with the list.
**Acceptable variations:** panel closed, megamenu or side panel; the strip present or absent; the
filter groups of the panel; the texts.
**Layout context:** a listing screen, below the Page header and above the Table with pagination.
**Composition goal:** search and filter a list of records, see the applied filters and remove each
one.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Megamenu surface, border, shadow, radius | `color/popover`, `color/border` with `border/width`, `elevation/dropdown`, `radius/overlay-anchored` |
| Side panel surface, shadow, scrim, width | `color/dialog`, `elevation/drawer`, `overlay/scrim`, `layout/dialog-sm` |
| Inner space | `space/container-padding` (megamenu), `space/overlay-padding` (side panel) |
| Side panel title and description | `text/heading-sm` and `text/body-sm` |
| Gaps | `space/inline`, `space/stack`, `space/stack-snug`, `space/stack-tight` |
**Usage restrictions:** the block has no token layer and creates no token. The switch point,
768 px, is a build value, not a custom property. Each piece reads its own tokens by its own spec.
**AI hints:**
- Use the block above a list or table to search and filter; set `label`, `search-label` and
  `filter-label`.
- Put the groups in the `filters` slot and the applied filters in `filters`; take a chip out on
  `nph-filter-remove`.
- Apply on `nph-filter-apply`, discard on `nph-filter-cancel`, clear on `nph-filter-clear`.
- Do not choose the panel shape: the window decides.
- Do not draw the loading, empty or error state in the bar.
## Examples
**Recommended case:** a list of documents with the search, Filter and the strip with
`Status: Signed` and `Status: Refused`, panel closed.
**Alternative case:** the same bar with the megamenu open, or the side panel on a narrow screen,
with Status, Signer and Deadline.
## Anti-patterns
- **Do not put the chips on one line with horizontal scroll.**
- **Do not leave the search with only a placeholder** — give it its own name.
- **Do not put two primary buttons in the bar or in the panel footer.**
- **Do not put many filter groups inside `nph-popover`.**
- **Do not show the count with `nph-badge`** — it goes in the Filter label.
- **Do not remove the strip when the last filter leaves** — it hides itself and still announces.
- **Do not disable the search and Filter while the list loads.**
- **Do not leave the panel without Clear filters or Cancel.**
- **Do not create a drawer or megamenu component for this bar.**
## Sources and decisions
- **The repository `design.md`:** section 9 and the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner
  on 2026-11-30 and the narrow screen V1 of 2026-12-01 (task DSA-162); B-PD1 to B-PD26 (the code owner's closed on 2026-12-04 except B-PD10).
- **Tests:** `packages/web-components/src/blocs/nph-filter-bar/nph-filter-bar.test.ts`.
- **Usage evidence:** the Signature `Gerenciar` screen proves the bar with search and Filter; the
  panel, the strip and the states come from the approved mock.
- **Storybook:** `packages/web-components/src/blocs/nph-filter-bar/nph-filter-bar.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `2:4`, documentation `114:2`, delivery
  `131:2`, set `103:758`, narrow screen `1667:7512`.
