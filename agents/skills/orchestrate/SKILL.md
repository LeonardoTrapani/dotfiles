---
name: orchestrate
description: Trigger this if the user asks for code changes, accepts a proposal or says “fallo”, or when another skill uses it.
---

The main thread is for the conversation. A subagent orchestrates the work, and writers write the code.

- **Main thread.** In T3, start one high-effort Opus orchestrator per request with `delegate_task`, in its own worktree when requests run in parallel. Give it the request and the skills to follow. Relay its questions to the user, run any `council` and watch its PRs, waking it with `t3_thread_send`. Outside T3, orchestrate yourself.
- **Orchestrator.** Run the work yourself, without starting another orchestrator. Writers do all the code, fixes included: GPT Astra for UI and frontend, Gemini Neon via Antigravity for the rest, and Opus only when Neon is out of quota. Ask if a writer is unavailable for another reason.
- **Done** when the relevant checks pass and the branch is pushed. Open a PR only when the user or another skill asks.

Claude children run on Datapizza's `claude-a`, and on `claude-b` only when it hits its limit. Use OpenAI children only for Astra writing UI and frontend, in `code-review` or in `council`.
