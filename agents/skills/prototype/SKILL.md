---
name: prototype
description: Use before writing UI code when a request involves a UI choice, or when the user asks for a prototype or mock.
---

A prototype or mock is throwaway HTML of the UI before it is built, drawn as cards on [prototype.html](references/prototype.html).

- **Cards.** Copy the template to the scratchpad once per thread and edit only below `<!-- CARDS -->`, plus `APP_CSS`'s tokens to match a repository other than Dual: one card per decision, `FIRST` the thread's next free number; an open card is carried over whole and edited in place each round.
- **Today** is a screenshot of the running app at the state that shows the problem, its fault marked; a new screen has none. Draw it as a crop only when the app can't run.
- **Versions.** Two or three very different ways to do the job, one rethinking the whole screen or flow, a better idea than the user's among them. Same real data and width in each; mark the difference with `add`, `chg`, `del`, `tap` and dim the rest with `ctx`. A flow is `rows`, one per step.
- **Pick.** Every card carries your `pick`; advisors who chose a version go in `by`.
- **Show** it with `html_render` (load it with ToolSearch), checked first with `html_preview` at 728 and 360 px, fixing every console warning.
- **Change nothing** until the user approves in their own words.
