---
piece: nph-badge
level: component
status: active
solves: >-
  Labels the state or category of an item with one or two words, so the
  person recognizes the item without reading the detail.
use_when:
  - "To label the status or the category of an item."
  - "Choose the severity by meaning. A permanent status uses secondary or primary; success confirms an event that has just happened."
  - "Write one or two words."
  - "Turn the icon on only to reinforce the word."
  - "Give one status per item."
do_not_use_when:
  - "As a button: the badge takes no click and no focus. Use nph-button."
  - "success as a permanent badge: use secondary or primary."
  - "A badge without text, with only an icon."
  - "Two status badges on the same item."
  - "A sentence inside the badge: supporting text stays outside the component."
  - "Painting the background or the text by hand: the color comes from the severity and the emphasis."
api:
  severity:
    type: enum
    values: [primary, secondary, info, warn, help, danger, success]
    required: false
    default: primary
    reflects: true
    constraint: >-
      The Figma type. Choose by meaning: a permanent state uses
      secondary or primary; success confirms an event that has just
      happened. It reflects because the internal CSS selects the color by it. A value
      outside the list draws nothing and emits console.error in development.
  emphasis:
    type: enum
    values: [solid, light]
    required: false
    default: solid
    reflects: true
    constraint: >-
      The Figma emphasis. It reflects because the internal CSS selects the color by it.
      A value outside the list draws nothing and emits console.error in
      development.
  text:
    type: string
    required: true
    default: "empty"
    reflects: false
    constraint: >-
      One or two words, already localized by the consuming application. It is the
      accessible name. Empty or whitespace-only shows nothing and is not an error: no word,
      no badge.
  icon:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      A name from the nph-icon core, drawn before the text in icon/size-sm and
      in the text color. Empty leaves the badge without an icon. A name outside the core
      draws nothing and emits console.error in development.
variants:
  severity:
    axis: appearance
    choose_when: "By the meaning of the state or category, never by the color. primary: use for a permanent state or category that needs to stand out, in the brand color. secondary: use for a permanent state or category, without emphasis. info: use for something the person needs to know about the item. warn: use when the item asks for care before proceeding. help: use when the item has an explanation or help. danger: use for a negative state of the item, such as rejected. success: use to confirm an event that has just happened, never for a permanent state."
    do_not_combine_with: ["success in a permanent state"]
  emphasis:
    axis: appearance
    choose_when: "solid: use to give the badge weight. light: use to accompany the item without competing for attention."
    do_not_combine_with: []
states:
  default:
    token: "the background and text pair of the type and emphasis, in the tokens block"
    changes_for_user: "The badge shows the word; it does not change with interaction, because it receives neither click, focus nor hover."
business_rules:
  - "One state per item."
  - "Without text there is no badge."
domain_errors: []
tokens:
  container: [radius/full, space/inline-tight, space/control-padding]
  icon_text_gap: space/inline-tight
  text: text/label-sm
  icon: icon/size-sm
  solid_primary: [badge/primary-solid-background, badge/primary-solid-foreground]
  solid_secondary: [badge/secondary-solid-background, badge/secondary-foreground]
  solid_status: [badge/info-solid-background, badge/info-solid-foreground, badge/warn-solid-background, badge/warn-solid-foreground, badge/help-solid-background, badge/help-solid-foreground, badge/success-solid-background, badge/success-solid-foreground]
  solid_danger: [badge/danger-solid-background, badge/danger-solid-foreground]
  light_primary: [badge/primary-light-background, badge/primary-light-foreground]
  light_secondary: [badge/secondary-light-background, badge/secondary-foreground]
  light_status: [badge/info-light-background, badge/info-light-foreground, badge/warn-light-background, badge/warn-light-foreground, badge/help-light-background, badge/help-light-foreground, badge/success-light-background, badge/success-light-foreground]
  light_danger: [badge/danger-light-background, badge/danger-light-foreground]
ai_hints:
  - "Use nph-badge to label the state or category of an item; for an action, use nph-button."
  - "Choose severity by meaning. A permanent state is secondary or primary; success is the event that has just happened."
  - "Write one or two words in text. A supporting sentence stays outside the badge."
  - "Turn on icon only to reinforce the word; the icon inherits the text color."
  - "Do not paint the background or the text: the color comes from severity and emphasis."
