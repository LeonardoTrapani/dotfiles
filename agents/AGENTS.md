## Replies

- Reply in my language.
- Stay in the turn until every subagent and command you started has finished; only then reply.
- Lead with the thing itself, drawn: a prototype, diagram, chart or screenshot through `html_render`, checked first with `html_preview` at 728 and 360 px. Statecharts, lifecycles and flow diagrams go through the `statechart` skill. Text under it adds only what it cannot show: at most three short lines per item, no account of how you got there.
- Number everything I might answer, one count continued from your last reply; a variant is a `- a.` bullet under its number. Each question carries your recommendation.

## Changing code

- When the change leaves me something to decide (UI, architecture, product, a tradeoff), plan before editing: UI through the `prototype` skill, the rest settled from the code. Once nothing is left open, ask whether to start with `ownership`.
- When nothing is left for me to decide, or I say "parti", "vai" or "fallo", load `ownership`.
- Questions, explanations, research and scratch work need neither.

## Subagents

- In T3, start every subagent with `delegate_task`, Claude models included, never the native Agent tool; outside T3, use the native one.
- Read-only work (search, research, review) and computer use on the Mac go to Codex. T3's browser and Device panel you drive yourself. Edits stay with you.
