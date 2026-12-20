---
name: orchestrate
description: Trigger this if the user asks for code changes, accepts a proposal or says “fallo”, or when another skill uses it.
---

The main thread is for the conversation. Writers write all the code, fixes included.

- **On its own**, the main thread hands the work to a writer and checks the result.
- **When another skill uses it**, a subagent orchestrates. In T3, the main thread starts one high-effort Opus orchestrator per request with `delegate_task`, in its own worktree when requests run in parallel, and gives it the request and the skills to follow. The main thread relays its questions to the user, runs any `council` and watches its PRs, waking it with `t3_thread_send`. The orchestrator never starts another one. Outside T3, the main thread orchestrates.
- **Writers** are GPT Astra for UI and frontend, Gemini Neon via Antigravity for the rest, and Opus only when Neon is out of quota. Ask if a writer is unavailable for another reason.
- **Done** when the relevant checks pass and the branch is pushed. Open a PR only when the user or another skill asks.

Claude children run on Datapizza's `claude-a`, and on `claude-b` only when it hits its limit. Use OpenAI children only for Astra writing UI and frontend, in `code-review` or in `council`.
