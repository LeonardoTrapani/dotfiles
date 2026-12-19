---
name: babysit
description: Use to keep an open PR green and current until merge, under `ownership` full.
---

1. **Hand over** the PR URL and head SHA to the main thread to watch.
2. **Rebase** when behind and push with `--force-with-lease`.
3. **Triage.** Verify each CI failure and comment. Send real ones through `implement` and explain declines in a reply.
4. **Repeat** until green and current, handing over the new head SHA after each push.
