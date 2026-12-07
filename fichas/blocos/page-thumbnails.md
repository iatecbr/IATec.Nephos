---
piece: page-thumbnails
level: block
status: active
solves: >-
  Shows the person where they are in a document of several pages and takes them to another page: a strip with the
  thumbnail of each page, beside the document viewer (vertical) or below it (horizontal), with the current page marked.
use_when:
  - "A document has several pages and the person needs to see which one is in view and jump to another, such as the step where the person places the signature fields."
  - "A wide screen, beside the viewer: the vertical strip, a panel with the title."
  - "A narrow screen and the phone, below the viewer: the horizontal strip, a row with no title."
do_not_use_when:
  - "The viewer itself, the page counter, the go-to-page field or the button that shows and hides the strip: they belong to the Document viewer block."
  - "Selecting, reordering, deleting or editing pages: the strip is navigation only."
  - "A gallery of photos or products: use nph-image in a list or nph-carousel."
  - "The steps of a flow: use nph-stepper."
  - "Numbered page links of a table or list: use nph-pagination."
api:
  orientation:
    type: "'vertical' | 'horizontal'"
    required: false
    default: "vertical"
    reflects: true
    constraint: >-
      The Figma `orientação`. Vertical is a panel with the title beside the viewer; horizontal is a row with no title below
      it. An unknown value draws nothing and emits console.error in development, once while it lasts.
  total:
    type: "number"
    required: true
    default: "0"
    reflects: false
    constraint: >-
      The number of pages. A whole number from 1. With no page (0 or less) the block draws nothing and the page may leave
      it out; a value that is not a whole number draws nothing and emits console.error in development. Every thumbnail
      exists in the DOM (no virtualization, PT-PD3).
  current:
    type: "number"
    required: false
    default: "1"
    reflects: true
    constraint: >-
      The page in view, from 1. The page owns it: a value written from the viewer marks and scrolls to the thumbnail and
      fires no event (PT-PD7). A value outside 1 to total marks no thumbnail and emits console.warn in development.
  images:
    type: "(string | null | undefined)[]"
    required: false
    default: "[]"
    reflects: false
    constraint: >-
      A property, not an attribute. The address of the image of each page, the first for page 1. The block gives it to the
      nph-image of a thumbnail only when the thumbnail is near the list, with a margin of one length of the list on each
      side, so the browser loads only those images. A page with no address shows the empty nph-image. The page renders the
      image at 64 px wide times the density of the screen (PT-PD6). Rendering on demand is open (PT-PD7).
  disabled:
    type: "boolean"
    required: false
    default: "false"
    reflects: true
    constraint: >-
      The whole strip goes to state/disabled-opacity: every thumbnail is natively disabled (no focus, no click) and the
      current one keeps its mark. The item has no disabled state of its own (PT-PD4).
  heading:
    type: "string"
    required: false
    default: "by the language"
    reflects: false
    constraint: >-
      The title of the vertical strip, already localized. Without it the block writes `Páginas`, `Pages` or `Páginas` by the
      lang nearest to it. Plain text, not a heading element (PT-PD7).
  label:
    type: "string"
    required: false
    default: "by the language"
    reflects: false
    constraint: >-
      The accessible name of the group, already localized. Without it the block writes
      `Miniaturas das páginas`, `Page thumbnails` or `Miniaturas de las páginas`.
  item-label:
    type: "string"
    required: false
    default: "by the language"
    reflects: false
    constraint: >-
      The accessible name of each thumbnail, a template with {page} and {total}, already localized. Without it the block
      writes `Página 3 de 24`, `Page 3 of 24` or `Página 3 de 24`.
  nph-thumbnail-change:
    type: "CustomEvent<{ page: number }>"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fired once when the person chooses another page with Enter, Space or a click; bubbles and composed, not
      cancelable. Not fired when the person chooses the current page, when the page writes `current`, or when the
      arrows move the focus.
variants:
  orientation:
    axis: appearance
    choose_when: "vertical beside the viewer on a wide screen; horizontal below the viewer on a narrow screen and on the phone. The screen chooses; the side of the vertical strip (right or left of the viewer) is not a property."
    do_not_combine_with: ["a title in the horizontal strip", "both strips for the same viewer on the same screen"]
  item-state:
    axis: appearance
    choose_when: "rest, hover, focus, current or current with focus, by the pointer, the keyboard and the page in view."
    do_not_combine_with: ["hover on the item with focus or on the current item"]
