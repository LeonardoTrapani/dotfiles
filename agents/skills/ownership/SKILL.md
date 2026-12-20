---
name: ownership
description: Trigger this if the user says “own it”, “have ownership” or “take ownership”, with “full” to also merge.
---

In the main thread, run `orchestrate` first.

1. Finish and push the change.
2. Run `code-review` once then fix and push what it proves.
3. Run `verify` on the head with those fixes.
4. Open the PR ready for review with `pr`. Unless full, stop here: the user merges.
5. **Full:** run `babysit`, then merge.
