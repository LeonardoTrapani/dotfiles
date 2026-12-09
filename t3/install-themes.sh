#!/usr/bin/env bash
# Copy t3/themes into T3 Code's themes directory. T3 Code ignores symlinked
# theme files, so these are copied instead of linked with Stow.
set -euo pipefail

DOTFILES_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
THEMES_DIR="${T3_THEMES_DIR:-$HOME/.t3/userdata/themes}"
BACKUP_DIR="${BACKUP_DIR:-$HOME/.dotfiles-backups/$(date +%Y%m%d-%H%M%S)}"

mkdir -p "$THEMES_DIR"
for source in "$DOTFILES_DIR"/t3/themes/*.json; do
  [[ -e "$source" ]] || continue
  target="$THEMES_DIR/$(basename "$source")"
  if [[ ! -L "$target" ]] && cmp -s "$source" "$target"; then
    continue
  fi
  if [[ -e "$target" || -L "$target" ]]; then
    backup="$BACKUP_DIR/.t3/userdata/themes"
    mkdir -p "$backup"
    mv "$target" "$backup/"
    printf 'Backed up %s to %s\n' "$target" "$backup"
  fi
  cp "$source" "$target"
  printf 'Installed %s\n' "$target"
done