accessibility:
  semantics: "Text only, without a role. The icon is decorative."
  accessible_name: "The badge text."
  keyboard: []
  focus: "The badge receives neither focus nor click."
  contrast: "The text passes 4.5:1 in every type and emphasis, in both schemes and in every brand; the lowest value is 4.78:1, in the primary light of the light scheme."
  color_alternative: "Every badge has text; color is never the only signal, and the icon only reinforces the word."
invalid_combinations:
  - "A badge without text, with only an icon — without a word there is no badge."
  - "Two status badges on the same item — one state per item."
  - "A clickable badge, with hover or with focus — use nph-button."
  - "A badge with a count — the badge labels state or category."
  - "emphasis other than solid and light — it does not exist."
relations:
  combines_with: [nph-icon]
  parents: ["list or table row", "item header"]
  children: [nph-icon]
  complements_block: [page-header, collapsible-option-group, edit-panel, ai-panel, app-grid, participant-list]
  appears_in: []
anti_patterns:
  - "Using it as a button."
  - "Using success as a permanent badge."
  - "Putting a sentence inside the badge."
  - "Painting the background or the text by hand."
  - "Creating a type or emphasis outside the list."
sources:
  design_md: "design.md, text/label-sm, radius/full, space/inline-tight, space/control-padding, icon/size-sm and the color/* and status/* colors of the tokens block"
  decision: "P68 — API and semantics of nph-badge and nph-button, 05-10-2026"
  tests: "packages/web-components/src/components/nph-badge/nph-badge.test.ts and nph-badge.docs.test.ts"
  usage_evidence: "`pending` — no approved screen consumes the badge yet"
  storybook: "packages/web-components/src/components/nph-badge/nph-badge.stories.ts and nph-badge.docs.stories.ts"
  figma: "DS-IA-NEPHOS 5.0, nph-badge frame 1196:1100 and set 878:30"
---

# nph-badge

## Function

**The problem it solves:** labels the state or category of an item with one or two
words, so the person recognizes the item without reading the detail.

**When to use:**

- To label the state of an item, such as that of a document or a request.
- To label the category of an item.
- With an icon, only to reinforce the word.

**When NOT to use:**

- **As a button** — the badge receives neither click nor focus; use `nph-button`.
- **Without text** — if there is nothing to write, there is no badge.
- **For a sentence** — the supporting text stays outside the piece, next to the badge.
- **For a second state on the same item** — one state per item.

## Variants

**By appearance:** `severity` (the Figma type) and `emphasis` (the emphasis).

- `severity` is chosen **strictly** by meaning. A permanent state uses
  `secondary` or `primary`; `success` confirms an event that has just happened.
  What separates `primary` from `secondary` is whether the state needs to stand out.

| `severity` | When to use |
|---|---|
| `primary` | Use for a permanent state or category that needs to stand out, in the brand color. |
| `secondary` | Use for a permanent state or category, without emphasis. |
| `info` | Use for something the person needs to know about the item. |
| `warn` | Use when the item asks for care before proceeding. |
| `help` | Use when the item has an explanation or help. |
| `danger` | Use for a negative state of the item, such as rejected. |
| `success` | Use to confirm an event that has just happened, never for a permanent state. |

- `emphasis` `solid` gives the badge weight; `light` accompanies the item without competing for attention.

| `emphasis` | When to use |
|---|---|
| `solid` | Use to give the badge weight. |
| `light` | Use to accompany the item without competing for attention. |

**By size and density:** `not_applicable`. The badge has a single size.

**Do not combine with:** `success` in a permanent state.

## States

| State | Token | What changes for the person |
|---|---|---|
| Default | the background and text pair of the type and emphasis | The badge shows the word; it does not change with interaction |

**Feedback and focus:** the badge receives neither click, focus nor hover. The hover left Figma on
02-10-2026, because the badge is not clickable.

**Business rule the piece carries:** one state per item, and without text there is no badge.

