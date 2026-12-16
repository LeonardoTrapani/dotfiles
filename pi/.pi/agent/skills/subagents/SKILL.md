---
name: subagents
description: Use before spawning subagents or workflow agents, or when asked to use subagents.
---

# Subagents

Children are headless with their own context: they cannot see this conversation, ask the user or spawn agents or workflows. Give each a self-contained prompt with paths, constraints and the expected report.

## Route

The main thread orchestrates, since children cannot delegate. Any main model is fine; never ask to switch. Write no code here; send all code, fixes included, to implementer children.

- Writers: GPT-6.3 Astra for UI and frontend, Gemini 4 Neon via Antigravity for the rest, Claude Opus 5.5 only when Neon is out of tokens or quota. If Astra is unavailable, or Neon for another reason, report it and ask who writes.
- Reviewer: a fresh child from another vendor, apart from writer and orchestrator; the main thread only in a user-requested `council`. Opus reviews Neon, Astra and human work; Astra reviews Claude’s. One reviewer verifies the integrated outcome. Split mixed authorship only when writers need different reviewers, then name who verifies it. If the reviewer is unavailable, report it and ask before substituting.
- Claude Haiku 5.5 runs bulk read-only searches, Opus other non-implementation tasks.

## Models and accounts

Give every child an explicit model, workflow `agent()` included; an omitted one can inherit the parent. Claude runs on `claude-a` (Claude Datapizza, `~/.claude-a`), `claude-b` only at its five-hour or weekly limit.

- `claude` harness inherits the Pi process’s account and `subagent_spawn` cannot switch it, so use it only when the process has the required one.
- `codex` harness: only Astra writing UI and frontend or reviewing Claude’s work. Tell Codex children not to spawn agents.
- `pi` harness and workflow `agent()` use Pi providers: check `pi --list-models` and give provider and model, with any Claude provider configured for the required account.

If a model or account is unavailable or unconfirmed, report it. Never fall back to the session default.

## Spawn and manage

`subagent_spawn` takes a complete `prompt`, short `name`, `harness`, `model`, and optional `working_dir` and `reasoning_effort`. At most four run at once. `subagent_check({ id })` peeks, `subagent_list()` lists, `subagent_wait({ ids })` blocks only when you need results, `subagent_cancel({ ids })` stops runs and keeps partial transcripts, and `/subagents` inspects or takes over a run. Results arrive automatically, so keep working after spawning.
