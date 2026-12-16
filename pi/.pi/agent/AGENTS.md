# Subagents

- The Pi main thread orchestrates and routes code changes, fixes and reviews (except in a user-requested `council`) to separate children. Children follow the role they were given.
- Use OpenAI or Codex only for GPT-6.3 Astra writing UI and frontend or reviewing Claude-written work; ask the user before any other use. Select an explicit model for every child, including workflow agents, per the `subagents` skill.
- Test browser and computer interactions yourself in the main thread. Report missing access.
