---
piece: collapsible-option-group
level: block
status: active
solves: >-
  Keeps the options few people change in a form or a flow step out of the way: a group that starts
  closed, says what is inside, and, open, shows one summary row per option.
use_when:
  - "In a step with options most people leave as they are, such as scheduling the sending or setting a deadline."
  - "Inside a form or flow step, after the main fields, so the person opens the group only to change something."
  - "Closed at first; the page opens it when a row has an error."
do_not_use_when:
  - "For sections of the same weight, one open at a time: use nph-accordion."
  - "As a step of a multi-step form."
  - "For a required field: it stays in the body of the step, outside the group."
  - "Inside a card: the group is the flush line, straight in the step."
api:
  label:
    type: string
    required: true
    default: "empty"
    reflects: false
    constraint: >-
      The title, the name of what opens, already localized, such as `Mais opções`. It is the name of the
      trigger. It wraps and is never cut. Empty draws nothing and emits console.error in development.
  description:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      What is inside, one text, the same closed and open, already localized. It cites the items of the
      group and changes only with the context of the screen (G-PD6). It is the accessible description.
  optional-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The text of the badge that says the person can go on without opening, already localized, such as
      `Opcional`. It goes in the tag slot of the trigger, an nph-badge secondary light, and is read after
      the title. The property is optionalLabel. Empty draws no badge and emits console.warn in development.
  open:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The state, closed by default; it is the open of nph-collapsible. The person changes it and
      nph-toggle says so, which the block lets through unchanged. The page sets it when a row has an
      error, which fires no event (G-PD5).
  size:
    type: enum
    values: [default, large]
    required: false
    default: default
    reflects: true
    constraint: >-
      The size of the trigger, passed to nph-collapsible. The consumer picks large on a touch screen and
      at a narrow width; the block does not measure its width (G-PD4). A value outside the list draws
      nothing and emits console.error in development.
  disabled:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: "The group does not open or close and leaves the Tab order. Open and disabled keeps the content in view, faded (G-PD4)."
  loading:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The content is marked aria-busy and shows three loading rows in place of the slotted rows: an
      outlined box on the card tokens with two nph-skeleton lines, no icon and no action, hidden from
      assistive technology. Closed, the group looks as at rest (G-PD8).
  slot:
    type: "default slot"
    required: true
    default: "none"
    reflects: false
    constraint: >-
      The rows, content of the default slot of nph-collapsible: one or more Summary rows with action,
      each opening and closing by itself, several of them open together. The block never reaches into a
      row. Until that block exists in code the stories fill it with demo rows (G-PD3).
variants:
  state:
    axis: appearance
    choose_when: "closed when the screen opens; open when the person asks, or when the page shows a row with an error."
    do_not_combine_with: []
  size:
    axis: size
    choose_when: "default on a pointer screen; large on a touch screen and at 320 px."
    do_not_combine_with: []
states:
  default:
    token: "collapsible/title-foreground, collapsible/description-foreground"
    changes_for_user: "Closed: the title, the badge, the description and the chevron. Open: the rows below, pushing down what comes after."
  disabled:
    token: "collapsible/disabled-opacity"
    changes_for_user: "The group fades, leaves the Tab order and does not open or close."
  loading:
    token: "card/background, card/border, nph-skeleton"
    changes_for_user: "Three loading rows replace the rows; the content is busy."
business_rules:
  - "The group starts closed. A required field never lives in it."
  - "A row with an error is not hidden: the page opens the group and the row, the error shows in the field of the row editor, and the badge and the description do not change."
  - "The description is one text, the same closed and open."
  - "At least one row. Each row opens and closes by itself; several may be open together."
  - "Neighbor groups are space/stack apart, with no divider."
  - "The group takes no card, no outline and no background of its own."
domain_errors: []
tokens:
  trigger_to_content: collapsible/content-padding-top
  between_rows: collapsible/content-gap
  content_sides_and_bottom: collapsible/content-padding-x, collapsible/content-padding-bottom
  badge_gap: collapsible/tag-gap
  disabled: collapsible/disabled-opacity
  loading_row: card/background, card/border, card/border-width, card/radius, card/padding, card/header-gap
ai_hints:
  - "Use nph-collapsible-option-group inside a form or flow step, after the main fields, for the options few people change."
  - "Give label, description and optional-label already localized; put one Summary row per option in the default slot."
  - "Set open on the group and on the row when a row has an error; never leave an error in the closed group."
  - "Use size large on a touch screen and at 320 px."
  - "Use nph-accordion for sections of the same weight, one open at a time."
