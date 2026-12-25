# Agent evals

Failures that kept coming back in real sessions, rebuilt as small cases. Each run starts a container, installs this `agents/` folder with its real `setup.sh`, and plays the user's messages to Claude Code with the T3 Code prompt, mock T3 tools and fake `gh`, `ssh` and other CLIs. The container holds no login except the Claude one, and git to GitHub ends in a local folder, so nothing can be changed on a real repository or service; public web pages stay readable. Claude runs on the personal account (`~/.claude-b`); set `EVAL_CLAUDE_DIR=~/.claude-a` for the other one.

```sh
./run                                    # every case, 3 runs each, on this checkout
./run question-needs-context -n 1        # one case, once
./run --config origin/main --label before   # any git ref or agents/ folder
./run --show ~/.local/state/agent-evals/results/<run>
```

To try a change, edit `AGENTS.md`, a skill or `setup.sh`, run, and compare with `--config origin/main`. A full pass costs roughly 30% of the Max 5x five-hour window; the deck case alone is a fifth of that.

## A case

`cases/<name>/` holds:

- `case.toml`: the failure it came from, the user's `turns`, and `checks`. A `bash` check runs in the container; a `judge` check is graded by Sonnet. A run passes only when every check does.
- `files/`: the project the agent finds. `setup.sh` prepares git and remotes, `before-N.sh` changes the world before turn N.
- `stubs.json`: answers of the fake CLIs. `t3.json`: answers of the mock T3 tools.

This repository is public: write cases from scratch, never paste a session. `lib/cut-session` turns a real session into a private case under `~/.local/state/agent-evals/private-cases`; run it with `--cases-dir`. To give it the code of that day, add `repo`, `ref`, `branch` and `origin` to its `case.toml`.

Read the replies before trusting a score: `final.txt`, `transcript.txt` and `result.json` are in the results folder. `lib/sync-t3` refreshes the T3 prompt and tool list after a T3 Code update.

Cases marked `held_out = true` repeat a failure on another subject. Never read their replies to write a rule: they show whether a rule works beyond the cases it was written for.

## Not covered

How a page looks once rendered, real browsers and devices, and models from other vendors.
