---
name: orchestrate
description: Trigger this only if the user says “orchestrate” or another skill uses it.
---

The main thread is for the conversation. A subagent orchestrates, and writers write all the code, fixes included.

- **Main thread.** In T3, it starts one high-effort Opus orchestrator per request with `delegate_task`, in its own worktree when requests run in parallel, and gives it the request and the skills to follow. It relays questions to the user, runs any `council` and watches the PRs, waking the orchestrator with `t3_thread_send`. Outside T3, it orchestrates itself.
- **Orchestrator.** It runs the work and never starts another orchestrator.
- **Writers** are GPT Astra for UI and frontend, Gemini Neon via Antigravity for the rest, and Opus only when Neon is out of quota. Ask if a writer is unavailable for another reason.
- **Done** when the relevant checks pass and the branch is pushed. Open a PR only when the user or another skill asks.

Claude children run on Datapizza's `claude-a`, and on `claude-b` only when it hits its limit. Use OpenAI children only for Astra writing UI and frontend, in `code-review` or in `council`.
