---
name: swarm
description: Trigger this if the user says “swarm”, with an optional number of writers.
---

Use `orchestrate` with an Opus orchestrator.

It writes no code. It splits the work across up to N parallel writers, each in its own worktree, and picks the count without N. They use `deepseek-v4.1-flash` from the OpenCode Go catalog for all code, UI and fixes included, never pay-as-you-go. Ask before using another model. It ends when the checks pass and the branch is pushed, unless `ownership` continues.
