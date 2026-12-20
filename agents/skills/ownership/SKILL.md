---
name: ownership
description: Trigger this if the user says “own it”, “have ownership” or “take ownership”, with “full” to also merge.
---

Use `orchestrate` with an Opus orchestrator.

It writes no code, fixes included. Unless `swarm` is used, the writers are GPT Astra for UI and frontend, Gemini Neon via Antigravity for the rest, and Opus only when Neon is out of quota. Ask if a writer is unavailable for another reason. Claude runs on Datapizza's `claude-a`, and on `claude-b` only when it hits its limit.

1. Finish and push the change.
2. If relevant, run `code-review` once, then fix and push what it proves.
3. Run `verify` on the head with those fixes.
4. Open the PR ready for review with `pr`.
5. Run `babysit` until it is ready to merge.
6. Merge only under **full**. Otherwise never merge: hand the ready PR to the user.
