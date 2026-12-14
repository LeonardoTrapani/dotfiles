---
name: ownership
description: Use when the user says "own it", "have ownership", "take ownership", "parti", "vai" or types /ownership, and for a code change with nothing left for the user to decide.
---

**T3 main thread.** Delegate each approved ticket to one Astra orchestrator (`isolation: "worktree"` for parallel tickets). Tell it to follow these steps and delegate implementation and review per AGENTS.md. Keep the conversation and final check here.

**T3 handoffs.** The orchestrator hands decisions, captures, UI walks, council and PR watches back to the main thread. Resume that orchestrator with `t3_thread_send` on each result or wake.

**Orchestrator** (main thread outside T3). Own the PR or MR until green and current.

1. **Draft.** Return an open, ready request on this branch to draft before edits. Only the user marks it ready.
2. **Before.** For visible changes, capture the target branch before edits per `pr`.
3. **Implement.** Plan and dispatch the approved work. One writer per checkout, separate worktrees for parallel writers. Check the integrated result.
4. **Review** before pushing with `review-loop`, or `council` when requested.
5. **Prove** the reviewed behavior end to end. For UI, use preview or device tools for [the walk](references/walk.md). Report gaps. Re-review behavior changes.
6. **Publish** with `pr` and the evidence once decisions are settled.
7. **Babysit.** Handle existing feedback and CI. If waiting, return the PR URL and head SHA. The T3 main thread calls `watch_pull_request` and ends the turn. Elsewhere follow CI directly. On wake, verify new findings, fix or explain them, rebase if behind and prove fixes. Stay silent on idle wakes. The main thread calls `unwatch_pull_request` before asking or handing back.
