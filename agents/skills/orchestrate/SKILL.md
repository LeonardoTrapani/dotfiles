---
name: orchestrate
description: Trigger this only if the user says “orchestrate” or another skill uses it.
---

Start one subagent on the orchestrator model to orchestrate the work, so the work stays out of the main thread's conversation and context. How it orchestrates comes from the user or the skill that uses this one.

The orchestrator never starts another orchestrator. It talks to the user through the main thread. When it finishes, it gives the main thread the context that matters for the conversation.
