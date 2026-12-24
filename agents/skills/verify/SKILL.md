---
name: verify
description: Use to exercise a change for real and save proof for `pr`, across UI, API, CLI, jobs and data.
---

Run the head commit and use everything the change reaches the way its user would. Try to break it: failures, empty and huge inputs, least-privileged access.

For UI, cover desktop and phone sizes, both themes, keyboard alone, and on iPhone the largest text and VoiceOver. Easy to miss:

- a reload that loses the range, filter or tab, a held drag that reloads, a launch that flashes an old screen
- a light widget in the dark theme, contrast under 3:1, red and green a colour-blind eye can’t tell apart
- long labels, about 1,000 rows, truncated rows with their actions shown
- screens that were not meant to change: diff base and head captures
- on the web, whatever [page-audit.js](references/page-audit.js)’s `auditPage()` reports

Save proof in one folder: before on the target branch and after on the head, from the same real input. Record journeys per [video.md](../environment/references/video.md). Publishing it is `pr`'s job. After a fix, redo the affected flows and their proof.

Report the folder, the head SHA, what each item proves and what you could not check.
