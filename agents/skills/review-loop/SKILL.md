---
name: review-loop
description: Use for “review loop”, “sol loop” or ownership’s default pre-push review.
---

Report only the verdict (`APPROVE` or `CHANGES`), issues and evidence.

## Reviewer

- Pick by writer per `AGENTS.md`, even after integration.
- One fresh high-effort child verifies the integrated outcome. Exclude writers and the orchestrator.
- Split mixed authorship only when reviewers differ, naming one of them to verify integration.
- The main thread takes the seat only in a requested `council`.

## Steps

1. **Scope.**
   - Run `git status --short` and verify the branch and PR head. Keep unrelated edits and ask if they overlap.
   - Diff from the fetched target’s merge base, or from HEAD for uncommitted work alone, with untracked files.
   - Confirm relevant checks ran and new failures are fixed.
2. **Brief** one reviewer at a time on frozen scope.
   - Give the absolute path, base SHA, diff command, intent, exclusions, standards, checks and walk evidence.
   - Allow local checks. Forbid source edits, publishing and delegation.
   - Ask for end-to-end evidence or gaps, broken callers, missed requirements and needless complexity.
   - Leave repeatable judgments to deterministic or decision-model lints and suggest missing rules.
3. **Decide.**
   - Verify severity yourself. `blocker` breaks intent, `should` is a real bug callers hit, the rest are `nit`.
   - Send minimal fixes to the responsible writer, rerun tests and checks, and re-walk affected flows.
   - Dispute with evidence and explain declines.
4. **Recheck** when behavior changed or a `blocker` or `should` is still open. Give a fresh reviewer the original brief, your decisions and the delta, limited to changed code and the open issues.
5. **Stop** after three rounds, or five on request or while a verified security, permissions, auth, data-loss or concurrency defect is open. After two disputed replies or an exhausted budget, show both sides and ask. Silence and timeouts never approve.
6. **Push** only under `ownership` or explicit authorization, with current behavior approved and no open `blocker` or `should`.
