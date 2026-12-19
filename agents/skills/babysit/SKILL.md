---
name: babysit
description: Use to keep an open PR green and current, as `ownership` full does before merging.
---

Repeat after every push until CI is green, the branch is current and every comment is fixed or answered:

1. **Watch** the PR. A delegated orchestrator hands its URL and head SHA to the main thread instead.
2. **Rebase** when behind, sending conflicts through `implement`, and push with `--force-with-lease`.
3. **Triage.** Confirm each CI failure and comment is real, then send it through `implement` and rerun the `verify` flows it affects. Explain declines in a reply.
