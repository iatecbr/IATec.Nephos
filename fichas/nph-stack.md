---
piece: nph-stack
level: component
status: active
solves: >-
  Places Nephos pieces one below the other or side by side, with a gap from a closed scale, so a
  screen or a block is ordered without the consumer writing CSS. It has no visual of its own.
use_when:
  - "Pieces one below the other, such as the fields of a form or the title and the text of a section."
  - "Actions, badges or chips side by side."
  - "A row that may pass the width: filters, badges or chips, with wrap."
  - "One child must take the leftover space: wrap only that child in nph-stack-item, with weight."
  - "A row inside a column: an nph-stack inside another nph-stack."
do_not_use_when:
  - "Giving a block background, border or padding — use nph-card, which draws the surface."
  - "Columns that change with the screen size — use nph-grid."
  - "A line between blocks — use nph-separator."
  - "A gap outside the scale, such as 12 or 20 — use none, tight, snug, default or section."
api:
  direction:
    type: enum
    values: [vertical, horizontal]
    required: false
    default: vertical
    reflects: true
    constraint: >-
      Reflects because the internal CSS selects the axis by it. In the A2UI catalog, Column is vertical and Row
      is horizontal. A value outside the list falls back to the default and warns in development.
  gap:
    type: enum
    values: [none, tight, snug, default, section]
    required: false
    default: default
    reflects: true
    constraint: >-
      none is 0, tight 4, snug 8, default 16 and section 32, the same on both axes. The gap sits only between
      children. A value outside the list falls back to the default and warns in development.
  align:
    type: enum
    values: [start, center, end, stretch, baseline]
    required: false
    default: stretch
    reflects: true
    constraint: "The cross axis. A value outside the list falls back to the default and warns in development."
  justify:
    type: enum
    values: [start, center, end, between, around, evenly]
    required: false
    default: start
    reflects: true
    constraint: >-
      The main axis. The A2UI sends spaceBetween, spaceAround and spaceEvenly, which map to between, around and
      evenly. A value outside the list falls back to the default and warns in development.
  wrap:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: "Only the horizontal direction wraps: children that do not fit go down to the next line."
  weight:
    type: number
    required: false
    default: "0"
    reflects: false
    constraint: >-
      A property of the companion nph-stack-item, not of the nph-stack. A number from 0, decimals allowed, no
      ceiling. A child with weight grows to take the leftover space in proportion to its weight, starting from its
      natural size (flex-grow). A value that is not a number from 0 falls back to 0 and warns in development.
variants:
  direction:
    axis: appearance
    choose_when: "vertical for pieces one below the other; horizontal for pieces side by side."
    do_not_combine_with: [wrap on a vertical stack]
  gap:
    axis: density
    choose_when: "tight between very close parts; snug between a title and its text or between the buttons of a group; default between fields and blocks; section between sections of a screen."
    do_not_combine_with: []
states:
  default:
    token: stack/gap-default
    changes_for_user: "Children are ordered with the gap of the scale. The piece has no state and does not change with interaction."
business_rules:
  - "The gap comes from the closed scale and is the same on both axes: the rhythm is the same on every screen and changes together when the token changes."
  - "The visual order is the DOM order. No property reorders the children, so the focus order is the order that is seen."
  - "An invalid value falls back to the default and warns in development: the screen never disappears because of an invalid value."
  - "An empty nph-stack takes no space. With one child there is no gap, because the gap sits only between children."
domain_errors: []
tokens:
  gap_tight: stack/gap-tight
  gap_snug: stack/gap-snug
  gap_default: stack/gap-default
  gap_section: stack/gap-section
ai_hints:
  - "Use nph-stack to order pieces in one direction; for columns that change with the screen size, use nph-grid."
  - "Nest one nph-stack in another to get a row inside a column: each level has one axis."
  - "Pick the gap from the scale: tight 4, snug 8, default 16, section 32. Never write another value."
  - "Wrap a child in nph-stack-item with weight only when it must grow; the other children keep their natural size."
  - "Do not use nph-stack to draw a surface: padding, background, border and shadow belong to nph-card."
