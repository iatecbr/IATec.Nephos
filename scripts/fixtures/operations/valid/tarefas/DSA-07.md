```json
{
  "id": "DSA-07",
  "goal": "Prove that a task owned by helielton is valid.",
  "phase": "F0",
  "approved_order": 120,
  "owner": "helielton",
  "state": "ready",
  "piece": null,
  "dependencies": [],
  "gates": [
    {
      "id": "review-and-merge",
      "description": "The work is merged into the integration branch.",
      "command": null,
      "evidence": null,
      "result": "pending",
      "verified_at": null,
      "verified_by": null
    }
  ],
  "blockers": [],
  "pending_decisions": [],
  "evidence": [],
  "decision_refs": [],
  "external_origin": null,
  "git_review": {
    "branch": null,
    "commit": null,
    "pr": null
  },
  "context": null,
  "updated_at": "2026-11-30"
}
```

# DSA-07 — a task owned by helielton

## Goal
Prove that `helielton` is an accepted owner.

## How it is proved
`node scripts/verificar-operacao.mjs --exemplos` validates this tree with no error.

## What this task does not do
It delivers nothing: it is a fixture of the owner list, not a real task.

## Sources
- `docs/operacao/README.md`
