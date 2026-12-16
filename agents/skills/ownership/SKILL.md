---
name: ownership
description: Use for an approved change, /ownership, “ownership swarm [N]”, “own it”, “have ownership”, “take ownership”, “parti”, “vai” or “fallo”.
---

**T3 main thread.** Hand each approved ticket, with swarm and N if given, to one orchestrator at high effort (`isolation: "worktree"` for parallel tickets). It runs steps 1–6 and returns here for user decisions, before/after captures, walks, `council` and PR watches. Resume it with `t3_thread_send` on each result or wake and relay.

**Outside T3**, headless children cannot delegate, so orchestrate, walk flows, convene `council` and follow CI yourself.

**Orchestrator.** Own the PR or MR until green and current. Send all code, fixes included, to implementer children. Never watch PRs as a child.

**Swarm** (`ownership swarm [N]`, slash optional). DeepSeek V4.1 Flash on OpenCode Go writes all code, UI and fixes included: `opencode-go/deepseek-v4.1-flash` from the catalog, never a pay-as-you-go or other substitute. Use exactly N implementers if given, else choose the count from the independent tasks. If quota, the provider or N (not a positive integer, or unworkable) blocks, report and ask before changing model or count.

1. **Draft** this branch’s open, ready request before edits. Only the user marks it ready.
2. **Before.** For visible changes, capture the target branch before edits per `pr`.
3. **Implement.** Plan dependencies and order. Give each parallel writer one bounded independent part in its own worktree (`isolation: "worktree"` in T3); repeat models freely. Integrate and confirm relevant tests and checks pass.
4. **Verify.** For browser, device or Mac flows, give the main thread the checkout path, head SHA and what to exercise; it [walks them](references/walk.md) and returns evidence. Before review and after its fixes, route findings to the responsible implementer, rerun checks and re-walk. Pass the evidence to `review-loop`, or to a requested `council` convened by the main thread. Report gaps.
5. **Publish** with `pr` and evidence once decisions are settled.
6. **Babysit.** Rebase if behind. Verify new findings, route CI and feedback fixes through steps 3–4 and explain declines. When waiting, return the PR URL and head SHA; the main thread calls `watch_pull_request` once and ends the turn, stays silent on idle wakes, resumes the orchestrator on events and unwatches before asking or handing back.
