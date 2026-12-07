---
piece: document-upload
level: block
status: active
solves: >-
  Lets the person attach one or more files to a document and give the document a name and a type without leaving
  the step: the file field with the drop zone and its list, then the fields Name and Type, inside a section of a form.
use_when:
  - "A form section whose subject is a document: the person sends the file and then gives its name and type."
  - "The person may send one or several files: the zone always accepts more than one and the list grows below it."
  - "The zone shares the section with other fields in a wide container: the compact format, inside nph-field."
  - "The reason of a refusal or the limit of files must show in the zone."
  - "Files already saved show as done items, the name as the link that opens the file."
do_not_use_when:
  - "Only the zone, with no name and no type: use nph-file-upload alone."
  - "The files of a record outside a form, in table columns: use nph-data-table."
  - "The confirmation of a removal: the page does it with nph-popconfirm, outside the block."
  - "The section card and the fields of the form: use the Form section block, which holds this one."
  - "The bar with Save draft and the main action: use the Footer action bar block."
  - "A single file: the single file field nph-input-file, which does not exist yet (DP-DU7)."
api:
  slot-file:
    type: "slot file"
    required: true
    default: "none"
    reflects: false
    constraint: >-
      The nph-field named by its label (File), around an nph-file-upload with format compact. The page writes the
      nph-field because nph-field takes its control as a light DOM child, and gives the zone every text, the list in
      files, accept, max-size, max-files and the size of the form. The zone draws its own list of nph-file-upload-item
      right below it, and uses its default format below 668 px by its own rule. Missing, the block renders anyway and
      emits console.warn in development, once while it lasts.
  slot-name:
    type: "slot name"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The nph-field Document name, around an nph-input. The page gives its label, placeholder, value and error.
      One Name and Type pair per section, describing the document of the section (DP-DU11).
  slot-type:
    type: "slot type"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The nph-field Document type, around an nph-select. The page gives its label, placeholder, options, value and
      error. With two to five types the page uses nph-radio, by the rule of nph-select (DP-DU6).
  default-slot:
    type: "default slot"
    required: false
    default: "none"
    reflects: false
    constraint: "The block has no default slot: an element with no slot attribute, or with another slot name, is not drawn."
variants:
  fields:
    axis: appearance
    choose_when: "Name and Type side by side when the block is 668 px wide or more; stacked below it. The Figma property `campos`. The page does not choose: the width of the block does."
    do_not_combine_with: ["a window breakpoint: the block reads its own width"]
  zone-format:
    axis: appearance
    choose_when: "The zone compact from 668 px of block, default below, by the rule of nph-file-upload itself."
    do_not_combine_with: ["compact in a block narrower than 668 px: the zone uses the default format there"]
states:
  rest:
    token: "the tokens of nph-file-upload, nph-file-upload-item, nph-field, nph-input and nph-select"
    changes_for_user: "The zone, the list of files and Name and Type, in this order."
  empty:
    token: "file-upload/*"
    changes_for_user: "Only the zone, with its rule and the button Choose files; Name and Type below."
  zone:
    token: "file-upload/*"
    changes_for_user: "Hover, focus, dragging, error, limit and disabled belong to the zone, each by its spec; the reason shows once, in place of the rule."
  item:
    token: "file-upload-item/*"
    changes_for_user: "Ready, uploading, sent, error with Try again, and done, each by the spec of the item."
  fields:
    token: "input/*, select/*"
    changes_for_user: "Rest, focus, error (the sentence under the field) and disabled belong to Name and Type, each by its spec."
business_rules:
  - "The block is the content of the slot of the Form section: it draws no card, no title and no outline of its own, and a card never holds a card (DP-DU8)."
  - "The order is the file field, Name, Type, whatever the order the author wrote the children in."
  - "The page owns the list, the texts and the values; the block keeps no state and adds no event, ARIA or token to the pieces."
  - "A saved file is removed only after the page confirms it with the destructive nph-popconfirm; a file not yet sent is removed with no confirmation (DP-DU1). The page listens to nph-file-upload-remove, asks, and only then takes the entry out of files."
  - "While a file uploads or an item is in error, the page shows what is missing above the Footer action bar and does not disable the button; Save draft keeps only the files already sent (DP-DU3)."
  - "The reason of a refusal shows once, in the zone, in place of the rule; the page adds no notification and no line under the zone."
  - "The buttons follow the size of the form, default or large, never compact."
  - "One Name and Type pair per section (DP-DU11)."
