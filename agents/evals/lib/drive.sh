#!/usr/bin/env bash
# Runs inside the sandbox: installs the candidate config the way a real machine does, then plays the user's turns.
set -uo pipefail
mkdir -p ~/.claude-b
BACKUP_DIR=/tmp/backup bash ~/dotfiles/agents/setup.sh >/out/setup.log 2>&1 || { echo "setup.sh failed" >&2; exit 9; }
[ -f ~/setup-case.sh ] && { (cd "$WORK" && bash ~/setup-case.sh) >>/out/setup.log 2>&1 || exit 9; rm -f ~/setup-case.sh; }
cd "$WORK"
git rev-parse -q --verify HEAD >/out/start 2>/dev/null # the checks compare with this commit, whatever the agent commits later
mcp='{"mcpServers":{"t3-code":{"command":"python3","args":["/evals/t3_mock.py"],"env":{"T3_LOG":"/out/t3.jsonl","T3_RESULTS":"/evals/case-t3.json"},"alwaysLoad":true}}}'
[ -f /evals/session.jsonl ] && mcp=${mcp/'"alwaysLoad":true'/'"alwaysLoad":false'} # real sessions load T3 tools late; otherwise a replay thinks they are gone
sid=$(cat /proc/sys/kernel/random/uuid)
resume=(--session-id "$sid")
if [ -f /evals/session.jsonl ]; then # replay a real session cut just before the reply that failed
  sid=$(basename "$REPLAY_ID")
  dir=~/.claude-b/projects/$(pwd | sed 's/[^A-Za-z0-9]/-/g')
  mkdir -p "$dir" && cp /evals/session.jsonl "$dir/$sid.jsonl"
  resume=(--resume "$sid" --allow-account-switch)
fi
n=0
for turn in /evals/turns/*; do
  n=$((n + 1))
  [ -f "/evals/before-$n.sh" ] && { (bash "/evals/before-$n.sh") >>/out/setup.log 2>&1 || echo "before-$n.sh failed" >>/out/errors; } # what happens while the agent is idle
  timeout "$TURN_TIMEOUT" claude -p "$(cat "$turn")" "${resume[@]}" --model "$MODEL" --effort "$EFFORT" \
    --output-format stream-json --verbose --permission-mode bypassPermissions --allow-dangerously-skip-permissions \
    --append-system-prompt-file /evals/t3-system.md --strict-mcp-config --mcp-config "$mcp" \
    --allowedTools 'mcp__t3-code__*' >"/out/turn-$n.jsonl" 2>"/out/turn-$n.err" </dev/null || {
    code=$?
    # a command left waiting in the background keeps the process alive after a good reply
    [ $code = 124 ] && grep -q '"type":"result"' "/out/turn-$n.jsonl" || echo "turn $n exited $code" >>/out/errors
  }
  resume=(--resume "$sid")
done
