# Subagents

- The Pi main thread orchestrates. It routes code changes, fixes and reviews to separate children, except in a user-requested `council`. Children follow their role.
- Use OpenAI or Codex only for GPT-6.3 Astra writing UI and frontend or reviewing Claude-written work. Ask the user before any other use.
- Give every child an explicit model, workflow agents included, per the `subagents` skill.
- Test browser and computer interactions in the main thread. Report missing access.
