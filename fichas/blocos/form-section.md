---
piece: form-section
level: block
status: active
solves: >-
  Shows where each group of fields of a form starts and ends: a container with a header that names the
  subject and an open slot with the fields of that subject.
use_when:
  - "A page or a step of a form with more than one subject: each subject gets a section, with its header."
  - "A section whose content changes from form to form: fields, switches, a divider, a notice or another piece, in any number."
  - "Several subjects on one page: several instances stacked by their parent with space/section."
do_not_use_when:
  - "A short form with a single subject: the fields straight on the page, under the Page header."
  - "To filter a list: use the Filter bar block."
  - "To sum up a record with its own actions: use nph-card."
  - "For the title and the actions of the page: use the Page header block, once."
  - "For the action bar that closes the flow: use the Footer action bar block, below all the sections."
api:
  heading:
    type: string
    required: true
    default: "empty"
    reflects: false
    constraint: >-
      The section title, already localized. It is a heading of the block itself, never nph-page-header and
      never a second h1 (DP-FS1), in text/heading-md and color/foreground. It wraps and is never cut. Empty
      draws nothing and emits console.error in development: a section with no title is not a state of the
      block.
  heading-level:
    type: enum
    values: [2, 3, 4, 5, 6]
    required: false
    default: 2
    reflects: false
    constraint: >-
      The level of the title, below the h1 of the page (DP-FS1), as the heading-level of nph-card. The
      property is headingLevel. A value outside the list, 1 included, draws nothing and emits console.error
      in development.
  slot:
    type: "default slot"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The content of the section, everything below the header: fields in nph-field, switches, a divider, a
      notice or any other piece, in any number and order. Each item takes the width of the slot, 24 px apart
      and 24 px below the header (DP-FS2). An empty slot leaves the title alone. A group of related options
      takes an nph-field around it, named by its label.
variants: not_applicable
states:
  default:
    token: "color/card, color/border-subtle, elevation/raised, text/heading-md"
    changes_for_user: "The title, then the fields of the subject in the order the author gave."
business_rules:
  - "One section per subject; another subject opens another instance."
  - "Every item goes in the slot, at the width of the slot; nothing stays outside it."
  - "The header is on in every section."
  - "The block has no state of its own: loading, error, disabled and focus belong to the pieces of the slot."
  - "An error of the whole area is an inline nph-notification that the product places above the fields (DP-FS6)."
  - "The block sets no outer margin: the parent stacks the sections with space/section."
domain_errors: []
tokens:
  background: color/card
  outline: color/border-subtle, border/width
  corner: radius/surface
  padding: space/surface-padding
  shadow: elevation/raised
  title: text/heading-md, color/foreground
  header_to_slot_and_between_items: "core/space/600, straight by decision (DP-FS2), until form-section/gap exists"
  between_sections: "space/section, set by the parent"
ai_hints:
  - "Use nph-form-section for each subject of a form with more than one subject; give heading already localized."
  - "Put every field, switch, divider or notice in the default slot; build a line of two fields inside the slot."
  - "Stack several sections in a parent with space/section between them; the block sets no margin."
  - "Keep heading-level at 2 under the h1 of the page; raise it only inside a deeper structure."
  - "Never put an nph-card, a save action or the Footer action bar inside a section."
accessibility:
  semantics: "The title is a heading of the block, role heading with aria-level, level 2 by default. The section creates no landmark, no region and no role."
  accessible_name: "Not applicable: the block names nothing. Each control is named by the label of its nph-field."
  keyboard:
    - "Tab goes straight to the first piece of the slot that takes focus; the title and the divider are not Tab stops."
    - "Tab and Shift+Tab follow the document order, which is the visual order the author gave; the block does not trap the focus."
    - "The arrows, Enter and Space belong to each piece; the block intercepts no key."
  focus: "Each piece of the slot shows its own focus; the block adds none."
  contrast: "The title on color/card is 21.00:1 in light and 11.67:1 in dark. The outline color/border-subtle (1.34:1 light, 1.97:1 dark) is decorative: the shadow and the background complete the separation (WCAG 1.4.11)."
  color_alternative: "The block carries no state in color; a field error is written text, from nph-field."