states:
  rest:
    token: "color/card-foreground, text/caption"
    changes_for_user: "The photo and the page number below it, on the transparent background of the panel."
  hover:
    token: "color/accent, color/accent-foreground"
    changes_for_user: "The background and the number change; no growth, no shadow. The item with focus and the current item do not take it."
  focus:
    token: "focus/border, focus/halo, focus/ring-width"
    changes_for_user: "With the keyboard only: the border over the item and the halo outside it, above the neighbors."
  current:
    token: "color/primary-surface, color/primary-border, color/primary-text"
    changes_for_user: "Background, outline and number color; aria-current page. The mark is not the number weight."
  current-with-focus:
    token: "color/primary-*, focus/*"
    changes_for_user: "Both marks together."
  photo-loading:
    token: "image/*"
    changes_for_user: "The spinner of nph-image in the photo; the number stays in view."
  photo-error-or-empty:
    token: "image/*"
    changes_for_user: "The icon of nph-image; the item keeps its name and number and still goes to the page."
  disabled:
    token: "state/disabled-opacity"
    changes_for_user: "The whole strip dimmed; no thumbnail takes focus or click; the current one keeps its mark."
business_rules:
  - "The block is navigation only: it does not select, reorder, delete or edit pages."
  - "The page owns the total and the current page and shows the chosen page in the viewer; the block marks the choice at once and fires one event."
  - "A change of the current page that comes from the viewer is written on `current`, with no event, so the two never loop."
  - "The block draws no field marker over the thumbnail: the image of the page already carries the fields (PT-PD1)."
  - "With no pages the block draws nothing."
domain_errors:
  - "A photo that fails: the item keeps its name and number and still goes to the page. The block has no domain error of its own."
tokens:
  panel: "color/card, color/border-subtle, border/width, radius/surface, space/container-padding"
  item: "radius/control, space/inline, space/stack-tight, border/width"
  number_and_title: "text/caption, text/label-sm, color/card-foreground"
  hover: "color/accent, color/accent-foreground"
  current: "color/primary-surface, color/primary-border, color/primary-text"
  focus: "focus/border, focus/border-radius-control, focus/halo, focus/ring-width, focus/radius-control-with-border"
  disabled: "state/disabled-opacity"
  photo: "the tokens of nph-image, size lg"
ai_hints:
  - "Give the page the total, the current page and `images` (one address per page); listen to nph-thumbnail-change and show that page in the viewer."
  - "Write `current` when the viewer changes page; the strip marks and scrolls to it and fires no event."
  - "Use the vertical strip beside the viewer on a wide screen and the horizontal one below it on a narrow screen and on the phone."
  - "Do not draw a field marker, a counter or a selection in the strip."
  - "Give heading, label and item-label already localized when the product has its own wording."
accessibility:
  semantics: "A group (role group) named by label. Each thumbnail is a native button named `Página 3 de 24`; the current one carries aria-current page. The photo has no alt, so its host is aria-hidden."
  accessible_name: "The group, label. Each thumbnail, item-label with the page and the total."
  keyboard:
    - "One Tab stop. Tab enters on the current thumbnail; Shift+Tab leaves."
    - "Vertical: Up and Down move the focus. Horizontal: Left and Right, mirrored in right-to-left writing. The arrows wrap and never change the page."
    - "Home and End go to the first and the last thumbnail."
    - "Enter, Space or a click goes to the page."
    - "While the focus is inside, the Tab stop moves with the focus; when it leaves, it goes back to the current page."
  focus: "Border focus/border in border/width and the halo focus/halo outside the item, with the keyboard only (focus-visible); the item sits above its neighbors and the scroll keeps the room of the ring."
  contrast: "The border on the strip: 5.37:1 in light and 8.73:1 in dark, as recorded in the Figma documentation; the number and the title are text on color/card."
  color_alternative: "The current page carries aria-current and the background and outline, not only the number color."
  announcements: "None. The block has no live region; the viewer and the page announce the change of page."
invalid_combinations:
  - "A title in the horizontal strip."
  - "A disabled thumbnail on its own: only the whole strip is disabled."
  - "A field marker, a selection mark or a drag handle over the thumbnail."
  - "A thumbnail built with nph-card, nph-button or nph-togglebutton."
