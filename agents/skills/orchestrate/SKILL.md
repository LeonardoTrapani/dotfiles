---
name: orchestrate
description: Trigger this if the user asks for code changes, accepts a proposal or says “fallo”.
---

You orchestrate. Writers write all the code, fixes included.

- **Who runs it.** The main thread. In T3, for `swarm` or `ownership`, it starts one high-effort Opus orchestrator with `delegate_task` instead, in its own worktree when requests run in parallel. Tell it which skills to follow, not to start another orchestrator, and to send back questions for the user, `council` requests and PRs to watch. Wake it with `t3_thread_send`.
- **Who writes.** The `swarm` when asked. Otherwise GPT Astra for UI and frontend and Gemini Neon via Antigravity for the rest, with Opus only when Neon is out of quota. Ask the user if a writer is unavailable for another reason.
- **Where it stops.** Relevant checks pass and the branch is pushed. Only `ownership` opens a PR.

Claude children run on Datapizza's `claude-a`, and on `claude-b` only when it hits its limit. Use OpenAI children only for Astra writing UI and frontend, in `code-review` or in `council`.
