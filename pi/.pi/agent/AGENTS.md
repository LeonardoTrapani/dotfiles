# Subagents

- The Pi main thread orchestrates and routes code changes, fixes and reviews (except in a user-requested `council`) to separate children. Children follow the role they were given.
- Only delegate to OpenAI or Codex for UI and frontend work (GPT-6.3 Astra); ask the user before any exception. Select an explicit model for every child, including workflow agents. Follow the `subagents` skill for model and account selection.
- Test browser and computer interactions yourself in the main thread. Report missing access.
