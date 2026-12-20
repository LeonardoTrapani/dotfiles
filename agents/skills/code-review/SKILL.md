---
name: code-review
description: Use when the user asks to review a branch, PR or work in progress, and for the one review in `ownership`.
---

An adversary tries to break a change. A finding survives only when a run proves it.

## Frame

The scope is what the user names. Otherwise it is the branch diff from its merge base with the base branch, through the working tree. State the intent from the user's message, the commits and the PR description. Ask the user when the intent is unclear.

## Review

The reviewer is Gemini Neon via Antigravity at high effort by default. It always comes from a different vendor than the writer, so it is Opus when Gemini wrote the code. When several vendors wrote it, review each part accordingly.

Start one fresh high-effort reviewer in its own worktree, with the scope's uncommitted changes copied in. Give it the scope, the intent and this brief. If it is unavailable, ask the user for another vendor.

The brief:

> Break this change. Prove each finding with a run against the real code, such as a failing test, a repro script, or command output that shows the wrong behavior. For a design or plan, run a prototype or probe the current tree. Keep repros in your own worktree. Report each finding with a title, the exact command, the output it printed, and the output the intent requires. Leave out anything you did not run. That covers style, naming, structure, and risks that need a future change to matter. No findings is a valid result.

## Verify

Rerun each finding's command in the reviewer's worktree. Keep a finding when the output shows the failure and the failure breaks the intent. Drop the rest. Merge findings that share a root cause.

## Output

- **Intent**: the restatement.
- **Findings**: for each verified finding, the command, its output and how it breaks the intent. Say "no verified findings" when none survive.
- **Dropped**: the count of dropped findings and why.

Report the findings without applying fixes, unless `ownership` is running.
