---
name: ownership
description: Use for an approved change, /ownership, “own it”, “have ownership”, “take ownership”, “parti”, “vai” or “fallo”.
---

**T3 main thread.** Give each approved ticket to one Astra child at high effort (`isolation: "worktree"` for parallel tickets). Tell it to run these steps and delegate implementation and review. The orchestrator returns here for decisions, captures, council and PR watches. Resume the same orchestrator with `t3_thread_send` on each result or wake. Check the final outcome.

**Orchestrator** (main thread outside T3). Own the PR or MR until green and current.

1. **Draft.** Return this branch’s open, ready request to draft before edits. Only the user marks it ready.
2. **Before.** For visible changes, capture the target branch before edits per `pr`.
3. **Implement.** Plan and dispatch the approved work. One writer per checkout, separate worktrees for parallel writers. Check the integrated result.
4. **Review.** Run `review-loop` before pushing, or `council` when requested.
5. **Prove.** Run the reviewed code end to end. For UI, [walk the change](references/walk.md) using preview or device tools on your own edits. In T3, ask the parent to do this. Report gaps. Re-review behavior changes.
6. **Publish.** Use `pr` with evidence once decisions are settled.
7. **Babysit.** Resolve feedback and CI. Rebase if behind. Prove fixes and explain declines. If waiting, return the PR URL and head SHA. The T3 parent calls `watch_pull_request` once and ends the turn. On wake, verify new findings. Stay silent on idle wakes. The parent calls `unwatch_pull_request` before asking or handing back. Outside T3 follow CI directly.
