---
name: review-loop
description: Use for “review loop”, “sol loop” or ownership’s default pre-push review.
---

## Reviewer

Choose by writer, even after integration. Neon reviews Claude’s work. Opus reviews other vendors’ work. Use high effort. Review mixed authorship separately by vendor. Report a missing reviewer without substituting.

## Review

1. **Scope.** Check `git status --short`. Preserve unrelated edits and ask if they overlap. Verify the branch and PR head. Fetch the target and use its merge base with HEAD, or HEAD for uncommitted work alone. Include untracked files. Run covering checks and fix new failures first.
2. **Dispatch.** Freeze the scoped files. One read-only reviewer at a time. In T3 start a fresh `delegate_task` per pass (`role: "review"`, `mode: "async"`, new request ID). Save the task ID. Never resume reviewers with `t3_thread_send`. Wait for completion without polling. On failure confirm the task stopped before retrying.
3. **Brief.** Send the absolute checkout path, base SHA, scoped diff command, intent, exclusions, standards, checks and UI evidence. Forbid edits, publishing and further delegation. Ask for broken callers, missed requirements and unnecessary complexity. Require `APPROVE` or `CHANGES` and stable IDs with severity, location, trigger, impact and smallest fix.
4. **Decide.** Verify severity yourself. Use `blocker` for broken intent, `should` for real bugs callers will hit and `nit` otherwise. Prove minimal fixes, dispute with evidence and explain declines. Track IDs and outcomes. Rerun checks and compare diff size. Cut scope creep.
5. **Recheck.** For behavior changes or open `blocker` or `should` findings, send the original brief, outcomes and delta. Review only changed code and open IDs. Skip a pass for nits, comments or formatting alone.

## Stop

Limit the loop to three rounds. Extend to five on request or while a verified security, permissions, auth, data loss or concurrency defect remains open. After two disputed replies or budget exhaustion, show both sides and ask. Silence and timeouts never approve.

Require approval on the current behavior with no unresolved defects before pushing. Push only under `ownership` or explicit authorization. Report rounds, model, diff size before and after, fixes, declines, available usage and push status. Above PR attribution add `Reviewed with review-loop: <N> rounds with <model>. Reviewer verdict: approved.` Include effort only if verified.
