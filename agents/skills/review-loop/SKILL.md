---
name: review-loop
description: Use for “review loop”, “sol loop” or ownership’s default pre-push review.
---

## Reviewer

- Pick by writer per `AGENTS.md`, even after integration.
- One fresh high-effort child, never the orchestrator, verifies the integrated outcome.
- Split mixed authorship only when writers need different reviewers, then name one of them.
- The main thread takes the seat only in a requested `council`.

## Steps

1. **Scope.**
   - Run `git status --short` and verify branch and PR head. Keep unrelated edits and ask on overlap.
   - Diff from the fetched target’s merge base, or HEAD for uncommitted work alone, with untracked files.
   - Confirm relevant checks ran and new failures are fixed.
2. **Review** one reviewer at a time, with scope frozen.
   - Brief with the absolute path, base SHA, diff command, intent, exclusions, standards, checks and walk evidence.
   - Allow local checks, not source edits, publishing or delegation.
   - Ask for end-to-end evidence or gaps, broken callers, missed requirements and needless complexity.
   - Leave repeatable judgments to deterministic or decision-model lints and suggest rules.
   - Require `APPROVE` or `CHANGES`, each finding with a stable ID, severity, location, trigger, impact and smallest fix.
3. **Decide.**
   - Verify severity yourself. `blocker` breaks intent, `should` is a real bug callers hit, the rest are `nit`.
   - Route minimal fixes to the responsible writer, rerun checks and re-walk.
   - Dispute with evidence, explain declines and track IDs, outcomes and diff size.
4. **Recheck** only behavior changes and open `blocker` or `should` IDs. Give a fresh reviewer the brief, outcomes and delta, limited to changed code and open IDs.
5. **Stop** at three rounds, or five on request or while a verified security, permissions, auth, data-loss or concurrency defect is open.
   - After two disputed replies or an exhausted budget, show both sides and ask.
   - Silence and timeouts never approve.
6. **Push** only under `ownership` or explicit authorization, with current behavior approved and no open defects.
   - Report rounds, model, diff size before and after, fixes, declines, available usage and push status.
   - Above PR attribution add `Reviewed with review-loop: <N> rounds with <model>. Reviewer verdict: approved.` Add effort only if verified.