**Domain error states:** none.

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | Text only, without a role. The icon is decorative |
| Accessible name | The badge text |
| Keyboard and focus | The badge receives neither focus nor click |
| Contrast | The text passes 4.5:1 in every type and emphasis, in both schemes and in every brand; the lowest value is 4.78:1, in the `primary` `light` of the light scheme |
| Alternative to color | Every badge has text; color is never the only signal, and the icon only reinforces the word |

## Relations

**Combines with:** `nph-icon`, which draws the optional icon.

**What is the parent:** a list or table row and the header of an item.

**What is the child:** `nph-icon`, through the `icon` property. The badge has no slot.

**Which block this piece complements:** `page-header`, for the status of the item header (optional), and `collapsible-option-group`, for the badge that says the options are optional, and `edit-panel`, for the warning badge that says the situation of the record beside the title (optional), and `ai-panel`, for the badge "IA" that marks the summary as generated. It is also used by `app-grid`, for the New badge in the status slot of the card, secondary light. It is also used by `participant-list`, for `Posicionando campos`, `Externo`, `Mínimo do tipo` and `Exigido a mais`.

**Appears in layouts:** none.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Container | `radius/full`; `space/inline-tight` at the top and bottom and `space/control-padding` on the sides |
| Space between icon and text | `space/inline-tight` |
| Text | `text/label-sm`, on a single line |
| Icon | `icon/size-sm`, in the text color |
| `solid` | `badge/<type>-solid-background` and `badge/<type>-solid-foreground` for `primary`, `info`, `warn`, `help`, `success` and `danger`; `secondary`: `badge/secondary-solid-background` and `badge/secondary-foreground` |
| `light` | `badge/<type>-light-background` and `badge/<type>-light-foreground` for `primary`, `info`, `warn`, `help`, `success` and `danger`; `secondary`: `badge/secondary-light-background` and `badge/secondary-foreground` |

**Usage restrictions:** the color comes from `severity` and `emphasis`, in both schemes. In a
part of the screen with another brand, `data-nph-brand` and `data-nph-color-scheme` go on the same
element (P67). The L-b limit is in P68: the `use` of some tokens in `design.md` does not
cite the badge yet.

**AI hints:**

- Use `nph-badge` to label the state or category of an item; for an action, use
  `nph-button`.
- Choose `severity` by meaning. A permanent state is `secondary` or `primary`;
  `success` is the event that has just happened.
- Write one or two words in `text`. The supporting sentence stays outside the badge.
- Turn on `icon` only to reinforce the word; the icon inherits the text color.
- Do not paint the background or the text: the color comes from `severity` and `emphasis`.

## Examples

**Recommended case:** next to "Annual report", the `secondary` `solid` badge
"Draft", which is a permanent state of the document.

**Alternative case:** next to "Request 218", the `danger` `light` badge "Rejected",
with the `circle-xmark` icon reinforcing the word.

## Anti-patterns

- **Do not use as a button** — the badge receives neither click nor focus; use `nph-button`.
- **Do not use `success` as a permanent badge** — use `secondary` or `primary`.
- **Do not put a sentence inside the badge** — the supporting text stays outside the piece.
- **Do not paint the background or the text by hand** — the color comes from the type and the emphasis.
- **Invalid combinations:** a badge with only an icon; two status badges on the same item;
  a clickable badge, with hover or with focus; a badge with a count; emphasis other than `solid` and
  `light`.
- **Do not create without a decision:** a new type, emphasis, size or state.

## Sources and decisions

- **The repository `design.md`:** `text/label-sm`, `radius/full`, `space/inline-tight`,
  `space/control-padding`, `icon/size-sm` and the `color/*` and `status/*` colors of the tokens
  table.
- **The originating decision:** P68, of 05-10-2026. The frame was accepted and was
  completed on 02-10-2026, when the hover left.
- **Tests:** `packages/web-components/src/components/nph-badge/nph-badge.test.ts` and `nph-badge.docs.test.ts`.
- **Usage evidence:** `pending` — no approved screen consumes the badge yet.
- **Storybook:** `packages/web-components/src/components/nph-badge/nph-badge.stories.ts` (Validation) and
  `nph-badge.docs.stories.ts` (Docs).
- **Figma:** `nph-badge` frame (`1196:1100`) and set `878:30` in `DS-IA-NEPHOS 5.0`.
