---
name: subagents
description: Use before spawning subagents or workflow agents, or when asked to use subagents.
---

- Headless children cannot see this conversation, ask the user, or spawn agents or workflows. Give each a self-contained prompt with paths, constraints and the expected report.

## Route

- GPT-6.3 Astra writes UI and frontend, Gemini 4 Neon via Antigravity the rest, Claude Opus 5.5 only when Neon is out of tokens or quota.
- Reviewers are fresh children from another vendor, apart from writer and orchestrator. Opus reviews Neon, Astra and human work, Astra Claude’s without asking. Split mixed authorship only when writers need different reviewers, then name who verifies the integrated outcome.
- If Astra, the reviewer, or Neon for a non-quota reason is unavailable, report it and ask who takes over.
- Never ask to switch the main model. Claude Haiku 5.5 runs bulk read-only searches, Opus other non-implementation tasks.

## Models and accounts

- An omitted model can inherit the parent, workflow `agent()` included.
- Claude runs on `claude-a` (Claude Datapizza, `~/.claude-a`), `claude-b` only at the five-hour or weekly limit.
- The `claude` harness inherits the Pi process account, which `subagent_spawn` cannot switch. Use it only when the process has the required one.
- Tell `codex` children not to spawn agents.
- The `pi` harness and workflow `agent()` use Pi providers. Check `pi --list-models` and give provider and model, with any Claude provider configured for the required account.
- If a model or account is unavailable or unconfirmed, report it and never fall back to the session default.

## Run

- Run at most four at once. Results arrive automatically, so call `subagent_wait` only when blocked. `/subagents` inspects or takes over a run.
