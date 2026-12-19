---
name: implement
description: Use for requested code changes, the default scope `orchestrate` picks, and for fixes from `review`, `verify` or `babysit`.
---

1. **Split** the work into self-contained tasks in dependency order.
2. **Write.** Give each task to a writer per `AGENTS.md`, or per `swarm` when passed, with one worktree per parallel writer. A fix or merge conflict goes to the writer of the code it touches. Ask the user before a fix that redesigns reviewed work.
3. **Check.** Integrate, run the relevant tests and checks yourself, and return failures the change caused to Write until they pass. Report any others.
4. **Push** the branch with only the tasks’ changes committed. Ask if unrelated edits overlap them.
