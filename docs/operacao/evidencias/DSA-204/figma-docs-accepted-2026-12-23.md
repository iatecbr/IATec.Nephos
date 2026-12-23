```json
{
  "task": "DSA-204",
  "gate": "figma-docs-accepted",
  "date": "2026-12-23",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/UuhW1qPkdkdQ6IAjOsxOua/DS-IA-NEPHOS-5.0?node-id=9035-26",
    "date": "2026-12-23",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The nph-grid and nph-grid-item documentation frame (9035:26), on the page `NPH — Grid`, was accepted as the API and behavior specification of the nph-grid and the nph-grid-item. COMPONENT_SET: nph-grid (9033:387), variant `espaço` (default, panel); companion component nph-grid-item (9033:35). Root frame 9033:388."
  }
}
```

# DSA-204 — `figma-docs-accepted`

Indiane accepted the documentation of the `nph-grid` and `nph-grid-item` board
(`9035:26`) on 23-12-2026, in the file `DS-IA-NEPHOS 5.0`, page `NPH — Grid`,
through the acceptance section `9037:869` (page `NPH — Stack`). On the same day
she closed DP-GR8 (the token of the panel gap), and the board was updated with
her answer. The Figma UX QA and the textual audit were approved on 23-12-2026, in
round 5, by two independent reviewers. After the update for DP-ST8 and DP-GR8, a focused review of the changed nodes and of the token bindings ran in two rounds on 23-12-2026; the final round was approved by two independent reviewers.

The semantic token `layout/gutter-compact` and the component tokens
`grid/gap-default` and `grid/gap-panel` went to `v/5.0.0` in the same push as
this evidence. `layout/gutter-compact` is a new semantic token on an existing
primitive (`core/space/400`): no new value.

There is no command output. The acceptance is a human observation, recorded with
the date, the authorship, the board URL and the set.

The rest of this file is the Figma documentation converted to text, so that
whoever codes does not need to open Figma. Figma property names stay as they are
in Figma (Portuguese); the code API is in English (P64).

## Purpose
Splits the width of a screen or of a block into the 12 Nephos columns, to build
forms in columns, rows of cards and dashboards without the consumer writing CSS.
It is the `Grid` of the A2UI catalog, the format in which an agent builds screens
with Nephos pieces.

Selection: on the `nph-grid`, gap and align; on the `nph-grid-item`, `span`,
`span-md`, `span-lg`, `span-xl` and `span-xxl`. Items go in the default slot of
the `nph-grid`; the content of each item, in the default slot of the
`nph-grid-item`.

## Description
A layout piece with no visual of its own. Each child is an `nph-grid-item`, which
takes a number of columns that changes with the window width. The grid varies by
gap and alignment; the item, by the span in each band.

Use it when the columns must change with the window width: a form in one column
on the phone and in two on the desktop, a list of cards that goes from one to
four per row, a dashboard with a main area and a side area.

It does not draw a surface and does not set the page margin nor the maximum
width: that belongs to the Shell block. It does not replace the `nph-stack`,
which only stacks in one direction, nor the `nph-table`, which shows data in rows
and columns.

## Anatomy

| Part | Rule |
|---|---|
| 1. Container (`nph-grid`) | No background, no border, no padding; takes the width of the parent. |
| 2. Columns | 12 of equal width (`layout/columns`), in every band of the window. |
| 3. Gap | The same between columns and between rows, `default` or `panel`. Never before the first column nor after the last. |
| 4. Item (`nph-grid-item`) | The child of the grid; takes 1 to 12 columns. Items fill the row from start to end; vertically they follow the `align` of the `nph-grid` (default `stretch`). |
| 5. Item content | Any Nephos piece, including an `nph-stack` or an `nph-card`. |

## Properties, variants and states

| Figma property | Code | Rule |
|---|---|---|
| `espaço` (`nph-grid`) | `gap` | `default` 24 (default, `layout/gutter`) \| `panel` 16 (`layout/gutter-compact`), the same for columns and rows (GR5). Use `panel` only in a dense panel. Variant of the set. |
| alignment (`nph-grid`) | `align` | `start`, `center`, `end`, `stretch` (default): the height of the items of the same row. In Figma it is the alignment of the items in the instance grid. |
| span (`nph-grid-item`) | `span` | 1 to 12, default 12. Applies in the base band, below 768. In Figma it is the number of columns the instance takes in the grid. |
| — | `span-md` | 1 to 12, from 768. If absent, inherits `span`. |
| — | `span-lg` | 1 to 12, from 1024. If absent, inherits `span-md`. |
| — | `span-xl` | 1 to 12, from 1280. If absent, inherits `span-lg`. |
| — | `span-xxl` | 1 to 12, from 1600. If absent, inherits `span-xl`. |
| band | — | Follows the window width, not the width of the place where the grid sits (GR4). A grid in a narrow panel uses the band of the window. |
| item that does not fit | — | An item with more columns than the free ones in the row goes down to the next row. |
| value outside a list | — | Falls back to the default of that property and warns in development. The screen never disappears because of an invalid value (as ST7). |
| child that is not an `nph-grid-item` | — | Outside the contract: the grid does not place it and warns in development. |
| what is not a property | — | No state, no event, no part styled from outside (`::part`). An empty grid takes no space. The position of an item is not a property: content order rules. |

