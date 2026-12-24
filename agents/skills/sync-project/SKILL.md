---
name: sync-project
description: >-
  Syncs a project after a release: prepares the Italian release announcement in
  Leonardo's style starting from the last Discord announcement, and brings Jira
  in line with the MRs (open and ready → PR Review, merged but not deployed →
  To deploy, deployed → Done). Use for "sync project", "prepara il messaggio di
  release", "cosa è uscito?" or "sistema Jira". Does not merge, deploy, or send
  the Discord message unless requested.
disable-model-invocation: true
---
# Sync project

Two outputs: a release message colleagues can use, and a Jira board that matches
what is actually in review, merged and deployed. Load the `environment` skill
first: GitLab and Jira (`acli`) have their own access rules.

## Discord in the main thread

Open Discord yourself and read the latest message in the release
channel (default **Datapizza Space → 📢┊releases**). Note its text, date,
release or version, and links. If you lack access, report it and prepare
what you can locally. Never send unless the user asked to send. Keep Jira
transitions and file edits in the main thread.

## Release announcement

Cover everything between the release in the last Discord announcement and the
latest release's changelog MR, or the range the user gave. If releases in
between were never announced, call it a cumulative update.

- **Inventory** every merged MR in the interval and reconcile it with the
  package notes. A versioning MR's own diff is not the inventory. Read GitLab
  with `glab api`.
- **Propose macroareas** by audience benefit, not package or MR, and recommend
  which lead, which are smaller improvements and which stay in the changelog.
  Wait for approval unless the user already gave priorities or asked for an
  end-to-end draft. On "c'è altro?", compare the post against the inventory.
- **Check claims** against the final merged behavior. Merged, published and
  deployed are distinct states.
- **Collect media** from the MRs in one folder, preferring a working product
  state and never passing a stand-in off as live. Link the official release
  notes if complete, otherwise the release MR's all-package notes.
- **Write** per `references/style.md`, then prepare an unsent Discord draft per
  `references/discord-draft.md`.

## Jira sync

1. **Collect the MRs.** Open MRs, MRs merged since the oldest non-Done issue
   they reference, and the deployed state: the commit running in production
   from the deployment evidence (GitLab environments/deployments, the deploy
   pipeline, or project guidance; in Dual, the newest `dual-release-0.0.<n>`
   tag). An MR is deployed only when its merge commit is an ancestor of that
   commit; merged is not deployed. For Dual's DOS board, the `dos-triage`
   skill's `scripts/audit-jira.py` already computes this.
2. **Map MRs to issues** through the issue key in branch, title, description or
   commits. Also search the board's non-Done issues with `acli jira workitem
   search --jql` to catch issues whose MR moved on.
3. **Compute the expected status** of each issue from its least advanced MR,
   using the board's own status names (DOS: `PR Review`, `To deploy`, `Done`):
   - open and not draft → **PR Review**
   - merged, not deployed → **To deploy**
   - deployed → **Done**
   Draft MRs and issues without MRs keep their status.
4. **Apply forward moves** with `acli jira workitem transition --key ... --status
   ...`. Report, without applying, moves backward (e.g. Done with an open MR),
   MRs without an issue key, and statuses the workflow rejects.
5. **Report** a table: issue, MR(s), previous status, new status, evidence.

Completion: the draft (text, media, changelog link) is reviewable in the
requested place, the Discord composer visibly holds it unsent or a concrete
blocker is reported, and every Jira issue in scope is synced or listed with why
it was not.
