---
name: statechart
description: Draw interactive Harel statecharts and Mermaid diagrams (lifecycles, workflows, playbooks, protocols, architecture flows) via Pele and T3 html_render, with clickable states, clickable transitions, detail cards, and variant tabs. Use whenever drawing a statechart, state machine, lifecycle, or flow diagram, or when verifying state spaces with TLA+.
---

# Statechart

Render real Mermaid diagrams (`stateDiagram-v2`, `flowchart`, `sequenceDiagram`) into an interactive, T3-themed SVG viewer using `pele@1.9.0` and show them with `html_render`.

## Steps

1. **Write a spec JSON in scratch** (never in the repo), modeled on [`references/template.json`](references/template.json):
   - `title`: short diagram title.
   - `mermaid`: valid Mermaid source. For statecharts use `stateDiagram-v2` with real Harel notation: `[*]` initial/final pseudostates, `state Name { ... }` composite states, `--` orthogonal parallel regions, `state route <<choice>>` guarded branches, and semantic classes (`blue` active, `teal` success/terminal, `orange` parallel/optional, `purple` secondary, `breaks` error/erasure, `mayBreak` warning, `bugPath` counterexample).
   - `initial`: optional state or `edge:<label>` id highlighted on load with its detail card closed.
   - `items`: map keyed by node/cluster id (e.g. `"GraceWindow"`) or transition label (`"edge:after(48h)"`, `"edge:[altro]"`). Each item carries `title`, `badge`, `summary`, optional `meta` (`[[label, value], ...]`), optional `variants` (`[{ tab, subject?, body?, code? }]`), and optional `next` (`[[targetId, label], ...]`). Inline `` `code` `` and `**bold**` work in `summary` and `meta`.
2. **Compile to standalone HTML:**
   ```sh
   node <skill dir>/scripts/render.mjs <scratch>/spec.json <scratch>/out.html
   ```
   (`render.mjs` also accepts a raw `.mmd` file if no inspector metadata is needed. On first run it installs `pele@1.9.0` once into `~/.cache/statechart-pele`.)
3. **Verify at both widths** with `html_preview` at `728` and `360` px. Inspect the screenshots: zero clipped labels, zero console errors, all transitions legible. If a wide graph looks cramped, switch `direction TB` or split labels across lines.
4. **Show inline** with `html_render` using the path and `contentHeight` from `html_preview`. Keep text under it to what the diagram does not already say.

## Formal verification (optional)

When asked to formally check invariants, race conditions, or deadlocks before drawing, read [`references/tla-verify.md`](references/tla-verify.md) and pass the TLC-generated `.mmd` straight into `render.mjs`.
