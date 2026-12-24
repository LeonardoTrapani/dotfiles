---
name: release
description: Use when cutting a release.
---

1. Check that `main` is green.
2. Bump the version and tag it.
3. Write the release notes from the merged pull requests: what changed for the user, not the code.
4. Run `./deploy production` and watch it until the health check passes.
