---
name: retro
description: "Conduct a retrospective on a coding session."
disable-model-invocation: true
---

Suggest improvements to the agent's **environment** that would have made this session go better. Default to the current session. My sessions are T3 threads in `~/.t3/userdata/statev2.sqlite` (read-only); only rows of `orchestration_v2_projection_messages` with `json_extract(payload_json, '$.createdBy') = 'user'` are what I typed.

Look for mistakes, slow searches, expensive tool calls and information the agent could not reach. Present the candidates by severity, each with its evidence from the session and the smallest fix:

- **A check** for anything mechanical: lint rule, type, test, hook or CI job. Read the repo's own check command first. A check that exists but is unwired or broken is the finding, and so is a repo with no hook or CI at all.
- **`CODING_STANDARDS.md`** for judgement calls no check can make. Reviewers read it, writers don't.
- **A pointer, tool or access** when the agent could not find or reach something.
- **A deletion** when an instruction did not change what the agent did, or held the model back.

Instructions for agents: say each thing in one place, cut every sentence that does not change behaviour, state the goal rather than the steps, and keep only what the agent cannot find by looking.
