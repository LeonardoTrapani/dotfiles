---
name: swarm
description: Use when `orchestrate` passes a swarm of writers, with its optional cap N.
---

- N caps the writers. Give the tasks to as many swarm writers per `AGENTS.md` as the work needs, up to N, grouping tasks when writers are fewer. Without N, pick the count.
- If N is not a positive integer, or quota or the provider blocks, ask before changing model or count.
