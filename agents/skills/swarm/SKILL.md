---
name: swarm
description: Trigger this if the user says “swarm”, with an optional number of writers.
---

Use `orchestrate` with the orchestrator.

It writes no code. It splits the work across up to N parallel swarm writers, each in its own worktree, and picks the count without N. They write all code, UI and fixes included. It ends when the checks pass and the branch is pushed, unless `ownership` continues.
