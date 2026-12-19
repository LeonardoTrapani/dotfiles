---
name: ownership
description: Use for /ownership or when `orchestrate` passes `ownership`, which ends at a ready PR, or `ownership` full, which also merges it.
---

In the T3 main thread, go through `orchestrate` first.

1. Run `implement`.
2. Run `review`.
3. Run `verify` on the head that includes the review fixes.
4. Open the PR ready for review with `pr`. Unless full, stop here: the user merges.
5. **Full:** run `babysit`, then merge.
