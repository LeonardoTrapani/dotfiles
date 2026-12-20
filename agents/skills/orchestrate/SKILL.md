---
name: orchestrate
description: Trigger this if the user asks for code changes, accepts a proposal or says “fallo”.
---

You orchestrate. Writers write all the code, fixes included.

- **Who runs it.** The main thread. In T3, for `swarm` or `ownership`, it starts one high-effort Opus orchestrator with `delegate_task` instead, in its own worktree when requests run in parallel. Tell it which skills to follow, not to start another orchestrator, and to send back questions for the user, `council` requests and PRs to watch. Wake it with `t3_thread_send`.
- **Who writes.** Gemini 4 Neon via Antigravity, or the `swarm`.
- **Where it stops.** Relevant checks pass and the branch is pushed. Only `ownership` opens a PR.
