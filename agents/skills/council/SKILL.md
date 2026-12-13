---
name: council
description: Use when the user says "council", and from ownership when the user asks for a council review.
---

# Council

Before an audit, address outstanding PR comments, fix known issues, and run
relevant checks. Give council the updated implementation; do not defer known
fixes until reviews return. If the user wants to discard the implementation
and explore new ideas, skip fixes to code being replaced.

Council has three members. GPT-6.3 Astra coordinates and checks the final
result in the main thread. Only Claude Opus 5.5 and Gemini 4 Neon run as
delegates, at high effort. Use Antigravity for Neon and `claude-a` (Claude
Datapizza) for Opus, switching to `claude-b` only at the five-hour or weekly
limit.

In T3, resolve the models with `orchestrator_capabilities` and use
`delegate_task` for each delegate in parallel. Elsewhere, use native
subagents with explicit models. If Opus takes over as orchestrator at the
Codex limit, keep it in the main thread and report Astra unavailable.
Never spawn an OpenAI or Codex child or substitute a missing member.

For code review, only a different vendor can review and score the writer's
work. Neon reviews Opus, and Opus reviews Neon. A member who wrote the
change can explain it. Neon's focus for UI is layout and interaction.

Give each delegate the request and relevant context. For review or feedback,
keep their work read-only. Collect their responses and summarize the useful
findings, disagreements, and recommended next steps.

Do not wait idle. When a result arrives, check its findings against the code
at once and decide what to fix while the other delegates run. Do not edit
files while a delegate still reviews the same checkout. If the user's
instructions mark a delegate as non-blocking, do not wait for it; treat a
late result as feedback and do not record its score.

For a code review, ask each eligible reviewer for a score out of 10.
Count each full review pass as one round.
A fresh review after fixes starts a new round.

If the work ends in a pull request, put the results in the PR description.
Put this section before the model and harness line at the end:

```markdown
## Council review

Rounds: 2

| Delegate | Round 1 | Round 2 |
| --- | --- | --- |
| Claude Opus | 7/10 | 9/10 |
| Gemini Neon | 7/10 | 9/10 |
```

Write `author` for the writer and `no score` for a reviewer who gave none.
If the PR is open, edit the description. Do not post a comment for this.
If there is no PR, put the same results in the final reply only.

If you agree with their recommendations, make the changes and request a fresh
review after. Continue this process until all delegates are satisfied with the
outcome.

Do not let repeated reviews result in scope creep. It is your job to fight to
keep scope limited.
