# DSA-142 — decision of the shape of the event of nph-dialog, 2026-12-02

Recorded by Kiro, the agent Helielton operates, from the answers of Helielton in the session of 2026-12-02. Helielton is a code owner next to Elvys (P144, "Code owners"):
either of them decides the shape of an event of a component. The file keeps its first name, `decision-two-events`, because the task file points to it.

## What was decided
**One event, `nph-open-change`**, with `detail { open: boolean, source }`. It fires once per change of `open`, after the entry has finished
(`motion/enter-duration`, or `motion/reduced-duration` with reduced motion) with `open: true`, and after the exit has finished (`motion/exit-duration`, or
`motion/reduced-duration`) with `open: false`, also when `open` changes from code. It bubbles, crosses the shadow root and is not cancelable: the
cancelable moment stays `nph-close`.

`source` is `escape`, `close-button` or `backdrop` when the person asked (the origin of `nph-close`), and `none` when the code changed `open`.

## How the decision moved
1. First answer: two events with the names of Ionic, `nph-did-present` and `nph-did-dismiss`, which doubles the surface and breaks the `nph-<noun>` pattern.
2. The detail of those two was then confirmed (none, and `{ source }`).
3. After the comparison of the two models, Helielton chose the one event, the recommendation of the task. This record replaces the first two steps: the two
   Ionic events are not built.

The reasons, as given in the session: the event follows `nph-change` and `nph-close`, it is one surface in the sheet and in the manifest, and the platform does the same
(the `toggle` event of the native dialog and popover carries the new state). The Angular controller (DSA-153) keeps its Ionic-style `onDidPresent` and
`onDidDismiss`, which it can build on this one event with a check of `open`.

## What stays open
- **The documentation gate.** B1 stands: the acceptance of Indiane that the documentation of `nph-dialog` (DSA-44) covers an event that only adds API, or of the
  documentation of the event, is not recorded. The code of the component does not start before it (`AGENTS.md`, "The order of a component"), whatever the
  shape of the event. No pending decision is left on the task.
- The decision record of the next free P number is written by the pull request that implements the event, as the task says.