### Limits (from the matrix)
- Minimum: `span` 1, one column. Maximum: `span` 12, the whole width.
- Long text: the content wraps inside the item; the item never passes the columns it takes.
- Empty: a grid with no items takes no space.
- Many items: what does not fit in the row goes down to the next one (span 8 + span 6: the second goes down).
- Short window: in the base band, below 768, with the default span (12), each item takes the whole width.
- Bands, as drawn: the same content with `span` 12, `span-md` 6, `span-lg` 4 and `span-xl` 3; `xxl` (from 1600) inherits `xl`.

## Tokens

| What | Token | Aliases |
|---|---|---|
| number of columns | `layout/columns` | 12, every band |
| gap `default`, columns and rows | `grid/gap-default` | `layout/gutter` (24) |
| gap `panel`, columns and rows | `grid/gap-panel` | `layout/gutter-compact` (16) |
| window bands | — | md 768, lg 1024, xl 1280, xxl 1600, the values of `tokens_breakpoint`. In code they are media queries in rem, not tokens (P66 item 8). |

In CSS: `--nph-grid-gap-default`, `--nph-grid-gap-panel`. The piece draws no color.

> Note outside the board: `layout/gutter-compact` is the new semantic token of
> DP-GR8, on `core/space/400`, pair of `layout/gutter` (Figma variable
> `VariableID:9056:2029`).

## Accessibility

| Criterion | Rule |
|---|---|
| contrast | The piece has no color nor text of its own. Contrast is that of each piece inside the items. |
| visible focus | The piece does not take focus. Items are read in content order, which is the order in which they appear. No property changes the position of an item. |
| color is not the only signal | The piece uses no color. Columns are given by the gap between items. |
| touch target | The piece changes no target size. In the base band, with the default span (12), items are full width, one below the other, and keep the target of their spec. |
| accessible name | No role and no ARIA attribute of its own; the screen reader reads the items in content order. The grid is not a data table: data in rows and columns goes in the `nph-table`. |

Demo in the board: from md, two fields side by side and one full width; focus
order is left, right, below.

## Relations and context
Inside an `nph-grid-item` goes any Nephos piece, including an `nph-stack` and an
`nph-card`. The `nph-grid` sits inside the content area of the Shell block, which
gives the page margin and the maximum width. Color, state and focus always belong
to each piece inside the items.

Demo: two `nph-card` side by side: the grid gives the columns, the card gives the
surface.

## When to use

| Situation | Choice |
|---|---|
| form in columns | `span` 12 and `span-md` 6: one column on the phone, two from md |
| row of cards | `span` 12, `span-md` 6, `span-lg` 4 and `span-xl` 3: one to four per row |
| main area and side area | `span` 12 and `span-lg` 8 on the main; `span` 12 and `span-lg` 4 on the side |
| dense panel, many blocks | gap `panel` |
| pieces in one direction only | not the `nph-grid`: use the `nph-stack` |

## Required examples
1. Form in two columns, from md.
2. Row of cards: two per row from md.
3. Dense panel with gap `panel`: three indicators per row from lg.

Each one in light and dark mode in the board.

## Do

| Do | Why |
|---|---|
| Start from the base band with `span` 12 and open columns in the larger bands. | On the phone, each item is full width and readable. |
| Close each row in 12 columns, when possible. | The row ends with no leftover, aligned with the other rows of the screen. |
| Use gap `default` on screens and `panel` only in a dense panel. | The rhythm of the screen matches the other screens of the product. |
| Keep content order equal to reading order. | Keyboard and screen reader users follow the same order as those who see. |

## Don't
- Do not use the `nph-grid` to give the page a margin or to limit its width: use the Shell block, which already has the margin and the maximum width.
- Do not use the `nph-grid` to stack in one direction, with every item at `span` 12 in every band: use the `nph-stack`.
- Do not put a piece directly in the `nph-grid`: wrap each one in an `nph-grid-item`, which says how many columns it takes.

The right way, in the board: each field in an `nph-grid-item` with a span, and
the page margin comes from the Shell.
