---
name: swarm
description: Trigger this if the user says “swarm”, with an optional number of writers.
---

Use `orchestrate`. The orchestrator writes no code. It splits all code, UI and fixes included, across up to N parallel writers on the swarm writer model, each in its own worktree, and picks the count without N. Ask before using another model. It ends when the checks pass and the branch is pushed, unless `ownership` continues.
