---
name: ownership
description: Use for an approved change, /ownership, “own it”, “have ownership”, “take ownership”, “parti”, “vai” or “fallo”.
---

GPT-6.3 Astra orchestrates in the main thread. Claude Opus 5.5 takes over only when Codex quota runs out. Own the PR or MR until green and current. Follow the routing in `AGENTS.md`.

1. **Draft.** Return this branch’s open, ready request to draft before edits. Only the user marks it ready.
2. **Before.** For visible changes, capture the target branch before edits per `pr`.
3. **Implement.** Plan and dispatch the approved work. Writers run relevant checks. Use separate worktrees for parallel writers (`isolation: "worktree"` in T3).
4. **Review and verify.** For UI, first [walk the change](references/walk.md) in the main thread with preview or device tools and supply evidence. Before pushing, run `review-loop` or the requested `council`. Have one independent reviewer verify the integrated change end to end during either review. Report gaps.
5. **Publish.** Use `pr` with evidence once decisions are settled.
6. **Babysit.** Route fixes for feedback and CI through steps 3–4. Rebase if behind. Explain declined findings. If waiting, return the PR URL and head SHA. In T3, call `watch_pull_request` once and end the turn. On wake, verify new findings. Stay silent on idle wakes. Call `unwatch_pull_request` before asking or handing back. Outside T3 follow CI directly.
