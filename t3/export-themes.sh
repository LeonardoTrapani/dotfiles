#!/usr/bin/env bash
# Save the themes imported in the T3 Code desktop app into t3/themes.
set -euo pipefail

DOTFILES_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
case "$(uname -s)" in
  Darwin) default_storage="$HOME/Library/Application Support/t3code-v2/Local Storage/leveldb" ;;
  *) default_storage="${XDG_CONFIG_HOME:-$HOME/.config}/t3code-v2/Local Storage/leveldb" ;;
esac
STORAGE_DIR="${T3_LOCAL_STORAGE:-$default_storage}"

if [[ ! -d "$STORAGE_DIR" ]]; then
  printf 'T3 Code local storage not found: %s\nSet T3_LOCAL_STORAGE to its leveldb directory.\n' \
    "$STORAGE_DIR" >&2
  exit 1
fi

work_dir="$(mktemp -d)"
trap 'rm -rf "$work_dir"' EXIT

# Read a copy so the running app keeps its lock on the original.
cp -R "$STORAGE_DIR" "$work_dir/leveldb"
rm -f "$work_dir/leveldb/LOCK"

npm install --silent --no-save --no-package-lock --prefix "$work_dir/deps" classic-level@1.4.1 >/dev/null

CLASSIC_LEVEL_DIR="$work_dir/deps" node "$DOTFILES_DIR/t3/export-themes.mjs" \
  "$work_dir/leveldb" "$DOTFILES_DIR/t3/themes"
