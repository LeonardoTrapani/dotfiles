# Videos

Make every explainer or narrated video with [Psychopomp](https://github.com/kitlangton/psychopomp),
checked out at `~/dev/psychopomp`. Pull it first, then work inside it and follow
its `psychopomp` and `explainer-motion` skills in `.agents/skills`. It needs a
recent Rust toolchain, the GPU, FFmpeg with `libx264` and Bun. `cargo` lives in
`~/.cargo/bin`, which agent shells may not have on `PATH`.

Render on the Mac. `dev-vps` has no GPU: a CPU render of a few minutes of film
takes over an hour. From `dev-vps`, hand the render to a thread on the Mac; when
the Mac is unreachable, say so and wait for it rather than render on `dev-vps`.

## Narration

Voice narration with ElevenLabs. Find the API key in 1Password: list the API
credentials in the Personal vault, pick the ElevenLabs one, and read its
`credential` field in the same command that uses it:

```sh
op item list --categories "API Credential" --vault Personal
ELEVENLABS_API_KEY="$(op read 'op://Personal/<item>/credential')" \
  bun scripts/narrate.ts scenes/<name>/narration/script.json
```

The same prefix works for `cargo run -p <crate>` when the Scene Program declares
its narration with `psychopomp-media`. Draft with `--draft` or
`PSYCHOPOMP_MEDIA=draft` until the script is settled, and check the cost with
`PSYCHOPOMP_MEDIA=plan` before generating. If 1Password is unavailable, ship the
draft voice and say so.

## Recordings

A proof video shows the real implementation, not an animation of it.

Record a web or Device panel flow yourself in one turn: `preview_recording_start`,
then `preview_evaluate` with the text of [journey-target.js](journey-target.js),
[journey-pointer.js](journey-pointer.js), [journey-step.js](journey-step.js) and
[journey.js](journey.js), in that order, plus `play(task, [...steps])`, then
`preview_recording_stop`. Steps:

- `'Name'` or `{click: 'Name'}` clicks the visible element with that accessible name, or a CSS selector (containing #, ., [, : or >).
- `{type, into}` types into a field, which must keep the text; `{press}` presses a key.
- `{drag: 'Name', by: [dx, dy]}` presses a mouse on the target, a range at its thumb, and lets go that many CSS pixels away; `{swipe: 'up', on: 'Name'}` runs a finger across the middle of the target, or of the page without `on`, up, down, left or right; `{hold: 'Name', ms: 800}` presses the target that long. None sends a click.
- `{see}` waits for text the step brings, never a timer; `{say}` is a caption alone. A click or hold passes only if the address or a part of the page that was still changes, a drag or hold also if the target's value or `aria-valuenow` changes, a swipe if what it crosses scrolls, a key if focus moves; on a page that changes on its own, such as one with a clock, a click passes only through a new address or a `see` in it: `{click: 'Rename', see: 'New name'}`.
- Any step takes a `label` naming the action and field, never typed or private text, and `add` or `chg`, a name or selector that must be on the page once it has run.

The first failed step ends the run. The recording comes framed and captioned: trim
the lead before the first step and publish it as it is.

Delegate a desktop app's capture to a Codex subagent with computer use in a fresh
isolated session. Give it the app or preview URL, the input-to-outcome journey to demonstrate,
representative data, viewport and theme, and the evidence you need. Follow the
repository's capture requirements.

Ask the subagent to capture the real interaction and export the clip. Completion
means it has opened the exported file, checked that the meaningful input and
expected result are visible, and returned the local artifact path with what the
recording proves and any limitations.

Bring a subagent's clip into a Psychopomp scene as footage (see `scenes/footage`) and add
the framing around it: captions, callouts, narration. Keep the captured
interaction uncut so it still proves the claim.

Review the rendered video before publishing it under its claim in the PR. If the
subagent cannot record or export, report the missing capability and provide the
strongest available evidence without claiming a recording was made.
