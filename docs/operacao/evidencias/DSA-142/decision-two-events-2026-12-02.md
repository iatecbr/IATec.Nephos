# DSA-142 — decision of PD1 and PD2: two events, with the names of Ionic, and their detail, 2026-12-02

Recorded by Kiro, the agent Helielton operates, from the answers of Helielton in the session of 2026-12-02 (PD1, then PD2 with "sim" to the proposal). Helielton is a code owner next to Elvys (P144, "Code owners"):
either of them decides the shape of an event of a component.

## What was decided
`nph-dialog` gets **two events**, with the names of the modal controller of Ionic, and not one `nph-open-change`:

| Event | Fires | Replaces |
|---|---|---|
| `nph-did-present` | after the entry has finished (`motion/enter-duration`, or `motion/reduced-duration` with reduced motion) | the guess of the enter duration |
| `nph-did-dismiss` | after the exit has finished (`motion/exit-duration`, or `motion/reduced-duration`) | the guess of the exit duration that `NphDialogController` makes today |

Each fires once per change of `open`, also when `open` changes from code, and never twice for the same change. Both bubble, cross the shadow root and are not
cancelable: the cancelable moment stays `nph-close`.

## What the recommendation said against it, kept for the record
The recommended option, `nph-open-change` with `detail { open, source }`, had one event and followed the pattern `nph-<noun>` of `nph-change` and `nph-close`. The
two events of Ionic double the surface and break that pattern. The choice was made knowing it; the gain is that the name says the moment, as in the controller of
Ionic that `NphDialogController` follows, and the Angular package needs no `if (open)` on a single event.

## The detail (PD2), confirmed
| Event | `detail` |
|---|---|
| `nph-did-present` | none |
| `nph-did-dismiss` | `{ source }`: `escape`, `close-button` or `backdrop` when the person asked (the origin of `nph-close`), `none` when the code changed `open` |

## What stays open
- **The documentation gate.** B1 stands: the acceptance of Indiane that the documentation of `nph-dialog` (DSA-44) covers the events, or of the documentation of
  the events, is not recorded. The code of the component does not start before it (`AGENTS.md`, "The order of a component"). No pending decision is left on the task.
- The decision record of the next free P number is written by the pull request that implements the events, as the task says.
