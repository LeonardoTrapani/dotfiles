#!/bin/bash
# install.sh — installa sul Mac il backup delle sessioni AI (script + LaunchAgent del 1 e del 16 alle 03:30).
#
#   macos/ai-sessions-backup/install.sh              installa (brew install zstd rclone se mancano) e carica il LaunchAgent
#   macos/ai-sessions-backup/install.sh --test       come sopra, poi esegue un backup --dry-run (archivio locale, niente upload)
#   macos/ai-sessions-backup/install.sh --uninstall  scarica il LaunchAgent e toglie plist e link; archivi e log restano
#   aggiungi --no-brew per non installare nulla con Homebrew
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
LABEL="com.leonardo.ai-sessions-backup"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
LINK="$HOME/.local/bin/ai-sessions-backup"
DOMAIN="gui/$(id -u)"
TEST=0; UNINSTALL=0; BREW=1
for a in "$@"; do
  case "$a" in
    --test) TEST=1 ;;
    --uninstall) UNINSTALL=1 ;;
    --no-brew) BREW=0 ;;
    -h|--help) sed -n '2,8p' "$0"; exit 0 ;;
    *) echo "argomento sconosciuto: $a" >&2; exit 2 ;;
  esac
done
say() { printf '[ai-sessions-backup] %s\n' "$*"; }

[ "$(uname -s)" = Darwin ] || { say "questo installer è per macOS"; exit 1; }

if [ "$UNINSTALL" -eq 1 ]; then
  launchctl bootout "$DOMAIN/$LABEL" 2>/dev/null || true
  rm -f "$PLIST"
  [ -L "$LINK" ] && rm -f "$LINK"
  say "LaunchAgent rimosso. Archivi in ~/backups/ai-sessions e log in ~/Library/Logs restano dove sono."
  exit 0
fi

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
for tool in zstd rclone; do
  if ! command -v "$tool" >/dev/null; then
    if [ "$BREW" -eq 1 ] && command -v brew >/dev/null; then say "installo $tool con Homebrew"; brew install "$tool"
    else say "manca $tool: installalo con 'brew install $tool' (senza zstd l'archivio sarà .tar.gz)"; fi
  fi
done
command -v sqlite3 >/dev/null || { say "manca sqlite3 (fa parte di macOS)"; exit 1; }

chmod +x "$DIR/ai-sessions-backup.sh"
mkdir -p "$HOME/.local/bin" "$HOME/Library/LaunchAgents" "$HOME/Library/Logs"
ln -sfn "$DIR/ai-sessions-backup.sh" "$LINK"
say "script: $LINK -> $DIR/ai-sessions-backup.sh"

TMP="$(mktemp)"
sed "s|__HOME__|$HOME|g" "$DIR/$LABEL.plist" >"$TMP"
plutil -lint "$TMP" >/dev/null
mv "$TMP" "$PLIST"; chmod 644 "$PLIST"
launchctl bootout "$DOMAIN/$LABEL" 2>/dev/null || true
launchctl bootstrap "$DOMAIN" "$PLIST"
launchctl enable "$DOMAIN/$LABEL"
say "LaunchAgent caricato: $PLIST (giorno 1 e 16 alle 03:30; se il Mac dorme parte al risveglio)"

if command -v rclone >/dev/null && rclone listremotes 2>/dev/null | grep -qx 'gdrive-crypt:'; then
  say "remote rclone gdrive-crypt: presente"
else
  say "remote rclone gdrive-crypt: assente — copia rclone.conf da dev-vps (vedi README, sezione AI sessions backup)"
fi

if [ "$TEST" -eq 1 ]; then
  say "prova: backup --dry-run"
  "$LINK" --dry-run
fi
say "fatto. Backup completo a mano: launchctl kickstart $DOMAIN/$LABEL  (log: ~/Library/Logs/ai-sessions-backup.log)"
