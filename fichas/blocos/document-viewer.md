---
piece: document-viewer
level: block
status: active
solves: >-
  Shows the pages of a PDF inside the product: a frame with a bar at the top (file name, page counter with Previous and
  Next, zoom, Download PDF) and the sheet area that scrolls below it. In the signature flow it draws the field boxes over
  the page, and it shows its own states: loading, error, empty and no permission.
use_when:
  - "A person reads a PDF document inside the screen, without leaving the product."
  - "A person signs the fields that are theirs, seeing the boxes over the page."
  - "A sender checks where each field was placed, or places a new one by dropping it from the Draggable item palette."
do_not_use_when:
  - "A PDF that is only downloaded: use a link with Download, with no block."
  - "An image, a video or a spreadsheet: the block is only for PDF."
  - "The list of pages: use the Page thumbnails block beside it."
  - "Drawing the PDF itself: the block brings no engine; the product draws each page into the slot of the sheet."
api:
  mode:
    type: "'sign' | 'setup' | 'reading'"
    required: false
    default: "sign"
    reflects: true
    constraint: "The Figma `modo`. Sign: the boxes of the person to sign. Setup: the placed boxes and the selected one. Reading: only the counter and Download PDF, no file name and no box. An unknown value draws nothing and emits console.error in development."
  navigation:
    type: "'continuous' | 'single'"
    required: false
    default: "continuous"
    reflects: true
    constraint: "The Figma `navegação`. Continuous scroll draws every sheet one below the other; single page draws the current sheet and Previous and Next change it."
  state:
    type: "'ready' | 'loading' | 'error' | 'empty' | 'no-permission'"
    required: false
    default: "ready"
    reflects: true
    constraint: "The state of the block. Empty is also what a ready document with no pages shows."
  loading-shape:
    type: "'known' | 'unknown'"
    required: false
    default: "known"
    reflects: false
    constraint: "Loading with a known shape draws a block skeleton on a sheet; unknown draws an nph-spinner md with the waiting text."
  file-name:
    type: "string"
    required: false
    default: "empty"
    reflects: false
    constraint: "The file name of the bar, cut with an ellipsis when long. It also names the frame region."
  total:
    type: "number"
    required: true
    default: "0"
    reflects: false
    constraint: "The number of pages, a whole number from 0. A value that is not a whole number draws no sheet and emits console.error in development."
  current:
    type: "number"
    required: false
    default: "1"
    reflects: true
    constraint: "The page in view, from 1. The product owns it: a value it writes scrolls to the page and fires no event."
  zoom:
    type: "number"
    required: false
    default: "100"
    reflects: true
    constraint: "The zoom, in percent. Minus and plus walk 50, 75, 100, 125, 150, 200 and 400 (DP-DV8)."
  fit:
    type: "'width' | 'page' | ''"
    required: false
    default: "empty"
    reflects: true
    constraint: "Which fit is on, so the menu checks it and the value button shows the percent that comes out. Other values are ignored with a development warning."
  page-width:
    type: "number"
    required: false
    default: "612"
    reflects: false
    constraint: "The width of one page at 100%, in CSS pixels. `page-height` is 792 by default. They size the sheet; the engine fills it."
  fields:
    type: "{ id, page, x, y, width, height, state, stateText, name, label?, avatar? }[]"
    required: false
    default: "[]"
    reflects: false
    constraint: "A property, not an attribute. The boxes over the pages, the position and the size in percent of the page; `state` is to-sign, placed, selected, signed, missing or read-only; every text already localized. A field with no id, an unknown state or a page outside 1 to total is skipped with a development warning. Reading mode draws none."
  texts:
    type: "Partial<NphDocumentViewerTexts>"
    required: false
    default: "by the language"
    reflects: false
    constraint: "The texts of the block, already localized. What is missing is written in Portuguese, English or Spanish by the lang nearest to the block."
  nph-viewer-page-change:
    type: "CustomEvent<{ page: number; source: 'button' | 'scroll' }>"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired once when the person changes the page with Previous or Next, or by scrolling, once the scroll stops. Bubbles and composed. Not fired when the product writes `current`."
  nph-viewer-zoom-change:
    type: "CustomEvent<{ zoom: number; fit: 'width' | 'page' | '' }>"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired once for a zoom step or a choice in the menu. Not fired when the product writes `zoom` or `fit`."
  nph-viewer-download:
    type: "CustomEvent<undefined>"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired by Download PDF, in the bar or in More. The Download PDF of the error notification comes through nph-action."
  nph-viewer-field-activate:
    type: "CustomEvent<{ id: string }>"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired by a click, Enter or Space on a box that operates. Signing, moving and configuring belong to the product."
  nph-viewer-field-drop:
    type: "CustomEvent<{ type: string; person: string; page: number; x: number; y: number }>"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired when a field of the Draggable item palette (the type `application/x-nph-field`) is dropped on a sheet; x and y are percent of that page. A drop outside a sheet, in reading mode or outside the ready state fires nothing."
