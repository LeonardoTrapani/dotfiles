---
name: orchestrate
description: Use when the user asks for work or accepts a proposal, including “parti”, “vai”, “fallo”, “own it [full]”, “ownership [full]” and “swarm [N]”.
---

## Scope

- Default, including “parti”, “vai”, “fallo” or an accepted proposal: `implement`.
- “own it” or “ownership”: `ownership`. “own it full” or “ownership full”: `ownership` full.
- “swarm [N]” or “a swarm of up to N” adds `swarm` with its N.

## Steps

1. **Start.** In T3, start one high-effort orchestrator per request with `delegate_task`, in its own worktree when requests run in parallel. Pass the request, scope, and `swarm` with N if given. Elsewhere, run the scope yourself as the orchestrator.
2. **Relay.** The orchestrator sends you only questions for the user, a requested `council` and PRs to watch. Relay the user’s decisions and wake it with `t3_thread_send`.
3. **Watch** each PR it hands over with its head SHA, since in T3 only the main thread can, and wake it on CI results or comments.