accessibility:
  semantics: "The disclosure pattern of the WAI-ARIA APG, as nph-collapsible: the trigger is a button with aria-expanded and aria-controls; the name is the title followed by the badge, the description is the accessible description, the chevron is hidden."
  accessible_name: "The title, then the badge: `Mais opções Opcional`."
  keyboard:
    - "Tab reaches the trigger; Enter and Space open and close; the focus stays on the trigger."
    - "Closed, the content leaves the Tab order; open, Tab goes into the rows."
    - "Arrow keys, Home, End and Escape do nothing on the group; a click outside does not close it."
  focus: "A border and a halo on the trigger, from nph-collapsible, keyboard only; never on the whole group."
  contrast: "The title, the description and the row texts pass 4.5:1 in both themes, also over the hover (smallest 4.69:1); the chevron and the focus border pass 3:1. In the light hover the badge background disappears and its text stays legible, accepted in the design."
  color_alternative: "Open and closed are told apart by the direction of the chevron and by the content in view."
invalid_combinations:
  - "An empty label, or a size outside default and large: the block draws nothing and emits console.error in development."
  - "A required field inside the group."
  - "The group inside a card."
  - "An error left in the closed group."
relations:
  combines_with: [nph-collapsible, nph-badge, nph-skeleton]
  parents: [form, "flow step"]
  children: [nph-collapsible, nph-badge, nph-skeleton]
  complements_block: []
  appears_in: []
  requires:
    - "nph-collapsible in the line type, flush, with the title and the description, and the Summary row with action block as the row (G-PD3, not in code yet)."
    - "nph-badge in the tag slot."
    - "In loading, rows on the card tokens with nph-skeleton lines (G-PD8)."
  acceptable_variations:
    - "closed or open"
    - "the title, the description and the rows of each use"
    - "one row or more"
    - "an action per row or none"
    - "a read-only row"
    - "the description by the context of the screen"
    - "loading"
  layout_context: "Inside a form or flow step, after the main fields, as in the `Signatários` step of the origin (G-PD1)."
  composition_goal: "Keep at hand the options outside the default path, without weighing on the step; the person opens only what they want to change."
anti_patterns:
  - "A required field in the group."
  - "The group inside a card."
  - "An error hidden in the closed group."
  - "Sections of the same weight with one open at a time: use nph-accordion."
  - "A switch instead of the group, or a trigger of the button type."
sources:
  design_md: "design.md, section 9, space/stack-snug, space/stack and the collapsible/* tokens"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-04, task DSA-169; pending decisions G-PD1 to G-PD8"
  tests: "packages/web-components/src/blocs/nph-collapsible-option-group/nph-collapsible-option-group.test.ts"
  usage_evidence: "The `Signatários` step of the first delivery of the Signature prototype (G-PD1, not approved yet); the approved mock is the design owner's acceptance of 2026-12-04"
  storybook: "packages/web-components/src/blocs/nph-collapsible-option-group/nph-collapsible-option-group.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 7:12, documentation 2355:5929, annex 2355:5931 and COMPONENT_SET 2346:3069"
---

# collapsible-option-group

The element is `nph-collapsible-option-group`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.

## Function

**The problem it solves:** a person who fills a form or a flow step meets options that most people
leave as they are, such as scheduling the sending or setting a deadline. The group keeps them out of
the way: it starts closed, says what is inside and, open, shows one summary row per option.

**When to use:**
- In a step with options most people leave as they are.
- Inside a form or flow step, after the main fields.
- Closed at first; the page opens it when a row has an error.

**When NOT to use:**
- For sections of the same weight, one open at a time: use `nph-accordion`.
- As a step of a multi-step form.
- For a required field.

## Variants

**By appearance:** state (closed, open).
**By size:** `default` and `large`; the large trigger is for touch and 320 px.
**By density:** `not_applicable`.
**Choose this variant when:** closed when the screen opens; open on the person's request or when the
page shows a row with an error; large on a touch screen and at a narrow width.
**Do not combine with:** a required field inside; a card around the group.

## States