accessibility:
  semantics: "No role and no ARIA attribute of its own; the screen reader reads only the children, in order."
  accessible_name: not_applicable
  keyboard: []
  focus: "The piece does not take focus. The focus order is the content order, which is the order seen: the piece never reorders children by style."
  contrast: "The piece has no color nor text of its own. The contrast is that of each child, following its own spec."
  color_alternative: "The piece uses no color. Grouping comes from the gap; when a group needs a name, the title sits inside it, as a child."
invalid_combinations:
  - "A gap outside the scale — the rhythm of the screen would break."
  - "Background, border, padding or shadow on the nph-stack — the surface is the nph-card."
  - "A horizontal nph-stack used to split the width into columns — the columns do not change with the screen size; use the nph-grid."
  - "wrap on a vertical nph-stack — it has no effect."
relations:
  combines_with: [nph-stack-item, nph-grid, nph-card, nph-button, nph-field]
  parents: [nph-card, nph-grid-item, nph-dialog]
  children: [nph-stack-item, any Nephos piece]
  complements_block: []
  appears_in: []
anti_patterns:
  - "Using the nph-stack to give a block a surface."
  - "Using a gap outside the scale."
  - "Splitting the width into columns with a horizontal nph-stack."
  - "Reordering children by style to change what is seen but not what is read."
sources:
  design_md: "design.md, stack/gap-tight, stack/gap-snug, stack/gap-default and stack/gap-section, which alias space/stack-tight, space/stack-snug, space/stack and space/section"
  decision: "DSA-203, 23-12-2026: ST1 to ST8 answered by the design owner; DP-ST3 option A, the same space token on both axes"
  tests: "packages/web-components/src/components/nph-stack/nph-stack.test.ts and packages/web-components/src/components/nph-stack-item/nph-stack-item.test.ts"
  usage_evidence: "none in code yet; it is the Column and the Row of the A2UI catalog, and the accepted board shows a form, a block header and filters"
  storybook: "packages/web-components/src/components/nph-stack/nph-stack.stories.ts"
  figma: "DS-IA-NEPHOS 5.0, nph-stack documentation frame 9030:95, set 9029:132 and companion nph-stack-item 9029:133"
