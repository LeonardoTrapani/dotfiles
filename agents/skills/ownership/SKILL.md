---
name: ownership
description: Trigger this if the user says “own it”, “have ownership” or “take ownership”, with “full” to also merge.
---

Use `orchestrate`. The orchestrator writes no code. It delegates UI and frontend code to the UI writer model and all other code to the writer model, fixes included, unless `swarm` is used. Ask if a writer model is unavailable.

1. Finish and push the change.
2. If relevant, run `code-review` once, then fix and push what it proves.
3. Run `verify` on the head with those fixes.
4. Open the PR ready for review with `pr`.
5. Run `babysit` until it is ready to merge.
6. Merge only under **full**. Otherwise never merge: hand the ready PR to the user.
