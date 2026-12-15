# Subagents

- Only delegate to OpenAI or Codex for UI and frontend work (GPT-6.3 Astra). Never use OpenAI or Codex for other child tasks or reviews. Select an explicit model for every child, including workflow agents. Follow the `subagents` skill for model and account selection.
- Test browser and computer interactions yourself in the main thread. Report missing access.