relations:
  combines_with: [nph-image, nph-icon, nph-spinner]
  parents: ["the screen of a document of several pages", "the document viewer"]
  children: [nph-image]
  complements_block: []
  appears_in: []
  requires:
    - "nph-image, size lg, for the photo of each page, and nph-icon, which reaches the block through nph-image in the empty and error photo. Without the image of each page, it is not this block."
  acceptable_variations:
    - "the orientation, vertical or horizontal"
    - "the side of the vertical strip, right or left of the viewer, chosen by the screen"
    - "the photo loaded, loading, in error or empty"
    - "from one page to many pages"
  layout_context: >-
    Beside the document viewer (vertical, on a wide screen; on the right in the signature screen) or below it
    (horizontal, on a narrow screen and on the phone), in the screen that shows a document of several pages, such as
    the step where the person places the signature fields.
  composition_goal: "Show where the person is in a document and take them to another page."
anti_patterns:
  - "Using the strip to select, reorder or edit pages."
  - "Drawing the thumbnail with nph-card or a button with text only."
  - "Loading every image at once."
  - "Cutting the number of a long document."
  - "Showing the current page only by the number color."
sources:
  design_md: "design.md, color/card, color/border-subtle, color/primary-*, color/accent, focus/*, space/*, radius/surface, radius/control and the A24 rule (no literal value)"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-04, task DSA-172; PT-PD1 to PT-PD9 follow their recommendation until the code owner decides"
  tests: "packages/web-components/src/blocs/nph-page-thumbnails/nph-page-thumbnails.test.ts"
  usage_evidence: "The approved mock is the drawing accepted on page 7:18 of the blocks file; the screen E4a (937:5216) of the Signature prototype is a reference of function"
  storybook: "packages/web-components/src/blocs/nph-page-thumbnails/nph-page-thumbnails.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 7:18, documentation 2503:880, annex 2503:882, COMPONENT_SETs 1910:88 and 1910:29"
