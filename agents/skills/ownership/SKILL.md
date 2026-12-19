---
name: ownership
description: Use for /ownership or when `orchestrate` passes `ownership`, which ends at a ready PR, or `ownership` full, which also babysits and merges it.
---

1. **Implement.** Run `implement`, with `verify` between its Integrate and Review steps, so the reviewer sees the proof.
2. **Publish.** Open the PR ready for review with `pr` and verify’s proof.
3. **Stop** under `ownership`: the user merges.
4. **Merge** under `ownership` full: run `babysit`, then merge once CI is green, the branch is current and no verified comment is open.