variants:
  mode:
    axis: appearance
    choose_when: "sign for the person who signs; setup for the sender placing fields; reading when there is nothing to operate."
    do_not_combine_with: ["a box that operates in reading mode"]
  navigation:
    axis: appearance
    choose_when: "continuous for reading several pages; single when one page at a time is wanted. With more than one page in reading mode, use continuous."
    do_not_combine_with: ["single page with the product drawing every page"]
states:
  ready:
    token: "color/card, color/muted, color/border-subtle"
    changes_for_user: "The bar and the sheets; the boxes in sign and setup."
  loading:
    token: "skeleton/background, spinner/foreground"
    changes_for_user: "A block skeleton on the sheet or a spinner with the waiting text; the area is busy; the bar shows only the file name."
  error:
    token: "the notification tokens of the error type"
    changes_for_user: "The notification with Try again and Download PDF in the area; the bar keeps the file name and Download PDF with no icon; the focus does not move."
  empty:
    token: "empty/title-foreground, empty/description-foreground"
    changes_for_user: "nph-empty with the reason and no button; the bar shows only the file name."
  no-permission:
    token: "empty/title-foreground, empty/description-foreground"
    changes_for_user: "nph-empty with the reason and no button."
  box-to-sign:
    token: "color/primary-surface, color/primary-on-surface"
    changes_for_user: "A dashed 4-4 border and the word of the state."
  box-missing:
    token: "status/error, status/error-text"
    changes_for_user: "A dashed error border and the Required tag below, with its icon."
business_rules:
  - "The block brings no PDF engine: the product draws each page into the slot `page-N` and only the pages in view."
  - "The sheet and its boxes stay in the light scheme in both themes, because a PDF is white paper."
  - "Only a box that operates takes focus and click; signed and read-only boxes are read as text of the sheet."
  - "The block places and signs nothing: it reports what the person did with one event."
  - "Required is marked only on the missing box."
domain_errors:
  - "The document could not be opened: the error state, with Try again and Download PDF."
  - "No permission to see it: the no-permission state, with the reason and no button."
tokens:
  frame: "color/card, color/border-subtle, border/width, radius/surface"
  bar: "space/container-padding, space/inline, space/inline-tight, text/label-md, text/caption, color/card-foreground, control/height-compact"
  area: "color/muted, space/container-padding, space/stack"
  sheet: "color/card, color/border-subtle, radius/inset (light values in both themes)"
  box: "radius/control, border/width, space/control-padding, space/stack-tight, text/label-sm, text/caption, color/primary-surface, color/primary-on-surface, color/primary-border, color/primary-text, color/input, color/border, color/muted"
  missing_and_tag: "status/error, status/error-text, focus/halo-error, text/body-md"
  focus: "focus/border, focus/halo, focus/ring-width"
  drop_target: "color/primary-border, color/primary-surface"