invalid_combinations:
  - "An empty heading, or a heading-level outside 2 to 6: the block draws nothing and emits console.error in development."
  - "A second header, or a section with no title."
  - "An nph-card inside the section."
  - "A primary or save action in the section, or the Footer action bar inside it."
relations:
  combines_with: [nph-field, nph-input, nph-select, nph-textarea, nph-date-picker, nph-switch, nph-checkbox, nph-radio, nph-separator, nph-notification]
  parents: ["form page", "form step"]
  children: []
  complements_block: []
  appears_in: []
  requires:
    - "A header with the section title: in code, the heading of the block itself (DP-FS1)."
    - "The slot with the content of the section. Without the title and the slot, it is not this block."
    - "No Nephos component is required: the pieces of the slot combine with it."
  acceptable_variations:
    - "the slot with any content, in any number and order"
    - "an empty slot"
    - "several sections in one form, one instance each"
    - "two sections side by side, allowed and not drawn"
  layout_context: >-
    The page or the step of a form, in the layouts Form and settings (L9) and Multi-step flow (L4). The parent
    stacks the sections with space/section. The neighbors are the Footer action bar, which owns the action
    that closes the flow, and the Empty and loading states, which give the loading of the section and the
    error of a failed load; an error of the whole area is an inline nph-notification set by the product.
  composition_goal: "Show where each group of fields starts and ends."
anti_patterns:
  - "A section around a short form with a single subject."
  - "An nph-card inside the section."
  - "Two headers in one instance."
  - "A container around each field."
  - "space/section between the items of one slot."
  - "nph-label as the section title."
sources:
  design_md: "design.md, space/surface-padding, space/section, radius/surface, elevation/raised, text/heading-md and color/card"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-04, task DSA-175; DP-FS2 decided on 2026-12-07; DP-FS1, DP-FS3 to DP-FS6 pending"
  tests: "packages/web-components/src/blocs/nph-form-section/nph-form-section.test.ts"
  usage_evidence: "The approved mock is the drawing accepted on page 2:7 of the blocks file (Pend. 7); the Signature screens E1a, E2a, C4, M1 and M5 are a reference of use"
  storybook: "packages/web-components/src/blocs/nph-form-section/nph-form-section.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 2:7, documentation 2231:1373, annex 2231:2110 and the single COMPONENT 1397:251 (no COMPONENT_SET)"
---

# form-section

The element is `nph-form-section`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.

## Function

**The problem it solves:** a page or a step of a form often covers more than one subject. The section
shows where each group of fields starts and ends: a container with a header that names the subject
and an open slot with its fields.

**When to use:**
- A page or a step of a form with more than one subject, one section per subject.
- A section whose content changes from form to form, in any number of pieces.
- Several subjects on one page, stacked by their parent with `space/section`.

**When NOT to use:**
- A short form with a single subject: the fields straight on the page, under the Page header.
- To filter a list: the Filter bar block.
- To sum up a record with its own actions: `nph-card`.
- For the title and actions of the page: the Page header block. For the flow action: the Footer
  action bar block.

## Variants

**By appearance:** `not_applicable`; the block is a single component with no variants.
**By size:** `not_applicable`; the section takes the width of the form column (DP-FS4).
**By density:** `not_applicable`.
**Choose this variant when:** `not_applicable`.
**Do not combine with:** a second header, an `nph-card` inside, a save action inside.

## States

| State | Token | What changes for the person |
|---|---|---|
| Default | `color/card`, `color/border-subtle`, `elevation/raised`, `text/heading-md` | The title, then the fields of the subject |

**Feedback and focus:** the block is not interactive. Hover, focus, error, disabled and loading
belong to the pieces of the slot; a long title wraps and moves the slot down, nothing is cut.

**Business rule the piece carries:**
- One section per subject; every item in the slot, at its width.
- The header is on in every section.
- The block sets no outer margin; the parent stacks the sections with `space/section`.

**Domain error states:** none of its own. A field error is the `nph-field`'s; an error of the whole
area is an inline `nph-notification` that the product places (DP-FS6).