---
# page-thumbnails
The element is `nph-page-thumbnails`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other. The working name in
Figma is `Miniaturas de páginas`.
## Function
**The problem it solves:** a person who reads or signs a document of several pages needs to see where they are and jump
to another page. The block is a strip with the thumbnail of each page, beside or below the document viewer, with the
current page marked.
**When to use:**
- A document of several pages, with a viewer: the vertical strip beside it on a wide screen.
- A narrow screen and the phone: the horizontal strip below the viewer.
**When NOT to use:**
- The viewer, the page counter, the go-to-page field and the button that shows or hides the strip: the Document viewer block.
- Selecting, reordering or editing pages: the strip is navigation only.
- A gallery: `nph-image` in a list, or `nph-carousel`.
- The steps of a flow: `nph-stepper`.
## Variants
**By appearance:** the orientation (`orientation`), `vertical` or `horizontal`; the state of the item, rest, hover, focus,
current or current with focus. The Figma properties are `orientação` (set `1910:88`) and `estado` (set `1910:29`), and
the text property `número`.
**By size:** `not_applicable`; the item is 80 px wide and the photo is `nph-image` size `lg` (64 px), 1:1.
**By density:** `not_applicable`.
**Choose this variant when:** the screen is wide and the viewer has room beside it, `vertical`; the screen is narrow or
a phone, `horizontal`.
**Do not combine with:** a title in the horizontal strip, hover on the item with focus or on the current one.
## States
| State | Token | What changes for the person |
|---|---|---|
| Rest | `color/card-foreground`, `text/caption` | The photo and the number below it |
| Hover | `color/accent`, `color/accent-foreground` | The background and the number; no growth and no shadow |
| Focus | `focus/border`, `focus/halo` | With the keyboard: the border and the halo, above the neighbors |
| Current | `color/primary-surface`, `color/primary-border`, `color/primary-text` | Background, outline and number color; `aria-current="page"` |
| Current with focus | both | The current mark and the focus together |
| Photo loading, error, empty | `image/*` | The spinner or the icon of `nph-image`; the number stays |
| Disabled (whole strip) | `state/disabled-opacity` | The strip dimmed; no focus and no click; the current mark stays |
**Feedback and focus:** a click gives the focus with no border, as `nph-tree`; the keyboard draws the border and the
halo. The block has no live region.
**Business rule the piece carries:**
- Navigation only: it never selects, reorders or edits pages.
- The page owns the current page; a change from the viewer fires no event.
- The block draws no field marker (PT-PD1).
**Domain error states:** none. A photo that fails keeps the item usable, with its name and number.
**Provisional decisions:** PT-PD1 (no field marker), PT-PD2 (the arrows by orientation), PT-PD3 (no virtualization),
PT-PD4 (no disabled item; the whole strip disabled), PT-PD5 (the library `nph-image`), PT-PD6 (the export size of the
page image), PT-PD7 (the interface: properties, event, texts), PT-PD8 (the Tab stop and the scroll) and PT-PD9 (only the
list scrolls, under the title) follow their recommended behavior until the code owner decides. The page that renders
images on demand has no event to ask for them yet: the block gives the address of `images` to the thumbnails near the
view, and the form of the request (an event or a function) stays open in PT-PD7.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | A `role="group"` named by `label`; each thumbnail a native `<button>`; the current one `aria-current="page"` |
| Accessible name | The group by `label`; each thumbnail by `item-label` (`Página 3 de 24`); the photo is `aria-hidden` |
| Keyboard and focus | One Tab stop on the current thumbnail; arrows by orientation with wrap; Home and End; Enter, Space or click chooses; the arrows never change the page |
| Contrast | The focus border 5.37:1 in light and 8.73:1 in dark; text on `color/card` |
| Alternative to color | `aria-current`, the background and the outline mark the current page |
| Touch target | The whole item, 80 px wide, is the button |
| Announcement | None; the viewer and the page announce the change of page |
| Reduced motion | The block animates nothing: hover changes the background, and the scroll to the current page is a plain jump to the nearest position |
## Relations
**Combines with:** `nph-image`, `nph-icon`, `nph-spinner`.
**What is the parent:** the screen of a document of several pages, beside or below the document viewer.
**What is the child:** `nph-image`, size `lg`, in each thumbnail; `nph-spinner` and `nph-icon` inside it.
**Which block this piece complements:** none.
**Requires:** `nph-image` size `lg` for the photo of each page, and `nph-icon`, which reaches the block through `nph-image`.
**Acceptable variations:** the orientation, the side of the vertical strip (chosen by the screen), the photo loaded,
loading, in error or empty, and from one page to many.
**Layout context:** beside the document viewer (vertical, on a wide screen) or below it (horizontal, on a narrow screen
and on the phone), in the screen that shows a document of several pages, such as the step where the person places the
signature fields.
**Composition goal:** show where the person is in a document and take them to another page.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Panel | `color/card`, `color/border-subtle`, `border/width`, `radius/surface`, `space/container-padding` |
| Item | `radius/control`, `space/inline`, `space/stack-tight`, `border/width` |
| Number and title | `text/caption`, `text/label-sm`, `color/card-foreground` |
| Hover | `color/accent`, `color/accent-foreground` |
| Current | `color/primary-surface`, `color/primary-border`, `color/primary-text` |
| Focus | `focus/border`, `focus/border-radius-control`, `focus/halo`, `focus/ring-width`, `focus/radius-control-with-border` |
| Disabled | `state/disabled-opacity` |
| Photo | the tokens of `nph-image` size `lg` (`image/size-lg`, `image/radius-md`) |
**Usage restrictions:** the block creates no token and no layer of its own, and writes no literal color, spacing,
radius or motion. The 80 px of the item and the 112 px of the vertical panel are derived from `image/size-lg`,
`space/inline` and `space/container-padding`.
**AI hints:**
- Give `total`, `current` and `images`; listen to `nph-thumbnail-change` and show the page in the viewer.
- Write `current` when the viewer changes page: the strip marks and scrolls to it and fires no event.
- Vertical beside the viewer on a wide screen; horizontal below it on a narrow screen and on the phone.
- Draw no field marker, counter or selection in the strip.
## Examples
**Recommended case:** the vertical strip with the title `Páginas`, 24 pages and page 3 current, beside the viewer.
**Alternative case:** the horizontal strip below the viewer on the phone, with 12 pages and page 4 current; and a long
document where the last thumbnail shows cut at the end of the strip.
## Anti-patterns
- **Do not select, reorder or edit pages** — the strip is navigation only.
- **Do not draw the thumbnail with `nph-card` or a text button** — it is a button with `nph-image` and the number.
- **Do not load every image at once** — the block gives the address only to the thumbnails near the view.
- **Do not cut the number** — a four-digit number fits in the frame.
- **Do not mark the current page only by the number color** — the background, the outline and `aria-current` mark it.
## Sources and decisions
- **The repository `design.md`:** the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on 2026-12-04 (task
  DSA-172); the pending decisions PT-PD1 to PT-PD9 follow their recommendation.
- **Tests:** `packages/web-components/src/blocs/nph-page-thumbnails/nph-page-thumbnails.test.ts`.
- **Storybook:** `packages/web-components/src/blocs/nph-page-thumbnails/nph-page-thumbnails.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:18`, documentation `2503:880`, annex `2503:882`,
  COMPONENT_SETs `1910:88` and `1910:29`.