---
# nph-stack
## Function
**The problem it solves:** places Nephos pieces one below the other or side by side, with the gap of
a closed scale, without the consumer writing CSS. It is the `Column` and the `Row` of the A2UI catalog,
the format in which an agent builds screens with Nephos pieces. It has no visual of its own.
**When to use:**
- Pieces one below the other: the fields of a form, the title and the text of a section.
- Actions or badges side by side.
- A row that may pass the width: filters, badges or chips, with `wrap`.
- One child that must take the leftover space: wrap only that child in `nph-stack-item`, with `weight`.
- A row inside a column: one `nph-stack` inside another.
**When NOT to use:**
- **To give a block a surface** — padding, background, border and shadow belong to `nph-card`.
- **For columns that change with the screen size** — use `nph-grid`.
- **For a line between blocks** — use `nph-separator`.
- **With a gap outside the scale** — use `none`, `tight`, `snug`, `default` or `section`.
## Variants
| Variant | Values | Choose when |
|---|---|---|
| `direction` | `vertical` (default), `horizontal` | `vertical` for pieces one below the other; `horizontal` for pieces side by side |
| `gap` | `none`, `tight`, `snug`, `default` (default), `section` | `tight` between very close parts; `snug` between a title and its text or between buttons of a group; `default` between fields and blocks; `section` between sections |
**Alignment and wrap:** `align` is `start`, `center`, `end`, `stretch` (default) or `baseline`, on the
cross axis. `justify` is `start` (default), `center`, `end`, `between`, `around` or `evenly`, on the main axis.
`wrap` is a boolean, only for the horizontal direction.
**By size and density:** `not_applicable`; the gap is the only measure.
**Do not combine with:** `wrap` on a vertical stack, a gap outside the scale.
## States
| State | Token | What changes for the person |
|---|---|---|
| Default | `stack/gap-default` | Children are ordered with the gap of the scale; the piece does not change with interaction |
**Feedback and focus:** the piece does not take focus and has no feedback. An invalid value falls back to
the default and warns in development, so the screen never disappears.
**Business rule the piece carries:** the gap is the same scale on both axes. The visual order is the DOM
order. An empty `nph-stack` takes no space, and the gap sits only between children.
**Domain error states:** none.
## The weight and the companion `nph-stack-item`
The `nph-stack-item` wraps a child only when it needs a `weight`. It has no visual and does not change the
order. `weight` is a number from 0, with decimals allowed and no ceiling, `0` by default. A child with
weight grows to take the leftover space, in proportion to its weight, and starts from its natural size
(flex-grow): weights 1 and 2 split the leftover in one third and two thirds. The A2UI sends this `weight`
on the children of `Row` and `Column`; the renderer wraps a child in an `nph-stack-item` only when the weight
comes. The `nph-stack-item` has no sheet of its own: it is documented here.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | No role and no ARIA attribute of its own; the screen reader reads the children in order |
| Accessible name | `not_applicable` |
| Keyboard and focus | The piece does not take focus; the focus order is the content order |
| Contrast | The piece has no color; the contrast is that of each child |
| Alternative to color | The piece uses no color; grouping comes from the gap |
## Relations
**Combines with:** `nph-stack-item`, `nph-grid`, `nph-card`, `nph-button`, `nph-field`.
**What is the parent:** an `nph-card`, an `nph-grid-item` or an `nph-dialog`. The card gives the surface and
the padding; the stack gives the order and the gap.
**What is the child:** any Nephos piece, including another `nph-stack`, and the `nph-stack-item`.
**Which block this piece complements:** none.
**Appears in layouts:** none.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Gap `tight` | `stack/gap-tight`, alias of `space/stack-tight` (4) |
| Gap `snug` | `stack/gap-snug`, alias of `space/stack-snug` (8) |
| Gap `default` | `stack/gap-default`, alias of `space/stack` (16) |
| Gap `section` | `stack/gap-section`, alias of `space/section` (32) |
**Usage restrictions:** `none` is 0 and has no token. The same token serves both axes. The piece draws no color.
**AI hints:**
- Use `nph-stack` to order pieces in one direction; for columns that change with the screen size, use `nph-grid`.
- Nest one `nph-stack` in another to get a row inside a column.
- Pick the gap from the scale: `tight` 4, `snug` 8, `default` 16, `section` 32.
- Wrap a child in `nph-stack-item` with `weight` only when it must grow.
- Do not use `nph-stack` to draw a surface: that is `nph-card`.
## Examples
**Recommended case:** a short form: a vertical `nph-stack` with the gap `default`, and the actions in a
horizontal `nph-stack` with the gap `snug` at the end.
**Alternative case:** a block header: a horizontal `nph-stack` with `justify="between"` and `align="center"`,
with a label and a "See all" button. Filters: a horizontal `nph-stack` with the gap `tight` and `wrap`.
## Anti-patterns
- **Do not use as a surface** — padding, background, border and shadow belong to `nph-card`.
- **Do not use a gap outside the scale**, such as 12 or 20.
- **Do not split the width into columns** with a horizontal `nph-stack` — use `nph-grid`.
- **Do not reorder children by style** — the focus order must be the order seen.
## Sources and decisions
- **The repository `design.md`:** `stack/gap-tight`, `stack/gap-snug`, `stack/gap-default` and
  `stack/gap-section`.
- **The decision that originated it:** DSA-203, of 23-12-2026 (DP-ST1 to DP-ST8).
- **Tests:** `packages/web-components/src/components/nph-stack/nph-stack.test.ts` and
  `packages/web-components/src/components/nph-stack-item/nph-stack-item.test.ts`.
- **Usage evidence:** none in code yet. The accepted board shows a form, a block header and filters.
- **Storybook:** `packages/web-components/src/components/nph-stack/nph-stack.stories.ts`.
- **Figma:** `nph-stack` documentation frame (`9030:95`), set `9029:132` and companion `nph-stack-item`
  (`9029:133`) in `DS-IA-NEPHOS 5.0`.
