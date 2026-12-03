```json
{
  "task": "DSA-142",
  "gate": "figma-docs-accepted",
  "date": "2026-12-03",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/UuhW1qPkdkdQ6IAjOsxOua/DS-IA-NEPHOS-5.0?node-id=1368-27",
    "date": "2026-12-03",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "Indiane accepts the documentation of the event that says the entry and the exit of nph-dialog have finished, as an addition to the documentation accepted in DSA-44 (board 1368:27, frame 2277:2, COMPONENT_SET 2268:52262). The event only adds API and changes no look, token, variant or state. Its name and detail are the decision of the code owners, recorded in decision-two-events-2026-12-02.md."
  }
}
```

# DSA-142 — `figma-docs-accepted`

Indiane answered blocker B1 on 2026-12-03, in her chat with her agent, which records it here.

**Answer.** The documentation accepted in DSA-44 did not describe this event, so she accepts the documentation of the event. The code may start.

**What it covers.** One event after the entry and after the exit of `nph-dialog`, also when `open` changes from code, as the task describes. The name and the
detail stay with the code owners (`nph-open-change`, `detail { open, source }`, in `decision-two-events-2026-12-02.md`). No look, token, variant or state changes.

**Market reading behind the answer.** Web Awesome, Material Web, Spectrum
and Ionic all fire an event once the transition has finished, next to a cancelable one before it.

There is no command output. The acceptance is a human decision, recorded with the date, the authorship, the frame and the set.