ai_hints:
  - "Give the mode, the way to move, the file name, `total`, `current`, `zoom` and `fit`, the fields and the state; draw each page into the slot `page-N`."
  - "Listen to the events and keep the current page, the zoom and the boxes; write them back to the block."
  - "Pass the texts already localized, and make each box label start with its visible words."
  - "Do not add a PDF engine, a password field, a Go to page field or a color per person to the block."
accessibility:
  semantics: "The frame is a region named by the file. The bar is a toolbar named by aria-label, except in reading mode, where it has one button. Each sheet is a region named `Página N de Y`. A box that operates is a native button; signed and read-only boxes are plain text."
  accessible_name: "The frame, `Documento: Contrato.pdf`. The icon-only buttons, their `label`. A box, its label, which should start with the words it shows."
  keyboard:
    - "One Tab stop in the bar by a roving tabindex; Left and Right move between the buttons and wrap, mirrored in right-to-left writing; Home and End go to the ends."
    - "A button a limit disables is skipped; if it had the focus, the focus goes to its pair, else to the next active button, else to the previous one, never to the body."
    - "The next Tab stop is the sheet area (tabindex 0), where the arrows and Page Up and Page Down scroll natively; then the boxes that operate, top to bottom."
    - "The zoom menu follows nph-dropdown-menu: arrows, Enter, Esc."
  focus: "Border focus/border and halo focus/halo on a box; the missing box keeps the error border with focus/halo-error."
  contrast: "Box borders against the white paper: to sign 5.37:1, selected 5.37:1, placed 4.18:1, missing 6.88:1; text: to sign 4.78:1, selected 7.21:1, placed and signed 19.23:1, Required 6.88:1."
  color_alternative: "The state is in text and in the shape of the border: dashed waits for an action, solid does not."
  announcements: "A polite status region says the page counter once the page stops changing, and the zoom after minus and plus, with no focus move; the waiting text while loading."
invalid_combinations:
  - "A box in the dark scheme over the paper."
  - "A mark under every box, such as Required and Optional."
  - "Download with only an icon."
  - "Focus on a signed or read-only box."
  - "The bar at the bottom or floating."
relations:
  combines_with: [nph-button, nph-icon, nph-dropdown-menu, nph-skeleton, nph-spinner, nph-notification, nph-empty, nph-avatar]
  parents: ["the main area of a screen that shows a PDF"]
  children: [nph-button, nph-dropdown-menu, nph-icon, nph-skeleton, nph-spinner, nph-notification, nph-empty, nph-avatar]
  complements_block: []
  appears_in: []
  requires:
    - "nph-button, nph-icon and nph-dropdown-menu, and for the states nph-skeleton, nph-spinner, nph-notification and nph-empty. Without the frame, the bar and the sheet area, it is not this block."
  acceptable_variations:
    - "the three modes and the two ways to move"
    - "from one page with no field in reading mode to a long document at 400%"
    - "a long file name, which cuts with an ellipsis"
    - "with or without nph-avatar beside the box"
    - "the narrow bar with More"
  layout_context: >-
    The main area of a screen that shows a PDF, alone in reading mode, or with the page thumbnails and the field list or
    the Draggable item palette beside it in the signature flow.
  composition_goal: "Read a PDF inside the product, sign the fields of the person, or see where each field was placed, without leaving the screen."
anti_patterns:
  - "Making the block draw the PDF."
  - "Putting a field box in the dark scheme."
  - "Using a gesture-only way to change the page."
  - "Marking every box with Required or Optional."
sources:
  design_md: "design.md, color/card, color/muted, color/primary-*, status/error, focus/*, space/*, radius/*, text roles, data-nph-color-scheme and the A24 rule (no literal value)"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-04, task DSA-174; DP-DV1 to DP-DV12 follow their recommendation until the code owner decides; DP-DV13, DP-DV15 and DP-DV16 decided on 2026-12-07; DP-DV14 awaits the design owner"
  tests: "packages/web-components/src/blocs/nph-document-viewer/nph-document-viewer.test.ts"
  usage_evidence: "The approved mock is the drawing accepted on page 1504:94843 of the blocks file; the screens G7, E4a and M4 of the Signature prototype are a reference of function"
  storybook: "packages/web-components/src/blocs/nph-document-viewer/nph-document-viewer.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 1504:94843, documentation 2551:3468, annex 2551:3470, COMPONENT_SETs 1935:416, 1934:116 and 1936:785"