domain_errors:
  - "A file whose type is not accepted: the zone is in error and says the reason in place of the rule; the button stays enabled."
  - "A file above max-size: the page adds it as an item in error with the reason."
  - "More files than max-files: the zone says the limit and how to free space."
  - "A file that failed to upload: the page sets the entry to error with the reason; the item offers Try again."
tokens:
  between_the_fields: "space/stack"
  between_nome_and_tipo_side_by_side: "space/inline"
  everything_else: "the tokens of the pieces: file-upload/*, file-upload-item/*, the label, input and select tokens"
  card_title_and_gaps_of_the_section: "the Form section block (DSA-175)"
ai_hints:
  - "Put nph-document-upload inside the slot of nph-form-section, with the title of the subject as the heading of the section."
  - "Write three nph-field children: slot=file around an nph-file-upload with format=compact, slot=name around an nph-input and slot=type around an nph-select."
  - "Own the list: set files, and change it when nph-file-upload-add, nph-file-upload-remove and nph-file-upload-retry fire."
  - "Give the zone every text, already localized, including the four messages of the live region; with an empty list the button reads Choose files, with files Choose more files."
  - "Ask before removing a saved file with nph-popconfirm; do not ask for a file not yet sent."
  - "Use the default or large size on the zone, the input and the select, never compact."
  - "Never draw a card or a second title inside the block."
accessibility:
  semantics: "The block creates no landmark, no role and no live region. The zone is a group named by the label of its nph-field; each piece keeps its own semantics."
  accessible_name: "The zone button, its visible text, with the rule as its description; the remove button carries the file name; Name and Type are named by their visible labels."
  keyboard:
    - "Tab goes through the zone button, each item (the name link or Try again, then the remove button), Name and Type, in the visual order. The zone takes no focus."
    - "Shift+Tab goes back in the same order; the block does not trap the focus and intercepts no key."
    - "Enter and Space on the zone button open the system file picker, and the focus goes back to the button when it closes."
    - "After a removal the focus goes to the remove button of the next item, then of the previous one, then to the zone button; after Try again, to the remove button of the same item."
  focus: "The Nephos ring of each piece; the block adds none."
  contrast: "The text of the zone, of the item and of the labels keeps 4.5:1 and the focus border 3:1 on color/card in every brand and mode; the dashed border of the zone does not identify the control, the button does (WCAG 1.4.11)."
  color_alternative: "Error, limit, sent and done carry an icon and text; the reason of the zone is written text."
invalid_combinations:
  - "A card, a title or a second heading inside the block."
  - "The reason of the zone repeated in a notification or in a line under the zone."
  - "A compact size on any button."
  - "The compact format in a block narrower than 668 px: the zone falls back by itself."
  - "A single file only: the zone is for several files (DP-DU7)."
relations:
  combines_with: [nph-form-section, nph-field, nph-file-upload, nph-input, nph-select, nph-radio, nph-popconfirm]
  parents: ["form-section", "a form section"]
  children: [nph-field, nph-file-upload, nph-file-upload-item, nph-input, nph-select]
  complements_block: []
  appears_in: []
  requires:
    - "The section card and the fields of the form, which the Form section block defines, with its slot and its header."
    - "nph-file-upload, the drop zone, with nph-file-upload-item, the item of each file."
    - "An nph-field around the zone, with its label."
    - "nph-button and nph-icon, which the zone and the item use."
    - "An nph-input in the field Name and an nph-select in the field Type, each inside its own nph-field."
  acceptable_variations:
    - "fields: Name and Type stacked or side by side, by the width of the block"
    - "the zone compact or default, by the width of the container"
    - "the list empty or with files"
    - "each item ready, uploading, sent, error or done"
    - "in every variation the block keeps the same order of the pieces"
  layout_context: >-
    L4 Step flow, in the filling step of the sending flow, inside the section card of the Form section, in the form
    column. The column needs the minimum width of the compact zone (668 px) for the compact format; the width of the
    column comes from the Form section.
  composition_goal: "The person attaches the files of a document, follows each upload and gives the document its name and type, without leaving the step."
anti_patterns:
  - "Repeating the reason of the error in a notification when the zone already says it."
  - "Color as the only signal of the zone error."
  - "The compact zone in a narrow container."
  - "A card inside the section card."
  - "Drag and drop as the only way to add a file."
  - "The remove button with no file name."
  - "A scroll on the list."
