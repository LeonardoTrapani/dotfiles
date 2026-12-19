---
name: implement
description: Use as the orchestrator for requested code changes, the default scope `orchestrate` passes.
---

1. **Split** the work into self-contained tasks in dependency order.
2. **Write.** Give the tasks to writers per `AGENTS.md`, or per `swarm` when passed, one worktree per parallel writer. Ask each for the tests and checks it ran, with output.
3. **Integrate** and get the relevant tests and checks passing. Send failures to the responsible writer. Commit only the tasks’ files, keeping unrelated edits out and asking if they overlap.
4. **Review** with `review`, committing its fixes as new commits.
5. **Push** the branch. Publishing a PR belongs to `ownership`.
