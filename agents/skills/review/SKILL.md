---
name: review
description: Use for the one independent review of a finished change, as `ownership` does before `verify`.
---

## Reviewer

One fresh high-effort child from the vendor `AGENTS.md` pairs with the code’s writer. Writers and whoever runs the work never review it. With mixed authorship, use one reviewer per pairing and name one to judge the integrated result. A requested `council` replaces this review and follows its own rules.

## Steps

1. **Brief** the reviewer with the absolute path, the diff command from the fetched target’s merge base to the head SHA, the intent, exclusions, standards and check output. Allow local checks. Forbid edits, publishing and delegation. Ask for broken callers, missed requirements and needless complexity, reported only as `APPROVE` or `CHANGES`, issues and evidence.
2. **Confirm** each finding yourself. Send real ones through `implement` and decline the rest with evidence.
3. **Finish** when every finding is fixed or declined. There is no second round. If a real bug or missed requirement cannot be fixed, or a required reviewer does not answer, ask the user.