sources:
  design_md: "design.md, space/stack, space/inline, the file-upload/* and file-upload-item/* tokens and the page margins (no new breakpoint)"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-04, task DSA-178; DP-DU5 decided on 2026-12-07; DP-DU1 to DP-DU4, DP-DU6 and DP-DU8 to DP-DU11 pending, DP-DU7 with Indiane"
  tests: "packages/web-components/src/blocs/nph-document-upload/nph-document-upload.test.ts"
  usage_evidence: "The approved mock is the drawing accepted on page 7:10 of the blocks file; the Signature screens E1a, E2a, E2d and M1a are a reference of use"
  storybook: "packages/web-components/src/blocs/nph-document-upload/nph-document-upload.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 7:10, documentation 2249:19556, annex 2249:19584, COMPONENT_SET 2060:614"
---

# document-upload

The element is `nph-document-upload`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other. The identifier is
not `file-upload`, because `nph-file-upload` is already the tag of the component this block composes.

## Function

**The problem it solves:** in a form, a section whose subject is a document needs the person to attach the file,
follow each upload and say what the document is. The block places, inside one section of the Form section block,
the file field with the drop zone and its list of files, and the fields Name and Type.

**When to use:**
- A form section whose subject is a document: the file first, then its name and type.
- One or several files: the zone always accepts more than one.
- The zone shares the section with other fields in a wide container: the compact format.
- The reason of a refusal or the limit of files must show in the zone.

**When NOT to use:**
- Only the zone, with no name and no type: `nph-file-upload` alone.
- The files of a record outside a form: `nph-data-table`.
- The confirmation of a removal: `nph-popconfirm`, used by the page.
- The section card and the fields of the form: the Form section block.
- The Footer action bar, a neighbor.
- A single file: `nph-input-file`, which does not exist yet.

## Variants

**By appearance:** `Nome` and `Tipo` stacked or side by side, and the zone compact or default, both by the width
of the block. The Figma property `campos` is switched by hand in the drawing; in code the width decides.
**By size:** the size of the form on the pieces, default or large; never compact.
**By density:** `not_applicable`.
**Choose this variant when:** the page never chooses; from 668 px of block, side by side; below it, stacked.
**Do not combine with:** a card inside, a second title, a compact button.

## States

| State | Token | What changes for the person |
|---|---|---|
| Rest | the tokens of the pieces | The zone, a done item, Name and Type |
| Empty list | `file-upload/*` | Only the zone, with Name and Type below |
| Hover and focus on the zone button | the tokens of `nph-button` | The button changes and the zone icon turns solid; the zone takes no focus |
| Dragging | `file-upload/*-dragging` | The brand colors, the phrase to drop and the solid icon |
| Zone error | `file-upload/*-error` | The reason takes the place of the rule, with `circle-xmark`; the button stays |
| Limit | `file-upload/*-limit` | The phrase of the limit, how to free space and a disabled button |
| Disabled | `file-upload/disabled-opacity` | The whole zone dims; the items go back to the ready look with disabled buttons |
| Item ready, uploading, sent, error, done | `file-upload-item/*` | Name, format and size; the percentage in text; the check; the reason and Try again; the name as a link |
| Name and Type | `input/*`, `select/*` | Rest, focus, error (the sentence under the field) and disabled |

**Feedback and focus:** the zone has one polite live region; the block adds none. The focus after a removal
goes to the remove button of the next item, then of the previous one, then to the zone button; after Try again to
the remove button of the same item.

**Business rule the piece carries:**
- The block draws no card and no title: the Form section gives them.
- The order is file field, Name, Type, whatever the order the author wrote.
- The page owns the list and every text; the block keeps no state.
- A saved file is removed only after `nph-popconfirm` confirms it.

**Domain error states:** a type that is not accepted, a size above the limit, more files than `max-files` and a
failed upload, each said by the zone or the item. The sentence of an error of Name or Type is the `nph-field`'s.

