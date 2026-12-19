# UI

Drive the web with your own headless browser, such as Playwright.

## Exercise

- Use every control the change reaches: tap, drag, hold, swipe, type, scroll, leave and return, cold open, reload, deep-link reload, a failed first request, keyboard alone on the web.
- Use the repository’s sizes, resizing between desktop and phone widths mid-flow.
- On iPhone, use both appearances, Increase Contrast, Reduce Motion, the largest text and VoiceOver reading each chart’s values. A held drag never reloads, the keyboard closes on a tap away and launch never flashes an old screen.
- Enter worst cases through the data the app reads: long labels, empty, one row, about 1,000 rows that scroll without a stall, a failed read, non-round numbers, and truncating rows with actions hidden and shown.
- Look for duplicates, clipping, overflow, false or missing loading, empty and error states, control edges, focus rings and chart marks under 3:1, a light widget in the dark theme, a reload that loses the range, filter or tab, and red and green a colour-blind eye can’t tell apart.

## Capture

- On the web, run [page-audit.js](page-audit.js)’s `auditPage()` on each capture.
- Screenshot every route reached at every size on base and head (`npx playwright screenshot`), diff each pair with ImageMagick’s `compare` and look at every tile that differs.
- Record web journeys through their outcome with the headless browser’s own video, such as Playwright’s `recordVideo`. For desktop apps and finishing the clip, follow [video.md](../../environment/references/video.md).
