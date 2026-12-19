---
name: pr
description: Use when creating or updating a PR or MR, including its title and description.
---

Describe the user-visible outcome on the current head. Keep the title concise. Skip implementation history and generic caveats. Use the repository template when present, preserving required sections and checking only completed items. Otherwise use this structure.

## Summary

Explain the problem and change in one or two sentences. Show the smallest useful diagram, table or diff beside the claim.

## Evidence

Show `verify`’s proof as Before and After, running `verify` when there is none. Identify the builds. Mocks cannot prove the result. If blocked, state the gap and show what you verified.

Inspect captures for private data, upload to the review host and embed under the matching result. Put GitHub video URLs on their own lines.

## Merge Danger

Give **Door** (one-way or two-way) and **Blast Radius** (one word). Explain irreversible effects, realistic risks and any manual steps. Put required migrations or cutover instructions before this section.

## Publishing

Verify the push remote, target and reviewed commits. Use `environment` for access. In T3 use PR tools. Elsewhere use `gh` or `glab` with the correct host and repo. Update the branch’s existing request or open one. Refresh the title and body when pushes change their claims. Preserve literal Markdown and review results. End with the model and harness.

Link the request in T3. Read back the published title and body, check hosted images and play videos. Return the URL.
