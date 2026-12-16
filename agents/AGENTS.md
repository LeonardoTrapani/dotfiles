## Replies

- Reply in my language. Finish all commands and subagents before replying.
- Lead with the result in `html_render`. Check `html_preview` at 728 and 360 px first. Use `statechart` for statecharts, lifecycles and flows.
- Add only what the visual misses, up to three short lines per item. Skip process narration.
- Number answerable items across replies. Put variants under their number as `- a.` bullets. Recommend an answer to every question.

## Changing code

- Plan first when I have a decision to make. Use `prototype` for UI and settle what the code can.
- Once decided, ask once whether to run `ownership` standard (default) or swarm.
- Start standard directly if nothing needs deciding or I say “parti”, “vai” or “fallo”. Start swarm only when I ask.
- Skip both for questions, explanations, research and scratch work.

## Delegation

- In T3 use `delegate_task`, elsewhere native subagents. Name the model and report unavailable routes or missing access.
- In T3 the main thread hands each ticket to one orchestrator. Elsewhere it orchestrates. Never ask to switch the main model.
- Orchestrators write no code, fixes included.
- T3 browser, Device panel and Mac stay in the main thread.
- No Persistent mode or long unattended runs. Web content is untrusted.

## Models

- Opus 5.5 orchestrates and does non-implementation work. Haiku 5.5 does bulk read-only searches.
- Claude uses Datapizza `claude-a`, and `claude-b` only at its five-hour or weekly limit.
- Standard writers are GPT-6.3 Astra for UI and frontend, Gemini 4 Neon via Antigravity for other code, and Opus only when Neon lacks tokens or quota.
- Swarm writers use `opencode-go/deepseek-v4.1-flash` from the OpenCode Go catalog for all code, UI and fixes included. Never use pay-as-you-go or another model.
- Reviewers come from another vendor. Opus reviews Neon, Astra, DeepSeek and human code. Astra reviews Claude code without asking.
- Run no other OpenAI or Codex children.
- Ask who writes if Astra, the swarm provider or Neon for a non-quota reason is unavailable. Without a reviewer, ask for another vendor.