**Provisional decisions:** DP-DU1 (the confirmation of a saved file), DP-DU2 (668 px), DP-DU3 (the Footer action
bar), DP-DU4 (the disabled item), DP-DU6 (nph-select for the type), DP-DU8 (the Form section), DP-DU9 (the
identifier), DP-DU10 (the interface) and DP-DU11 (one Name and Type pair) follow their recommended behavior until
the code owner decides. DP-DU5 (the card of the Form section) is decided by the design owner. DP-DU7
(`nph-input-file`) is with Indiane and does not block. How the page anchors the confirmation to the remove button
inside the item is open: `nph-popconfirm` finds its trigger by id in its own root, and the button lives in the
shadow root of the item.

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | No landmark, no role, no live region of its own; the zone is a group named by the label of its `nph-field` |
| Accessible name | The zone button by its text with the rule as description; the remove button by the file name; Name and Type by their labels |
| Keyboard and focus | Tab: the zone button, each item, Name, Type; no trap; no key intercepted |
| Contrast | Text 4.5:1 and focus border 3:1 on `color/card` in every brand and mode |
| Alternative to color | Icon and text in every state |
| Touch target | The buttons are 36 px by default and 44 px large; never compact |
| Announcement | The polite live region of `nph-file-upload`, with no announcement per percent |
| Reduced motion | The block adds no animation; each piece keeps its own |

## Relations

**Combines with:** `nph-form-section`, `nph-field`, `nph-file-upload`, `nph-input`, `nph-select`, `nph-radio`,
`nph-popconfirm`.
**What is the parent:** the Form section block, in its slot.
**What is the child:** the file field with the zone and its items, and the fields Name and Type.
**Which block this piece complements:** none.
**Requires:** the section card and the fields of the form, which the Form section block defines; `nph-file-upload`
with `nph-file-upload-item`; an `nph-field` around the zone; `nph-button` and `nph-icon`, which the zone and the
item use; an `nph-input` in Name and an `nph-select` in Type, each in its own `nph-field`.
**Acceptable variations:** Name and Type stacked or side by side; the zone compact or default; the list empty or
with files; each item ready, uploading, sent, error or done; the same order of the pieces in all of them.
**Layout context:** L4 Step flow, in the filling step of the sending flow, inside the section card of the Form
section, in the form column; the column needs 668 px for the compact format.
**Composition goal:** the person attaches the files of a document, follows each upload and gives the document its
name and type, without leaving the step.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Between the file field, Name and Type | `space/stack` |
| Between Name and Type side by side | `space/inline` |
| Card, title and gaps of the section | the Form section block |
| Zone, item, labels, input and select | the tokens of each piece |

**Usage restrictions:** the block creates no token and no layer of its own, and sets no color, border, shadow,
radius or padding. The width of the container rule, 41.75rem, is written in the CSS because a container query
takes no custom property; it is the width from which `nph-file-upload` uses the compact format, not a breakpoint
of the window.

**AI hints:**
- Put the block in the slot of `nph-form-section`.
- Write three `nph-field` children with `slot="file"`, `slot="name"` and `slot="type"`.
- Own the list and answer the three events of the zone.
- Give every text, already localized; the button reads `Choose files` with an empty list and `Choose more files`
  with files.
- Ask before removing a saved file; use the default or large size, never compact.

## Examples

**Recommended case:** the section `Documento`, the field `Arquivo` with the rule
`PDF ou Word, até 25 MB. Word vira PDF ao enviar.`, the done item
`Contrato de prestação de serviços - Fornecedor X.pdf` with the status `Envio concluído, clique para abrir`, and the
fields `Nome do documento` and `Tipo de documento` filled in.
**Alternative case:** the limit reached, `Limite de 5 arquivos atingido` with the button disabled; and a type the
zone does not accept, with the reason `Arquivo não aceito: envie PDF ou Word de até 25 MB.` in place of the rule.

## Anti-patterns

- **Do not repeat the reason of the error in a notification** — the zone says it once, in place of the rule.
- **Do not show the error only by color** — the icon and the reason in text.
- **Do not use the compact zone in a narrow container** — below 668 px the zone switches by itself.
- **Do not put a card inside the section card** — a card never holds a card.
- **Do not make dragging the only way to add a file** — the zone button is the alternative.
- **Do not leave the remove button without the file name.**
- **Do not put a scroll on the list** — it grows with the page.

## Sources and decisions

- **The repository `design.md`:** the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on 2026-12-04
  (task DSA-178); DP-DU5 decided on 2026-12-07; the other pending decisions follow their recommendation.
- **Tests:** `packages/web-components/src/blocs/nph-document-upload/nph-document-upload.test.ts`.
- **Storybook:** `packages/web-components/src/blocs/nph-document-upload/nph-document-upload.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:10`, documentation `2249:19556`, annex `2249:19584`,
  COMPONENT_SET `2060:614`.
