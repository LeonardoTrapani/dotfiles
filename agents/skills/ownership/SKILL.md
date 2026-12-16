---
name: ownership
description: Use for an approved change, /ownership, “ownership swarm [N]”, “own it”, “have ownership”, “take ownership”, “parti”, “vai” or “fallo”.
---

- In T3 the main thread hands each approved ticket to a high-effort orchestrator, in its own worktree for parallel tickets.
- It passes swarm and N only if given, and resumes the orchestrator with `t3_thread_send` on results or events.
- The orchestrator sends user decisions, captures, walks, `council` and PR watching to the main thread.
- Swarm, chosen at the start question or requested directly, uses exactly N writers if given. Without N the orchestrator picks the count and groups tasks.
- If N is not a positive integer or is unworkable, or quota or the provider blocks, ask before changing model or count.

## Steps

1. **Draft.** Before edits, return this branch’s open, ready PR or MR to draft. Only the user marks it ready.
2. **Before.** Capture the target branch before visible changes, per `pr`.
3. **Implement** self-contained parts in dependency order, one worktree per parallel writer. Ask each writer for the tests and checks it ran, with output. Integrate and pass relevant tests and checks.
4. **Verify.**
   - Walk browser, device or Mac flows per [references/walk.md](references/walk.md), with the checkout path, head SHA and what to exercise.
   - Before and after review, route findings to the responsible writer, rerun checks and re-walk.
   - Send the evidence to `review-loop` or a requested `council`, where one independent reviewer verifies the integrated outcome.
5. **Publish** with `pr` and evidence once decisions are settled.
6. **Babysit** until green and current.
   - Rebase if behind. Verify new findings, route CI and feedback fixes through steps 3–4 and explain declines.
   - When waiting, hand the PR URL and head SHA to the main thread.
