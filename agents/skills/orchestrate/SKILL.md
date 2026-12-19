---
name: orchestrate
description: Use when the user asks for work or accepts a proposal, including “fallo”, “own it [full]”, “ownership [full]” and “swarm [N]”.
---

“swarm 20” alone is `implement` with `swarm`, so no `ownership`, `verify` or PR.

## Scope: where the work stops

- Default, including “fallo”, a plain request such as “fix this bug” or an accepted proposal: `implement`.
- “own it” or “ownership”: `ownership`. “own it full” or “ownership full”: `ownership` full.

## Method: how `implement` writes

- Default: writers per `AGENTS.md`.
- “swarm [N]” or “a swarm of up to N”: `swarm`.

## Steps

1. **Start.** Run the scope yourself. In T3, for `swarm` or any `ownership`, start one high-effort orchestrator per request with `delegate_task` instead, in its own worktree when requests run in parallel. Pass the request, scope and method, with N if given.
2. **If you started an orchestrator:**
   - **Relay.** It sends you only questions for the user, a requested `council` and PRs to watch. Relay the user’s decisions and wake it with `t3_thread_send`.
   - **Watch** each PR it hands over with its head SHA, since only the main thread can, and wake it on CI results or comments.
