---
name: orchestrate
description: Use when the user asks for work or accepts a proposal, including “fallo”, “swarm [N]”, “own it [full]” and “ownership [full]”.
---

1. **Pick the scope**, where the work stops: `ownership` for “own it” or “ownership”, full if they say so, otherwise `implement`.
2. **Pick the method**, how `implement` writes: `swarm` with any N if they ask for one, otherwise the default writers.
3. **Run** the scope yourself. In T3, hand a swarm or any ownership to one high-effort orchestrator with `delegate_task` instead, in its own worktree when requests run in parallel. Give it the request, scope and method, and tell it to run that scope itself and send you every user question, `council` request and PR to watch.
4. **Serve that orchestrator.** Handle what it sends, waking it with `t3_thread_send` on answers, CI results and comments.
