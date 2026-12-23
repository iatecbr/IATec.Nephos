```json
{
  "task": "DSA-203",
  "gate": "figma-docs-accepted",
  "date": "2026-12-23",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/UuhW1qPkdkdQ6IAjOsxOua/DS-IA-NEPHOS-5.0?node-id=9030-95",
    "date": "2026-12-23",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The nph-stack documentation frame (9030:95), on the page `NPH — Stack`, was accepted as the API and behavior specification of the nph-stack. COMPONENT_SET: nph-stack (9029:132), variants `direção` (vertical, horizontal) × `espaço` (none, tight, snug, default, section); companion component nph-stack-item (9029:133). Root frame 9029:138."
  }
}
```

# DSA-203 — `figma-docs-accepted`

Indiane accepted the documentation of the `nph-stack` board (`9030:95`) on
23-12-2026, in the file `DS-IA-NEPHOS 5.0`, page `NPH — Stack`, through the
acceptance section `9037:869`. On the same day she closed DP-ST8 (the weight),
and the board was updated with her answer. The Figma UX QA and the textual audit
were approved on 23-12-2026, in round 5, by two independent reviewers. After the update for DP-ST8 and DP-GR8, a focused review of the changed nodes and of the token bindings ran in two rounds on 23-12-2026; the final round was approved by two independent reviewers.

The component tokens `stack/gap-tight`, `stack/gap-snug`, `stack/gap-default` and
`stack/gap-section` went to `v/5.0.0` in the same push as this evidence. They
alias existing semantic tokens: no new value.

There is no command output. The acceptance is a human observation, recorded with
the date, the authorship, the board URL and the set.

The rest of this file is the Figma documentation converted to text, so that
whoever codes does not need to open Figma. Figma property names stay as they are
in Figma (Portuguese); the code API is in English (P64).

## Purpose
Places Nephos pieces one below the other or side by side, with the gap of the
scale, without the consumer writing CSS. It is the `Column` and the `Row` of the
A2UI catalog, the format in which an agent builds screens with Nephos pieces.

Selection: direction, gap, align, justify and wrap. The content goes in the
default slot. The weight of a child comes from the `nph-stack-item`.

## Description
A layout piece with no visual of its own: it lays its children out in one column
or one row, with a gap from a closed scale.

Use it to give order to a screen or a block: the fields of a form, a group of
buttons, the title and the text of a section. An `nph-stack` may sit inside
another, to build a row inside a column.

It does not draw a surface: padding, background, border and shadow belong to the
`nph-card`. It does not replace the `nph-grid`, which splits the width into
columns that change with the screen size, nor the `nph-separator`, which is the
line between blocks.

## Anatomy

| Part | Rule |
|---|---|
| 1. Container | No background, no border, no padding. Takes the width of the parent in both directions. |
| 2. Children | Any Nephos piece, in content order. On the cross axis they follow `align` (default `stretch`); on the main axis they follow `justify` (default `start`). A child that shrinks may become narrower than its content, and long text wraps instead of overflowing (`min-width: 0`). |
| 3. Gap | Only between children, never before the first nor after the last. From the closed scale: `none`, `tight`, `snug`, `default` or `section`. |
| 4. `nph-stack-item` (optional) | Wraps a child only when it needs a weight to grow. No visual; it does not change the order. |

## Properties, variants and states

| Figma property | Code | Rule |
|---|---|---|
| `direção` | `direction` | `vertical` (default) \| `horizontal`. In A2UI, `Column` is `vertical` and `Row` is `horizontal`. Variant of the set. Reflects. |
| `espaço` | `gap` | `none` 0, `tight` 4, `snug` 8, `default` 16 (default), `section` 32. Same scale on both axes. Variant of the set. Tokens below. |
| alignment | `align` | `start`, `center`, `end`, `stretch` (default), `baseline`, on the cross axis. In Figma it is the auto layout alignment of the instance. |
| distribution | `justify` | `start` (default), `center`, `end`, `between`, `around`, `evenly`, on the main axis. A2UI sends `spaceBetween`, `spaceAround` and `spaceEvenly`, which map to `between`, `around` and `evenly` (ST4). |
| line wrap | `wrap` | boolean, default `false`. Only on `horizontal`: children that do not fit go down to the next line. |
| value outside a list | — | Falls back to the default of that property and warns in development. The screen never disappears because of an invalid value (ST7). |
| weight (`nph-stack-item`) | `weight` on `nph-stack-item` | A number from 0, decimals allowed, no ceiling, default 0 (DP-ST8). A child with weight grows to take the leftover space, in proportion to its weight. It is the `weight` that A2UI sends on the children of `Row` and `Column`: the renderer wraps a child in an `nph-stack-item` only when the weight comes. In Figma, the `nph-stack-item` has no property: the weight shows as the instance width, computed from the leftover. |
| what is not a property | — | No state, no event, no part styled from outside (`::part`). Content goes in the default slot. An empty `nph-stack` takes no space. |

