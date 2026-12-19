---
name: orchestrate
description: Use when the user asks for work or accepts a proposal, including “fallo”, “own it [full]”, “ownership [full]” and “swarm [N]”.
---

Scope and method combine freely: “own it, swarm 20” is `ownership` with `swarm` capped at 20; “swarm 20” alone is `implement` with `swarm`, so no `ownership`, `verify` or PR.

## Scope

- Default, including “fallo”, a plain request such as “fix this bug” or an accepted proposal: `implement`.
- “own it” or “ownership”: `ownership`. “own it full” or “ownership full”: `ownership` full.

## Method

- Default: writers per `AGENTS.md`.
- “swarm [N]” or “a swarm of up to N”: `swarm`.

## Steps

1. **Start.** In T3, start one high-effort orchestrator per request with `delegate_task`, in its own worktree when requests run in parallel. Pass the request, scope and method, with N if given. Elsewhere, run the scope yourself as the orchestrator.
2. **Relay.** The orchestrator sends you only questions for the user, a requested `council` and PRs to watch. Relay the user’s decisions and wake it with `t3_thread_send`.
3. **Watch** each PR it hands over with its head SHA, since in T3 only the main thread can, and wake it on CI results or comments.