| State | Token | What changes for the person |
|---|---|---|
| Closed | `collapsible/title-foreground`, `collapsible/description-foreground` | The title, the badge, the description and the chevron |
| Open | `collapsible/content-padding-top`, `collapsible/content-gap` | The rows below the trigger, pushing down what follows |
| Disabled | `collapsible/disabled-opacity` | The group fades, leaves the Tab order and does not open or close |
| Loading | `card/*`, `nph-skeleton` | Three loading rows replace the rows; the content is busy |

**Feedback and focus:** hover, focus and disabled come from `nph-collapsible`; the block adds only
the loading rows.

**Business rule the piece carries:**
- The group starts closed and holds no required field.
- A row with an error is never hidden: the page opens the group and the row.
- The description is one text, closed and open.
- The group takes no card, no outline and no background.

**Domain error states:** none of its own; the error shows in the field of the row editor.

**Provisional decisions:** G-PD3, G-PD4, G-PD5 and G-PD8 of DSA-169 follow the recommended behavior
until the code owner decides. In G-PD8 the loading rows are not an `nph-card`: `nph-card` has no
loading state with two lines, so each row is a box on the `card/*` tokens with two `nph-skeleton`
lines, which draws the same outlined surface. G-PD1, G-PD2, G-PD6 and G-PD7 are the design owner's.

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | The disclosure pattern of the APG, as `nph-collapsible`: a button with `aria-expanded` and `aria-controls` |
| Accessible name | The title, then the badge: `Mais opções Opcional`; the description is the accessible description |
| Keyboard and focus | Tab reaches the trigger; Enter and Space open and close; the focus stays on the trigger; closed content leaves the Tab order |
| Contrast | 4.5:1 or more for the texts in both themes; 3:1 for the chevron and the focus border |
| Alternative to color | The chevron direction and the content in view |
| Touch target | 36 px, 60 px with the description; large trigger of 44 px on touch |
| Announcement | None of its own; the loading content is `aria-busy` |

## Relations

**Combines with:** `nph-collapsible`, `nph-badge`, `nph-skeleton`.
**What is the parent:** a form or a flow step.
**What is the child:** the trigger of `nph-collapsible`, the badge and the rows.
**Which block this piece complements:** none.
**Requires:** `nph-collapsible` in the line type with the title and the description, `nph-badge` in the
tag slot, and the Summary row with action block as the row (not in code yet, G-PD3).
**Acceptable variations:** closed or open; the title, the description and the rows of each use; one
row or more; an action per row or none; a read-only row; loading.
**Layout context:** inside a form or flow step, after the main fields.
**Composition goal:** keep at hand the options outside the default path, without weighing on the
step; the person opens only what they want to change.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Trigger to content | `collapsible/content-padding-top` |
| Between the rows | `collapsible/content-gap` |
| Content sides and bottom | `collapsible/content-padding-x`, `collapsible/content-padding-bottom` |
| Badge next to the title | `collapsible/tag-gap` |
| Disabled | `collapsible/disabled-opacity` |
| Loading row | `card/background`, `card/border`, `card/border-width`, `card/radius`, `card/padding`, `card/header-gap` |

**Usage restrictions:** the block creates no token and no layer of its own.

**AI hints:**
- Use the group inside a form or flow step, after the main fields.
- Give `label`, `description` and `optional-label` already localized.
- Open the group and the row when a row has an error.
- Use `size="large"` on touch and at 320 px.
- Use `nph-accordion` for sections of the same weight.

## Examples

**Recommended case:** `Mais opções` at the end of the sending step, closed, with the badge
`Opcional` and the description `Agendar envio · Prazo e lembretes · Quando todos assinarem`.
**Alternative case:** the same group open with two rows open for editing; or a row with an error
that the page opened.

## Anti-patterns

- **Do not put a required field in the group** — it stays in the body of the step.
- **Do not put the group inside a card** — it is the flush line, straight in the step.
- **Do not hide an error in the closed group** — the page opens the group and the row.
- **Do not use it for sections of the same weight** — use `nph-accordion`.

## Sources and decisions

- **The repository `design.md`:** section 9 and the `collapsible/*` tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on
  2026-12-04 (task DSA-169); G-PD1 to G-PD8 pending.
- **Tests:** `packages/web-components/src/blocs/nph-collapsible-option-group/nph-collapsible-option-group.test.ts`.
- **Storybook:** `packages/web-components/src/blocs/nph-collapsible-option-group/nph-collapsible-option-group.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:12`, documentation `2355:5929`, annex
  `2355:5931`, set `2346:3069`.
