---
name: code-review
description: Review a branch, PR, work in progress or changes since a fixed point against standards and spec.
---

Pin the requested commit, tag, branch or merge base. Ask if unclear. Verify the base and inspect `git diff <base>...HEAD` and the commit list. For work in progress diff the merge base against the working tree and include untracked files. Stop on an empty diff.

Find the spec in linked issues, supplied paths or matching repo documents. Ask if missing. If none exists, skip Spec and report that.

Use [reviewer selection](../review-loop/SKILL.md#reviewer) for both briefs. Run independent read-only reviews in parallel when delegating. When Astra reviews Opus, apply the briefs separately in the main thread. Give each review the checkout, diff command, commits and relevant brief below. Forbid edits, posting and further delegation. Request file and line evidence in under 400 words per review.

## Standards

Read applicable instructions, `CODING_STANDARDS.md` and `CONTRIBUTING.md` where present. Cite the rule for violations that require context. Leave repeatable judgments to deterministic or decision-model lints. Suggest missing rules.

## Spec

Cite each requirement behind missing, partial or incorrect behavior. Identify additions outside scope.

## Report

Keep Standards and Spec separate. Preserve each review’s findings and finish with the count and worst issue per axis. Leave fixes to the author.
