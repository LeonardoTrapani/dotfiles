---
name: verify
description: Use to exercise a change for real and save proof for `pr` across web UI, API, CLI, jobs, data, iPhone and Mac apps.
---

Run under the orchestrator. Drive the web with your own headless browser, such as Playwright. Where you cannot drive an iPhone or the Mac, report that gap.

## Steps

1. **Fresh head.** Confirm the served build is the head commit.
2. **Walk** once, exhaustively.
   - Use every control the change reaches the way the user would: tap, drag, hold, swipe, type, scroll, leave and return, cold open, reload, deep-link reload, a failed first request, keyboard alone on the web.
   - Use the repository’s sizes, resizing between desktop and phone widths mid-flow. On iPhone, use both appearances, Increase Contrast, Reduce Motion, the largest text and VoiceOver reading each chart’s values; a held drag never reloads, the keyboard closes on a tap away and launch never flashes an old screen.
   - Enter worst cases through the data the app reads: long labels, empty, one row, about 1,000 rows that scroll without a stall, a failed read, non-round numbers, least-privileged access, and truncating rows with actions hidden and shown.
   - Look for duplicates, clipping, overflow, false or missing loading, empty and error states, control edges, focus rings and chart marks under 3:1, a light widget in the dark theme, a reload that loses the range, filter or tab, and red and green a colour-blind eye can’t tell apart.
   - For APIs, CLIs, jobs and data, keep real requests and responses, commands with output and exit codes, the job’s effects, and the data before and after. Add a failing-then-passing case where it fits.
3. **Capture.**
   - Take before on the target branch and after on the head, on the same real input.
   - On the web, run [page-audit.js](references/page-audit.js)’s `auditPage()` on each capture.
   - Screenshot every route reached at every size on base and head (`npx playwright screenshot`), diff each pair with ImageMagick’s `compare` and look at every tile that differs.
   - Record web journeys through their outcome with the headless browser’s own video, such as Playwright’s `recordVideo`. For desktop apps and finishing the clip, follow [video.md](../environment/references/video.md).
4. **Report.** Save captures, recordings and outputs in one folder. Report its path, the head SHA, what each item proves and any gaps.
5. **Fix.** Send bugs to the responsible writer. After any later fix, rerun the affected flows.
