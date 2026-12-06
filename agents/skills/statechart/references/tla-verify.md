# Formal TLA+ / TLC Verification

Use when verifying concurrency, race conditions, idempotency, or invariants (e.g. Durable Object 2PC, Playbooks, retries) before implementing.

## Steps

1. Write a bounded TLA+ spec (`Spec.tla` + `Spec.cfg`) in a scratch folder outside the repo, modeling small domains (2 actors, 2–3 retries) so TLC explores the full state space in seconds.
2. Run TLC (via `tla2tools.jar` / `mise` Java + TLC) with `-dump dot states.dot` and check all invariants and liveness properties.
3. Convert the bounded state graph into Mermaid `stateDiagram-v2` (labeling states with operator-facing names rather than raw variable dumps):
   - Mark states violating an invariant with `class sN breaks`.
   - Mark states on the shortest counterexample path with `class sN bugPath`.
   - Mark liveness cycles with `class sN repeats`.
   - Group normal states with `blue`, `teal`, `orange`, or `purple`.
4. Render the resulting `.mmd` (or JSON spec wrapping it with counterexample trace notes in `items`) using `<skill dir>/scripts/render.mjs` and display via `html_preview` (728 & 360 px) → `html_render`.
