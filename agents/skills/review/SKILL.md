---
name: review
description: Use for the one independent review of integrated work before it is pushed.
---

## Reviewer

- Pick by writer per `AGENTS.md`, even after integration.
- One fresh high-effort child verifies the integrated outcome. Exclude writers and the orchestrator.
- Split mixed authorship only when reviewers differ, naming one of them to verify integration.
- A requested `council` replaces this review. The main thread takes a seat only there.

## Steps

1. **Scope.**
   - Run `git status --short` and verify the branch.
   - Diff from the fetched target’s merge base, or from HEAD for uncommitted work alone, with untracked files.
   - Confirm the relevant checks ran.
2. **Brief** the reviewer.
   - Give the absolute path, base SHA, diff command, intent, exclusions, standards, checks and `verify` proof when present.
   - Allow local checks. Forbid edits, publishing and delegation.
   - Ask for end-to-end evidence or gaps, broken callers, missed requirements and needless complexity.
   - Ask it to report only the verdict (`APPROVE` or `CHANGES`), issues and evidence.
3. **Decide.**
   - Verify each finding’s severity yourself. `blocker` breaks intent, `should` is a real bug callers hit, the rest are `nit`.
   - Send verified findings to the responsible writer and rerun the checks. The review runs once.
   - Dispute with evidence and explain declines.
   - If a `blocker` or `should` cannot be fixed, stop and ask the user. Silence and timeouts never approve.
