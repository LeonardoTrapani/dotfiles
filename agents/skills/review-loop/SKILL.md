---
name: review-loop
description: Use for “review loop”, “sol loop” or ownership’s default pre-push review.
---

## Reviewer

- Pick by writer per `AGENTS.md`, even after integration.
- One fresh high-effort child, never a writer or the orchestrator, verifies the integrated outcome.
- Split mixed authorship only when writers need different reviewers, and name that verifier.
- The main thread takes the seat only in a requested `council`.

## Steps

1. **Scope.** Run `git status --short`. Keep unrelated edits and ask if they overlap. Verify the branch and PR head. Diff from the fetched target’s merge base, or HEAD for uncommitted work alone, with untracked files. Confirm relevant checks ran and new failures are fixed.
2. **Brief** one reviewer at a time on frozen scope with the absolute path, base SHA, diff command, intent, exclusions, standards, checks and walk evidence. Allow local checks but no source edits, publishing or delegation. Ask for end-to-end evidence or gaps, broken callers, missed requirements and needless complexity. Leave repeatable judgments to deterministic or decision-model lints and suggest missing rules. The reply holds only `APPROVE` or `CHANGES`, the issues and the evidence.
3. **Decide** severity yourself. A `blocker` breaks intent, a `should` is a real bug callers hit, the rest are `nit`. Send minimal fixes to their writer, rerun tests and checks, and re-walk affected flows. Dispute with evidence and explain declines.
4. **Recheck** only behavior changes and unresolved `blocker` or `should` issues. A fresh reviewer gets the original brief, your decisions and the delta, limited to changed code and those issues.
5. **Stop** after three rounds, or five on request or while a verified security, permissions, auth, data-loss or concurrency defect is open. After two disputed replies or an exhausted budget, show both sides and ask. Silence and timeouts never approve.
6. **Push** only under `ownership` or explicit authorization, with current behavior approved and no unresolved `blocker` or `should`.