**Provisional decisions:** DP-FS1 (the title is a heading of the block, level 2 to 6), DP-FS4 (the
width of the column) and DP-FS5 (the interface: `heading`, `heading-level` and one slot, no event)
follow their recommended behavior until the code owner decides; DP-FS6 too. DP-FS3 (a slot in the
Figma `nph-card`) is the design owner's and does not block. DP-FS2 is decided: the two gaps take the
token `form-section/gap`, which enters from Figma first; until then the CSS reads
`--nph-core-space-600`, a declared exception to A24 and A25 of `design.md` (debt).

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | The title is `role="heading"` with `aria-level`, level 2 by default; no landmark, no region, no role on the section |
| Accessible name | Not applicable; each control is named by the label of its `nph-field` |
| Keyboard and focus | Tab goes straight to the first piece of the slot, in the document order; the title and the divider are not stops; no key is intercepted |
| Contrast | The title 21.00:1 light and 11.67:1 dark; the outline is decorative, completed by the shadow and the background |
| Alternative to color | No state in color; a field error is written text |
| Touch target | Not applicable; each piece follows its spec, with one control size per form |
| Announcement | None of its own |

## Relations

**Combines with:** `nph-field`, `nph-input`, `nph-select`, `nph-textarea`, `nph-date-picker`,
`nph-switch`, `nph-checkbox`, `nph-radio`, `nph-separator`, `nph-notification`.
**What is the parent:** the page or the step of a form, or a parent that stacks sections with
`space/section`.
**What is the child:** the pieces of the slot, which the author chooses.
**Which block this piece complements:** none.
**Requires:** a header with the section title (in code, the heading of the block itself) and the slot.
No Nephos component is required.
**Acceptable variations:** the slot with any content, in any number and order, or empty; several
sections in one form; two sections side by side, allowed and not drawn.
**Layout context:** the page or the step of a form, in Form and settings (L9) and Multi-step flow (L4);
the neighbors are the Footer action bar and the Empty and loading states.
**Composition goal:** show where each group of fields starts and ends.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Background | `color/card` |
| Outline | `color/border-subtle`, `border/width` |
| Corner | `radius/surface` |
| Padding | `space/surface-padding` |
| Shadow | `elevation/raised` |
| Title | `text/heading-md`, `color/foreground` |
| Header to slot, and between the items | `core/space/600`, straight by decision until `form-section/gap` exists (DP-FS2) |
| Between sections | `space/section`, set by the parent |

**Usage restrictions:** the block creates no token and no layer of its own; the gap debt leaves when
`form-section/gap` enters.

**AI hints:**
- Use one `nph-form-section` per subject of the form, with `heading` already localized.
- Put every piece in the default slot; build a line of two fields inside it.
- Stack sections in a parent with `space/section`.
- Keep `heading-level` at 2 under the h1 of the page.
- Never put an `nph-card`, a save action or the Footer action bar inside.

## Examples

**Recommended case:** `Título da seção` with a text field, a select, a text area, a divider and three
switches, the first two on (the default content of the component `1397:251`).
**Alternative case:** two sections of one form stacked with `space/section`: `Dados pessoais` with
name, e-mail and department, and `Preferências de contato` with the channel, the notes, a divider and
two switches.

## Anti-patterns

- **Do not wrap a single-subject form in a section** — put the fields on the page, under the Page header.
- **Do not put an `nph-card` in the section** — a card never holds a card, and the section holds fields.
- **Do not give one instance two headers** — open another instance for the other subject.
- **Do not wrap each field in a container** — one container per section.
- **Do not use `nph-label` as the section title** — the heading of the block is the title.

## Sources and decisions

- **The repository `design.md`:** the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on
  2026-12-04 (task DSA-175); DP-FS2 decided on 2026-12-07; DP-FS1 and DP-FS3 to DP-FS6 pending.
- **Tests:** `packages/web-components/src/blocs/nph-form-section/nph-form-section.test.ts`.
- **Storybook:** `packages/web-components/src/blocs/nph-form-section/nph-form-section.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `2:7`, documentation `2231:1373`, annex
  `2231:2110`, the single COMPONENT `1397:251`.