Weight, as drawn in the board: weight 0 on every child keeps each one at its
natural size; weights 0 and 1 make the child with weight take the leftover;
weights 1 and 2 start from the natural size and split the leftover in one third
and two thirds (flex-grow semantics).

> Note outside the board, from the 2026-12-23 research: the official A2UI Lit
> renderer uses `flex: N`, which splits the whole space, not the leftover. The
> accepted board describes flex-grow. See "Left for the code owner" in DSA-203.

### Limits (from the matrix)
- Minimum: one child. The gap does not appear, because it only sits between children.
- Maximum: no maximum number of children. On `horizontal`, what passes the width goes down with `wrap`.
- Long text: the child that shrinks may be narrower than its content; the text wraps instead of overflowing.
- Empty: an `nph-stack` with no children takes no space.
- Many items: on `vertical`, the column grows downward; on `horizontal`, use `wrap`.
- Short window: does not apply. The `nph-stack` does not change with the window; the `nph-grid` does.
- Figma limits: `around` and `evenly` do not exist in Figma auto layout, and the weight width is fixed in Figma; the matrix computes both by hand. In code the piece resolves them. In the matrix the horizontal variant hugs its content; in code the piece takes the parent width in both directions.

## Tokens

| Gap value | Component token | Aliases |
|---|---|---|
| `none` | — | 0, no token |
| `tight` | `stack/gap-tight` | `space/stack-tight` (4) |
| `snug` | `stack/gap-snug` | `space/stack-snug` (8) |
| `default` | `stack/gap-default` | `space/stack` (16) |
| `section` | `stack/gap-section` | `space/section` (32) |

The same token serves both axes (DP-ST3, option A). In CSS:
`--nph-stack-gap-tight`, `--nph-stack-gap-snug`, `--nph-stack-gap-default`,
`--nph-stack-gap-section`. The piece draws no color.

## Accessibility

| Criterion | Rule |
|---|---|
| contrast | The piece has no color nor text of its own. Contrast is that of each child, following its own spec. |
| visible focus | The piece does not take focus. Focus order is content order, which is the order seen: the piece never reorders children by style. |
| color is not the only signal | The piece uses no color. Grouping comes from the gap; when a group needs a name, the title sits inside it, as a child. |
| touch target | The piece does not change the target size of its children. |
| accessible name | No role and no ARIA attribute of its own; the screen reader reads only the children, in order. |

Demo in the board: two fields and the actions Cancel and Save; focus order is
field, field, Cancel, Save — the same order one reads.

## Relations and context
Combines with any Nephos piece as a child, including another `nph-stack` and the
`nph-grid`. Inside an `nph-card`, the card gives the padding and the surface; the
`nph-stack` gives the order and the gap between children. Color, state and focus
always belong to each child.

| Relation | Gap |
|---|---|
| between very close parts (label and what it describes, title and subtitle) | `tight`, `space/stack-tight` (4) |
| between title and text, buttons of a group | `snug`, `space/stack-snug` (8) |
| between fields and blocks (form fields, cards of a list) | `default`, `space/stack` (16) |
| between sections of the same screen | `section`, `space/section` (32) |

Demo: an `nph-stack` with gap `section` separates two groups; inside each group,
another `nph-stack` uses `default`.

## When to use

| Situation | Choice |
|---|---|
| pieces one below the other | `direction="vertical"`, the default |
| actions or badges side by side | `horizontal`, gap `snug` or `tight` |
| a row that may pass the width | `horizontal` with `wrap`: filters, badges, chips |
| one child must take the leftover | wrap only that child in `nph-stack-item`, with `weight` |
| columns that change with the screen size | not the `nph-stack`: use the `nph-grid` |

## Required examples
1. Short form: `vertical`, `default`; the actions in a `horizontal`, `snug` `nph-stack` at the end.
2. Block header: `horizontal`, `justify="between"`, `align="center"` (a label and a "See all" button).
3. Filters: `horizontal`, `tight`, with `wrap` (six badges).

Each one in light and dark mode in the board.

## Do

| Do | Why |
|---|---|
| Pick the gap from the piece's scale. | The rhythm is the same on every screen and changes together when the token changes. |
| Nest one `nph-stack` in another to get a row inside a column. | Each level has one axis, and the structure is easy to read and to generate. |
| Keep content order equal to reading order. | Keyboard and screen reader users follow the same order as those who see. |
| Use the `nph-stack-item` only on the child that must grow. | The other children keep their natural size. |

## Don't
- Do not use the `nph-stack` to give a block background, border or padding: use the `nph-card`, which draws the surface.
- Do not use a gap outside the scale, such as 12 or 20. Use `none`, `tight`, `snug`, `default` or `section`.
- Do not split the width into columns with a horizontal `nph-stack`: use the `nph-grid`, which changes the columns with the screen size.

The right way, in the board: the gap comes from the scale (`default`, 16) and the
surface, when there is one, belongs to an `nph-card`.
