---
name: review-loop
description: Use for “review loop”, “sol loop” or ownership’s default pre-push review.
---

## Reviewer

Always choose a reviewer from a different vendor than the writer. Never review in the main thread except in a user-requested `council`. Otherwise, run review in a fresh child at high effort, separate from writer and orchestrator. Choose by writer, even after integration. Have one independent reviewer verify the integrated outcome. Split mixed authorship only when writers need different reviewers. Neon and Astra both go to Opus, so keep them together.

- Claude Opus 5.5 reviews Gemini 4 Neon, GPT-6.3 Astra and human work. Use `claude-a` until its five-hour or weekly limit, then `claude-b`.
- When Claude wrote code, including Opus after Neon ran out of tokens or quota, GPT-6.3 Astra is the reviewer. That conflicts with the rule limiting OpenAI or Codex children to UI. Report the conflict and ask the user for an exception before launching Astra. When mixed authorship needs different reviewers, name in that exception request who verifies the integrated outcome.

If the assigned reviewer is unavailable, report the gap and ask for a different-vendor reviewer.

## Review

1. **Scope.** Check `git status --short`. Preserve unrelated edits and ask if they overlap. Verify the branch and PR head. Fetch the target and use its merge base with HEAD, or HEAD for uncommitted work alone. Include untracked files. Confirm relevant checks ran and new failures are fixed.
2. **Review.** Freeze scoped files. Brief one independent reviewer at a time with the absolute checkout path, base SHA, scoped diff command, intent, exclusions, standards, checks and walkthrough evidence. Allow local checks. Forbid source edits, publishing and further delegation.
   Ask for end-to-end evidence or gaps, broken callers, missed requirements and unnecessary complexity. Leave repeatable judgments to deterministic or decision-model lints. Suggest missing rules.
   Require `APPROVE` or `CHANGES` and stable IDs with severity, location, trigger, impact and smallest fix.
3. **Decide.** Verify severity yourself. Use `blocker` for broken intent, `should` for real bugs callers will hit and `nit` otherwise. Route fixes to the responsible implementer, keep them minimal, dispute with evidence and explain declines. Rerun checks after fixes and have affected browser, device or Mac flows walked again. Track IDs, outcomes and diff size.
4. **Recheck.** For behavior changes or open `blocker` or `should` findings, launch a fresh reviewer with the original brief, outcomes and delta. Review only changed code and open IDs. Skip a pass for nits, comments or formatting alone.

## Stop

Limit the loop to three rounds. Extend to five on request or while a verified security, permissions, auth, data loss or concurrency defect remains open. After two disputed replies or budget exhaustion, show both sides and ask. Silence and timeouts never approve.

Require approval on the current behavior with no unresolved defects before pushing. Push only under `ownership` or explicit authorization. Report rounds, model, diff size before and after, fixes, declines, available usage and push status. Above PR attribution add `Reviewed with review-loop: <N> rounds with <model>. Reviewer verdict: approved.` Include effort only if verified.
