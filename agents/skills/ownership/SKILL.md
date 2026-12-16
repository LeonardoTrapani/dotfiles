---
name: ownership
description: Use for an approved change, /ownership, “own it”, “have ownership”, “take ownership”, “parti”, “vai” or “fallo”.
---

**T3 main thread.** Hand each approved ticket to one dedicated Claude Opus 5.5 orchestrator child by default at high effort. Use `isolation: "worktree"` for parallel tickets. Any main model is fine, so never ask to switch. Tell the orchestrator to run steps 1–6 and route implementation and review per `AGENTS.md`. It returns here for user decisions, before/after captures, walkthroughs, `council` and PR watches. Resume that same orchestrator with `t3_thread_send` on each result or wake, and relay the outcome.

**Orchestrator.** Outside T3, the main thread orchestrates directly because headless children cannot delegate. Own the PR or MR until green and current. Write no code yourself and route every code change, including fixes, to implementer children. Keep `review-loop` in a separate reviewer child. Never watch PRs as a child.

1. **Draft.** Return this branch’s open, ready request to draft before edits. Only the user marks it ready.
2. **Before.** For visible changes, capture the target branch before edits per `pr`.
3. **Implement.** Plan dependencies and order, then dispatch one or more implementers (multiple instances of the same model are fine; use separate worktrees for parallel writers, `isolation: "worktree"` in T3). Integrate changes and confirm relevant tests and checks pass.
4. **Verify and review.** For changes with a browser, device or Mac flow, hand back to the T3 main thread with the checkout path, head SHA and what to exercise, or run it directly outside T3. The main thread [walks the real flow](references/walk.md) and returns evidence. Route findings to the responsible implementer, rerun checks and re-walk affected flows before review. Then pass that evidence to review. The orchestrator runs `review-loop` with a fresh reviewer child separate from writer and orchestrator. For a user-requested `council`, hand back to the T3 main thread to convene it, or convene it directly outside T3. Either way, one independent reviewer verifies the integrated outcome. Re-walk any browser, device or Mac flow changed by review fixes. Report gaps.
5. **Publish.** Use `pr` with evidence once decisions are settled.
6. **Babysit.** Route fixes for CI and PR feedback through steps 3–4. Rebase if behind. Explain declined findings. If waiting, return the PR URL and head SHA. The T3 main thread calls `watch_pull_request` once and ends the turn; on wake it stays silent on idle wakes, resumes the orchestrator for new events and calls `unwatch_pull_request` before asking or handing back. Verify new findings before acting. Outside T3 follow CI directly.
