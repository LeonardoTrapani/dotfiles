---
name: catch-up
description: Trigger this if the user says “catch up” or “catch me up”.
---

# Catch up

Get the user back into an old thread with little effort, or clear it out if the
work is no longer needed.

“Catch up” lets you rebase this thread's own branch and push it with
`--force-with-lease`. Closing a PR or issue, commenting on someone else's,
stopping processes and settling the thread wait for the user's yes. Never merge,
and never close a teammate's PR.

## 1. Check whether the work is still needed

Fetch `origin`, then check the live PR and the current default branch:

- Was our PR already merged or closed?
- Does the problem still exist on the default branch, or was it fixed, removed
  or made obsolete?
- Is a teammate further along, with a merged fix or a more complete open PR?
- Does it still deserve the user's attention?

**Drop** only on clear evidence. When it is borderline, **continue**.

## 2a. Drop

Change nothing yet. Say in plain words why the work is no longer needed, with
the link that proves it, then list what you would do and ask for one yes:

1. **Close** this thread's open PRs and the obsolete issues we opened, each with
   a one-line reason. When a teammate's open PR replaces ours, leave the shared
   issue open for theirs to close.
2. **Tell the teammate** on their open PR that ours (linked) was closed in favor
   of it, and to tell the user if it won't merge. Show the text, which says an
   agent wrote it for the user.
3. **Clean up** what this thread started: servers, watchers, tunnels, temporary
   databases and branches. Name each by its recorded handle, never by port,
   process name or pattern. Leave shared data and uncommitted files alone.
4. **Settle** the thread.

After the yes, do them in that order. In T3 Code, unwatch the PR before closing
it, and settle last with `t3_thread_organize`, only if everything else worked.
Report what failed.

## 2b. Continue

1. **Update the branch.** Read what changed on the base since the branch split:
   a clean rebase does not prove the code still fits.
   - If it no longer fits, don't push. Name the smallest rewrite in the summary.
   - If it fits, rebase on the fresh base, in a separate worktree when this one
     has uncommitted edits. Check the result with `git range-diff`, run the
     checks for the touched area, and push with `--force-with-lease` against the
     old head SHA.
   - With no PR yet, rebase only a clean local branch and don't push.
2. **Summarize** so the user can read it in 15 seconds, with no commit log:
   - **What this is:** the problem and why it still matters, in one sentence.
   - **Where it stands:** the PR link, what is built, what the update changed,
     and the current checks and reviews.
   - **What's left:** one to three real blockers or tasks.
   - **Next step:** one action or one decision, recommendation first.
