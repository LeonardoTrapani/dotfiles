#!/usr/bin/env bash
# Links this folder's agent instructions, settings and skills into Claude Code,
# Codex and Antigravity (standalone ~/.gemini plus any T3 Code provider dir).
# Every Claude config dir is covered: ~/.claude plus any ~/.claude-*/ or ~/.claude<n>/ used through
# CLAUDE_CONFIG_DIR (e.g. one per account).
set -euo pipefail
shopt -s nullglob
here=$(cd "$(dirname "$0")" && pwd)

backup_dir=${BACKUP_DIR:-"$HOME/.dotfiles-backups/agents-$(date +%Y%m%d-%H%M%S)"}
link() {
  mkdir -p "$(dirname "$2")"
  if [[ -e "$2" && ! -L "$2" ]]; then
    local rel="${2#"$HOME/"}" dest n=1
    [[ "$rel" == "$2" ]] && rel="${2#/}"
    dest="$backup_dir/$rel"
    while [[ -e "$dest" || -L "$dest" ]]; do
      dest="$backup_dir/$rel.$((n++))"
    done
    mkdir -p "$(dirname "$dest")"
    mv "$2" "$dest"
  fi
  ln -sfn "$1" "$2"
}

claude_dirs=(~/.claude)
for dir in ~/.claude-*/ ~/.claude[0-9]*/; do claude_dirs+=("${dir%/}"); done

gemini_dirs=(~/.gemini)
for dir in ~/.t3/userdata/providers/antigravity/*/ "$HOME/Library/Application Support/T3 Code"*/userdata/providers/antigravity/*/; do
  gemini_dirs+=("${dir%/}")
done

for dir in "${claude_dirs[@]}"; do
  link "$here/AGENTS.md" "$dir/CLAUDE.md"
  link "$here/claude-settings.json" "$dir/settings.json"
done
link "$here/AGENTS.md" ~/.codex/AGENTS.md
for dir in "${gemini_dirs[@]}"; do
  link "$here/AGENTS.md" "$dir/AGENTS.md"
done

skill_dirs=("${claude_dirs[@]/%//skills}" ~/.codex/skills "${gemini_dirs[@]/%//config/skills}")
for dir in "${skill_dirs[@]}"; do
  mkdir -p "$dir"
  find "$dir" -maxdepth 1 -type l -lname '*/.better-skills/*' -delete
  find "$dir" -maxdepth 1 -type l ! -exec test -e {} \; -delete
  for skill in "$here"/skills/*/; do
    link "${skill%/}" "$dir/$(basename "$skill")"
  done
done