---
# document-viewer
The element is `nph-document-viewer`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other. The working name in
Figma is `Visualizador de documento`.
## Function
**The problem it solves:** a person reads a contract inside the product, signs the fields that are theirs, or checks where
each field of a document was placed. The block is the frame that shows the pages of a PDF with a bar at the top and, in
the signature flow, the field boxes over the page.
**When to use:**
- Reading a PDF without leaving the screen.
- Signing: the person sees their boxes over the page.
- Setting up: the sender sees where each field was placed and drops new ones from the palette.
**When NOT to use:**
- A PDF that is only downloaded, an image, a video or a spreadsheet.
- The list of pages: the Page thumbnails block. The draggable field types: the Draggable item palette block.
## Variants
**By appearance:** the mode (`mode`), `sign`, `setup` or `reading` (Figma `modo`), and the way to move (`navigation`),
`continuous` or `single` (Figma `navegação`). The Figma sets are `1935:416` (the viewer), `1934:116` (the box) and
`1936:785` (the states of the block).
**By size:** `not_applicable`; the block takes the space the screen gives it.
**By density:** `not_applicable`.
**Choose this variant when:** the person signs, `sign`; the sender sets fields up, `setup`; there is nothing to operate,
`reading`.
**Do not combine with:** a box that operates in reading mode.
## States
| State | Token | What changes for the person |
|---|---|---|
| Ready | `color/card`, `color/muted` | The bar and the sheets, with the boxes in sign and setup |
| Loading | `skeleton/background` | A block skeleton or a spinner with text; busy area; the bar shows the file name |
| Error | the notification tokens | The notification with Try again and Download PDF; the bar keeps Download PDF |
| Empty and no permission | `empty/*` | nph-empty with the reason and no button |
| Box to sign, missing | `color/primary-surface`, `status/error` | Dashed 4-4 border; the missing one carries Required |
| Box placed, selected, signed, read only | `color/input`, `color/primary-border`, `color/border` | Solid border and the word of the state |
**Feedback and focus:** the counter and the zoom are said in a polite status region; the focus never moves when a state
appears, and never falls to the body when a button at a limit is disabled.
**Business rule the piece carries:**
- The block brings no PDF engine and signs or places nothing; it reports one event per action of the person.
- The sheet and the boxes stay light in both themes.
**Domain error states:** the document that cannot be opened (error) and the one the person may not see (no permission).
**Provisional decisions:** DP-DV1 (the light scheme of the sheet, taken from the generated tokens), DP-DV2 (the 4-4 dash in
SVG, no token), DP-DV3 to DP-DV5 (dragging a placed box, a password and an untagged PDF belong to the product), DP-DV6 (the
drop in percent of the page), DP-DV7 (a box that operates is a button; its name should start with the words it shows,
WCAG 2.5.3, which reorders the example `Assinatura de Ellen, a assinar`), DP-DV8 (the zoom steps and the focus at a limit),
DP-DV9 (the sheet area is one Tab stop, with no name of its own), DP-DV10 (the zoom is announced), DP-DV11 (the states are
composed from the pieces, not from the Empty and loading states block) and DP-DV12 (the interface) follow their
recommendation until the code owner decides. DP-DV13, DP-DV15 and DP-DV16 were decided on 2026-12-07; DP-DV14, a Go to page
field, needs a new piece and waits for the design owner, so the counter is text only. A known limit: the `nph-avatar` beside
a box keeps the theme of the page, because only the semantic light values of the tokens reach the sheet.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | A region for the frame, a toolbar for the bar, a region per sheet, a native button per box that operates |
| Accessible name | The frame by the file; the icon-only buttons by `label`; a box by its label |
| Keyboard and focus | One Tab stop in the bar with the arrows; then the sheet area; then the boxes; a limit gives the focus to the pair |
| Contrast | Box borders 4.18:1 to 6.88:1 on the white paper; text 4.78:1 to 19.23:1 |
| Alternative to color | The state in text and the dashed or solid border |
| Touch target | A box under 24 px grows its click area outside the drawing |
| Announcement | A polite status region for the page counter and the zoom |
| Reduced motion | The block animates nothing; the scroll follows the preference of the system |
## Relations
**Combines with:** `nph-button`, `nph-icon`, `nph-dropdown-menu`, `nph-skeleton`, `nph-spinner`, `nph-notification`, `nph-empty`, `nph-avatar`.
**What is the parent:** the main area of a screen that shows a PDF.
**What is the child:** the same pieces, in the bar, the states and beside the box.
**Which block this piece complements:** none.
**Requires:** `nph-button`, `nph-icon` and `nph-dropdown-menu`, and for the states `nph-skeleton`, `nph-spinner`, `nph-notification` and `nph-empty`.
**Acceptable variations:** the three modes and the two ways to move; one page to a long document at 400%; a long file name; with or without the avatar; the narrow bar with More.
**Layout context:** the main area of a screen that shows a PDF, alone or with the page thumbnails and the field list or the palette beside it.
**Composition goal:** read a PDF inside the product, sign the fields of the person, or see where each field was placed.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Frame | `color/card`, `color/border-subtle`, `border/width`, `radius/surface` |
| Bar | `space/container-padding`, `space/inline`, `space/inline-tight`, `text/label-md`, `text/caption`, `control/height-compact` |
| Sheet area and sheet | `color/muted`, `color/card`, `radius/inset`, `space/stack` |
| Box | `radius/control`, `space/control-padding`, `color/primary-*`, `color/input`, `color/border`, `text/label-sm`, `text/caption` |
| Missing and tag | `status/error`, `status/error-text`, `focus/halo-error` |
| Focus | `focus/border`, `focus/halo`, `focus/ring-width` |
| Drop target | `color/primary-border`, `color/primary-surface` |
**Usage restrictions:** the block creates no token and writes no literal color, spacing, radius or motion. The values
with no token are the 4-4 dash (written in the SVG) and the `48rem` of the container query, each with its comment.
**AI hints:**
- Give the mode, the way to move, the file, the pages, the fields and the state; draw each page into `page-N`.
- Keep the current page, the zoom and the boxes in the product and write them back.
- Do not put a PDF engine, a password field or a color per person in the block.
## Examples
**Recommended case:** Ellen signs: the viewer in sign mode shows the box to sign, the signed one and the missing one with Required.
**Alternative case:** the sender sets up: the placed boxes and the selected one, and a field dropped from the palette lands at the pointer; and a narrow screen, where the counter leaves and Download PDF and the zoom go to More.
## Anti-patterns
- **Do not draw the PDF in the block** — the product's engine fills the sheet.
- **Do not put a box in the dark scheme** — the borders fall below 3:1.
- **Do not mark every box with Required or Optional** — only the missing one.
- **Do not leave Download with only an icon** — on touch the tooltip does not open.
- **Do not give focus to a signed or read-only box.**
## Sources and decisions
- **The repository `design.md`:** the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on 2026-12-04 (task DSA-174); DP-DV1 to DP-DV12 follow their recommendation; DP-DV13, DP-DV15 and DP-DV16 were decided on 2026-12-07.
- **Tests:** `packages/web-components/src/blocs/nph-document-viewer/nph-document-viewer.test.ts`.
- **Storybook:** `packages/web-components/src/blocs/nph-document-viewer/nph-document-viewer.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `1504:94843`, documentation `2551:3468`, annex `2551:3470`, COMPONENT_SETs `1935:416`, `1934:116` and `1936:785`.
