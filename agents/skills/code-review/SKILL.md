---
name: code-review
description: Review a branch, PR, work in progress or changes since a fixed point against standards and spec.
---

Pin the requested commit, tag, branch or merge base. Ask if unclear. Verify the base and inspect `git diff <base>...HEAD` and the commit list. For work in progress diff the merge base against the working tree and include untracked files. Stop on an empty diff.

Find the spec in linked issues, supplied paths or matching repo documents. Ask if missing. If none exists, skip Spec and report that.

Run two independent read-only reviews in parallel using [reviewer selection](../review-loop/SKILL.md#reviewer). Give each the checkout, diff command, commits and the relevant brief below. Forbid edits, posting and further delegation. Request file and line evidence in under 400 words per review.

## Standards

Read applicable instructions, `CODING_STANDARDS.md` and `CONTRIBUTING.md` where present. Cite the rule for violations. Skip automated checks. Repo conventions override these possible smells. Quote the relevant hunk and label judgment calls.

- Naming or structure hides intent.
- Duplicated logic, repeated switches or speculative abstractions.
- Feature envy, data clumps or primitive obsession.
- Shotgun surgery, divergent change or refused bequest.
- Message chains or needless middlemen.

## Spec

Cite each requirement behind missing, partial or incorrect behavior. Identify additions outside scope.

## Report

Keep Standards and Spec separate. Preserve each review’s findings and finish with the count and worst issue per axis. Leave fixes to the author.
