```json
{
  "task": "DSA-209",
  "gate": "decisions-answered",
  "date": "2026-12-28",
  "owner": "helielton",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": null
}
```
# DSA-209 — `decisions-answered`
## The answer
On 2026-12-28, in the working session, after the merge of PR #352, Helielton answered DP-T1 (the reconnection rule):

> `siga na recomendação para finalizar a outra parte`

In English: follow the recommendation to finish the other part.

## What was decided
The recommendation of DP-T1, as written in the task: a transport never reconnects or replays on its own once a message was delivered; a dropped connection ends its stream with the reason, the host shows the stale state (DSA-207, DP-D7) and keeps the surfaces, and the application reconnects explicitly. Only the first connection retries, with exponential backoff (1, 2, 4, 8 s, four tries). It is recorded in P157, item 6.

## How it was applied
- The first connection is tried again after a network failure or a timeout, and not after a refusal (an HTTP error status), which another try would not change.
- "The native reconnection of `EventSource` is turned off": the SSE transport reads the stream with `fetch` instead of `EventSource`, so there is no native reconnection at all, and the transport can send the `Authorization` header and post the capabilities, which `EventSource` cannot. The `retry` and `id` fields of an event are ignored.
- A WebSocket closed with the code 1000 ends the session; any other close after it opened is a drop and is not reconnected.
