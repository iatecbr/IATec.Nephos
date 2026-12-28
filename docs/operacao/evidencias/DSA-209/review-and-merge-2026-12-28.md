```json
{
  "task": "DSA-209",
  "gate": "review-and-merge",
  "date": "2026-12-28",
  "owner": "helielton",
  "command": "npx vitest run --project behaviors packages/web-components/src/a2ui",
  "exit_code": 0,
  "sha": null,
  "external_origin": null
}
```
# DSA-209 — `review-and-merge`

The transports of A2UI are in `packages/web-components/src/a2ui/transports/`, in two pull requests: #352 (the contract, memory, mock, JSONL over fetch; merged on 2026-12-28 at `15b8e79`) and the second one (SSE, WebSocket and the reconnection rule of DP-T1). Each is an entry of the package: `@iatec/nephos/a2ui/transports/memory`, `mock`, `fetch-jsonl`, `sse` and `websocket`. The `sha` is filled in when the second pull request is merged.

## What the gate asks, and its test

The tests are in `transports.test.ts`, 77 of them (108 with the core), run 10 times in a row with no failure.

| The gate asks | Test |
|---|---|
| The same contract against each transport | `the contract of a transport: %s`, run against memory, JSONL over fetch, server-sent events and WebSocket (11 cases each) |
| Ordered delivery | delivers the messages in the order the agent produced them |
| Framing | frames one message per frame, even when the chunks of a stream cut the frames anywhere; reports a frame that is not JSON; the event-stream and JSONL decoders |
| A truncated message does not corrupt a surface | reports the frame a dropped connection cut, and then the failure; a transport and the core › keeps the surfaces whole when a frame arrives cut or a message arrives out of order |
| An out-of-order message does not corrupt a surface | the same test of the core: an update to a surface not yet created is an error and changes nothing |
| Metadata and the return channel | sends the messages of the renderer with their metadata, in order |
| Cancellation | ends the iteration on close; when the signal is aborted; when the renderer stops reading; close stops the tries of a first connection |
| Timeout | JSONL over fetch › fails the session with timeout; WebSocket › fails with timeout when the socket does not open in time |
| The reconnection rule (P157, item 6) | the reconnection rule (DP-T1): the default waits; a first connection that fails is tried again; gives up after the last try and does not try again a refusal; a connection that drops after a message was delivered is not opened again; the WebSocket case |
| The credentials never reach the core | keeps its credentials (each transport); JSONL over fetch and server-sent events send them in the headers of every request |
| The mock with recorded scenarios | the mock transport (4 cases) |

## Found on the way

- A WebSocket that did not open in time was reported as `dropped`: the timer closed the socket before rejecting, and the close listener rejected first. The timer now rejects first; the test that found it stays.
