---
name: council
description: Use when the user asks for council, including feedback on ideas, designs or code.
---

Give the same question and context to independent members. Summarize useful findings, disagreements and your recommendation.

The main thread convenes Astra, Opus and Neon. Use the current model for its seat. Astra occupies its seat only in the main thread. Launch the remaining eligible members in parallel as read-only delegates at high effort. Report missing members without substitution. Neon leads UI design feedback.

## Code reviews

- Address known issues and run checks before the audit unless replacing the implementation. Follow [reviewer selection](../review-loop/SKILL.md#reviewer) for each writer. Authors can explain their work. Only independent reviewers from another vendor score it.
- Ask for scores out of ten. Verify findings as they arrive. Keep the checkout frozen until the round ends. Route fixes through the author. Stay within the original scope. Repeat with fresh reviewers until they agree. Escalate unresolved disagreements or missing required reviewers.
- Report each round and member’s score in a `Council review` table before the PR description’s attribution. Use `author` or `no score` where applicable. Exclude late non-blocking scores. Without a PR, report in chat. Never post a separate PR comment.
