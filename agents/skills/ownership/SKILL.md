---
name: ownership
description: Use for an approved change, /ownership, “ownership swarm [N]”, “own it”, “have ownership”, “take ownership”, “parti”, “vai” or “fallo”.
---

- **In T3** main hands each approved ticket, with swarm and N, to one high-effort orchestrator (`isolation: "worktree"` if parallel). It resumes it with `t3_thread_send` on each result or wake and relays.
- The orchestrator runs the steps and brings user decisions to main.
- **Outside T3** main does everything.

## Swarm, slash optional

- DeepSeek V4.1 Flash (`opencode-go/deepseek-v4.1-flash` from the catalog) writes all code, UI and fixes included, never pay-as-you-go or another model.
- Use exactly N implementers if given. Else choose the count from the independent tasks.
- If quota, the provider or N (not a positive integer, or unworkable) blocks, report and ask before changing model or count.

## Steps

1. **Draft** this branch’s open, ready PR or MR before edits. Only the user marks it ready.
2. **Before.** Main captures the target branch before visible changes, per `pr`.
3. **Implement** in dependency order.
   - Give each parallel writer one bounded independent part in its own worktree (`isolation: "worktree"` in T3). Models may repeat.
   - Integrate and pass relevant tests and checks.
4. **Verify.**
   - Main walks browser, device or Mac flows per [references/walk.md](references/walk.md), given the checkout path, head SHA and what to exercise, and returns evidence.
   - Route walk findings to the implementer, rerun checks and re-walk.
   - Send evidence to `review-loop`, or to a requested `council` main convenes. Either way one independent reviewer verifies the integrated outcome. Report gaps.
5. **Publish** with `pr` and evidence once decisions are settled.
6. **Babysit** until green and current.
   - Rebase if behind. Verify new findings, route CI and feedback fixes through steps 3–4 and explain declines.
   - When waiting, return the PR URL and head SHA. Main calls `watch_pull_request` once and ends the turn, resumes the orchestrator only on events and calls `unwatch_pull_request` before asking or handing back.
