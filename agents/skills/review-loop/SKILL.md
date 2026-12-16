---
name: review-loop
description: Use for “review loop”, “sol loop” or ownership’s default pre-push review.
---

## Reviewer

Pick the reviewer by writer per `AGENTS.md`, even after integration: a fresh high-effort child apart from writer and orchestrator, never the main thread except in a user-requested `council`. One reviewer verifies the integrated outcome. Split mixed authorship only when writers need different reviewers (Neon with Astra stays whole), then name who verifies the integrated outcome.

## Review

1. **Scope.** Run `git status --short`; keep unrelated edits and ask if they overlap. Verify the branch and PR head. Diff HEAD from its merge base with the fetched target, or from HEAD for uncommitted work alone, untracked files included. Confirm relevant checks ran and new failures are fixed.
2. **Review.** Freeze scope. Brief one reviewer at a time with the absolute checkout path, base SHA, diff command, intent, exclusions, standards, checks and walk evidence. Allow local checks; forbid source edits, publishing and delegation. Ask for end-to-end evidence or gaps, broken callers, missed requirements and needless complexity. Leave repeatable judgments to deterministic or decision-model lints and suggest missing rules. Require `APPROVE` or `CHANGES` with stable IDs, each with severity, location, trigger, impact and smallest fix.
3. **Decide.** Verify severity: `blocker` breaks intent, `should` is a real bug callers hit, else `nit`. Route minimal fixes to the responsible implementer, rerun checks and re-walk affected flows. Dispute with evidence, explain declines, track IDs, outcomes and diff size.
4. **Recheck** only behavior changes or open `blocker` or `should` IDs, never nits, comments or formatting alone: a fresh reviewer gets the original brief, outcomes and delta, limited to changed code and open IDs.
5. **Stop** at three rounds, or five on request or while a verified security, permissions, auth, data loss or concurrency defect is open. After two disputed replies or an exhausted budget, show both sides and ask. Silence and timeouts never approve.

Push only under `ownership` or explicit authorization, with current behavior approved and no unresolved defects. Report rounds, model, diff size before and after, fixes, declines, available usage and push status. Above PR attribution add `Reviewed with review-loop: <N> rounds with <model>. Reviewer verdict: approved.` Include effort only if verified.
