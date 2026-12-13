---
name: subagents
description: invoke this skill when the user asks you to use subagents
---

# Subagents

Each subagent is headless, has its own context window, cannot see the parent conversation, cannot ask the user, and cannot spawn subagents or workflows. Give every child a self-contained prompt with paths, constraints, and the expected report.

## Choose a model

Never delegate to OpenAI or Codex. Always select a model explicitly, including
for workflow `agent()` calls. An omitted model can inherit the parent model.

- Code and general tasks go to Claude Opus 5.5.
- UI and frontend tasks go to Gemini 4 Neon via Antigravity.
- Bulk read-only searches across repos, logs and docs go to Claude Haiku 5.5.
- Review across vendors. Neon reviews Opus, and Opus reviews Neon or changes
  written directly by the Astra main thread. Astra only checks the final result.

Claude uses `claude-a` (Claude Datapizza, `~/.claude-a`). Only use `claude-b`
when `claude-a` hits its five-hour or weekly limit.

- The `claude` harness inherits the Pi process's Claude account.
  `subagent_spawn` cannot switch accounts. Use it only when the process
  already has the required account.
- The `pi` harness and workflow `agent()` calls use Pi providers. Check
  `pi --list-models` and specify the provider and model. For Claude, the
  provider must be configured for the required account.

If the model or account is unavailable or unconfirmed, report the gap.
Never fall back to the session default.

## Spawn and Manage

Call `subagent_spawn` with a complete `prompt`, short `name`, chosen `harness` and `model`, and optional `working_dir` and `reasoning_effort`. At most four subagents run concurrently.

- `subagent_check({ id })`: peek without blocking.
- `subagent_list()`: list all runs.
- `subagent_wait({ ids })`: block only when results are required to proceed.
- `subagent_cancel({ ids })`: stop runs while preserving partial transcripts.
- `/subagents`: inspect or take over a run interactively.

Results return automatically. After spawning, continue useful parent work instead of immediately waiting.
