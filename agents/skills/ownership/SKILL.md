---
name: ownership
description: Use for an approved change, /ownership, “own it”, “have ownership”, “take ownership”, “parti”, “vai” or “fallo”.
---

**T3 main thread.** Give each approved ticket to one Astra child at high effort (`isolation: "worktree"` for parallel tickets). Tell it to run these steps and delegate implementation and review. The orchestrator returns here for decisions, captures, council and PR watches. Resume the same orchestrator with `t3_thread_send` on each result or wake. Relay the outcome.

**Orchestrator** (main thread outside T3). Own the PR or MR until green and current.

1. **Draft.** Return this branch’s open, ready request to draft before edits. Only the user marks it ready.
2. **Before.** For visible changes, capture the target branch before edits per `pr`.
3. **Implement.** Plan and dispatch the approved work. Writers run relevant checks. Separate worktrees for parallel writers.
4. **Review and verify.** For UI, the main thread first [walks the change](references/walk.md) with preview or device tools and supplies evidence. Before pushing, run `review-loop` or the requested `council`. Have one independent reviewer verify the integrated change end to end during either review. Report gaps.
5. **Publish.** Use `pr` with evidence once decisions are settled.
6. **Babysit.** Route fixes for feedback and CI through steps 3–4. Rebase if behind. Explain declined findings. If waiting, return the PR URL and head SHA. The T3 parent calls `watch_pull_request` once and ends the turn. On wake, verify new findings. Stay silent on idle wakes. The parent calls `unwatch_pull_request` before asking or handing back. Outside T3 follow CI directly.
