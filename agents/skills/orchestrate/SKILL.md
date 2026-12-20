---
name: orchestrate
description: Trigger this if the user asks for code changes, accepts a proposal or says “fallo”.
---

- **`swarm` or `ownership`.** In T3 the main thread does not orchestrate. It starts one high-effort Opus orchestrator with `delegate_task`, in its own worktree when requests run in parallel. Tell it which skills to follow, not to start another orchestrator, and to send back questions for the user, `council` requests and PRs to watch. Wake it with `t3_thread_send`. Outside T3 the main thread orchestrates.
- **Anything else.** No orchestrator: the main thread hands the work to a writer and checks it.
- **Who writes.** Never the main thread or the orchestrator, fixes included. The `swarm` when asked. Otherwise GPT Astra for UI and frontend and Gemini Neon via Antigravity for the rest, with Opus only when Neon is out of quota. Ask the user if a writer is unavailable for another reason.
- **Where it stops.** Relevant checks pass and the branch is pushed. Only `ownership` opens a PR.

Claude children run on Datapizza's `claude-a`, and on `claude-b` only when it hits its limit. Use OpenAI children only for Astra writing UI and frontend, in `code-review` or in `council`.
