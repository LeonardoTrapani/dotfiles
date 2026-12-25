#!/bin/bash
# ai-sessions-backup.sh (macOS) — archivia le sessioni AI locali del MacBook e le carica su Google Drive,
# accanto a quelle di dev-vps, cifrate: gdrive-crypt:"Sessioni AI/<AAAA-MM-GG>/ai-sessions-macbook-<AAAA-MM-GG>.tar.zst".
#
# Cosa entra (solo sessioni, mai credenziali; i percorsi che mancano vengono saltati):
#   Claude Code  ~/.claude*/{projects,history.jsonl,todos,plans,tasks,file-history}  (ogni cartella ~/.claude*)
#   Codex        ~/.codex/{sessions,archived_sessions,history.jsonl,session_index.jsonl}
#                + copie coerenti di ~/.codex/{state,thread_history,memories,goals}_*.sqlite
#   T3 Code      copia coerente di statev2.sqlite (~/.t3/**/userdata, ~/Library/Application Support/t3code*),
#                con le tabelle di login svuotate nella copia;
#                provider Antigravity di T3: ~/.t3/**/providers/antigravity/*/{antigravity-acp,usage-home/...}
#   Antigravity  ~/.gemini/antigravity*/{conversations,brain,annotations,implicit,...}
#                ~/Library/Application Support/Antigravity/User/{globalStorage,workspaceStorage/*}/state.vscdb
#   Gemini CLI   ~/.gemini/{tmp,history}
#   Cursor       ~/Library/Application Support/Cursor/User/{globalStorage,workspaceStorage/*}/state.vscdb
#                (chat e composer), ~/.cursor/{projects,chats} (transcript e chat di cursor-agent)
#   OpenCode     ~/.local/share/opencode/{storage,*.db}
#   Pi           ~/.pi/agent/sessions
# I database SQLite (.db, .sqlite, .vscdb) sono copiati con `sqlite3 .backup`, mai letti a caldo; nelle
# copie dei .vscdb di Cursor/Antigravity vengono tolte le chiavi con token, auth, secret, password, apiKey.
#
# Uso:  ai-sessions-backup.sh [--dry-run]
#   --dry-run   crea l'archivio in locale e salta l'upload
#   Senza --dry-run l'archivio va cifrato direttamente su Drive (remote crypt), senza passare dal disco,
#   poi viene riletto da Drive e confrontato (sha256).
# Variabili:  AI_BACKUP_REMOTE (default gdrive-crypt), AI_BACKUP_DIR (default ~/backups/ai-sessions),
#             AI_BACKUP_KEEP (default 1), AI_BACKUP_DRIVE_FOLDER (default "Sessioni AI"),
#             AI_BACKUP_LOG (default ~/Library/Logs/ai-sessions-backup.log), AI_BACKUP_HOST (default macbook)
# Requisiti:  /bin/bash 3.2 o più recente, sqlite3 e tar di macOS; zstd (brew) facoltativo, altrimenti gzip;
#             rclone (brew) per l'upload.
#
# Non cancella, non sposta e non modifica mai i file di sessione: li legge soltanto.

set -Eeuo pipefail
umask 077

DRY_RUN=0
for a in "$@"; do
  case "$a" in
    --dry-run) DRY_RUN=1 ;;
    -h|--help) sed -n '2,33p' "$0"; exit 0 ;;
    *) echo "argomento sconosciuto: $a" >&2; exit 2 ;;
  esac
done

export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
H="${HOME:?HOME non impostata}"
REMOTE="${AI_BACKUP_REMOTE:-gdrive-crypt}"
DRIVE_FOLDER="${AI_BACKUP_DRIVE_FOLDER:-Sessioni AI}"
OUT="${AI_BACKUP_DIR:-$H/backups/ai-sessions}"
KEEP="${AI_BACKUP_KEEP:-1}"   # sul Mac lo spazio è poco: riguarda solo gli archivi di --dry-run
HOST_TAG="${AI_BACKUP_HOST:-macbook}"
DATE="$(date +%Y-%m-%d)"
if [ -d "$H/Library/Logs" ]; then LOG="${AI_BACKUP_LOG:-$H/Library/Logs/ai-sessions-backup.log}"; else LOG="${AI_BACKUP_LOG:-$OUT/backup.log}"; fi
PREFIX="ai-sessions-$HOST_TAG"

now() { date '+%Y-%m-%dT%H:%M:%S%z'; }
log() { printf '%s %s\n' "$(now)" "$*"; }
if stat -f %z / >/dev/null 2>&1; then BSD_STAT=1; else BSD_STAT=0; fi   # macOS: stat -f, GNU: stat -c
fsize() { if [ "$BSD_STAT" -eq 1 ]; then stat -f %z "$1"; else stat -c %s "$1"; fi; }

mkdir -p "$OUT" "$(dirname "$LOG")"

# ---- un solo backup alla volta: lock con mkdir (macOS non ha flock) ----------------------------------
LOCK="$OUT/.lock-$HOST_TAG"
if ! mkdir "$LOCK" 2>/dev/null; then
  OLDPID="$(cat "$LOCK/pid" 2>/dev/null || true)"
  if [ -n "$OLDPID" ] && kill -0 "$OLDPID" 2>/dev/null; then
    echo "$(now) un altro backup è in corso (pid $OLDPID), esco" | tee -a "$LOG" >&2; exit 75
  fi
  rm -rf -- "$LOCK"; mkdir "$LOCK"   # lock rimasto da un'esecuzione interrotta
fi
echo $$ >"$LOCK/pid"

STAGE="$OUT/.staging-$HOST_TAG-$DATE-$$"
cleanup() { rm -rf -- "$STAGE" "$LOCK"; }
trap cleanup EXIT
exec > >(tee -a "$LOG") 2>&1
trap 'log "ERRORE alla riga $LINENO (exit $?)${rel:+ su $rel}"' ERR

log "=== avvio backup $HOST_TAG (dry_run=$DRY_RUN) ==="
command -v sqlite3 >/dev/null || { log "ERRORE: sqlite3 non trovato"; exit 1; }
if [ "$DRY_RUN" -eq 0 ]; then
  command -v rclone >/dev/null || { log "ERRORE: rclone non installato (brew install rclone)"; exit 1; }
  [ "$(rclone config show "$REMOTE" 2>/dev/null | sed -n 's/^type *= *//p')" = crypt ] || { log "ERRORE: '$REMOTE' non è un remote rclone cifrato (crypt)"; exit 1; }
  rclone lsf "$REMOTE:" --max-depth 1 >/dev/null || { log "ERRORE: Drive non risponde o il login è scaduto"; exit 1; }
fi

if command -v zstd >/dev/null; then EXT=tar.zst; COMPRESS="zstd -q -T0 -6"; DECOMPRESS="zstd -dcq"
else EXT=tar.gz; COMPRESS="gzip -6"; DECOMPRESS="gzip -dc"; fi
ARCHIVE="$OUT/$PREFIX-$DATE.$EXT"
[ -e "$ARCHIVE" ] && ARCHIVE="$OUT/$PREFIX-$DATE-$(date +%H%M%S).$EXT"
MANIFEST_OUT="${ARCHIVE%%.tar.*}.MANIFEST.tsv"

mkdir -p "$STAGE/db-snapshots"
ln -s "$H" "$STAGE/home"     # tar legge home/<percorso> attraverso questo link: stessi nomi con GNU tar e bsdtar
LIST="$STAGE/files.lst"      # percorsi "home/<relativo a $H>", letti dal posto
DBLIST="$STAGE/dbs.lst"      # percorsi relativi a $H dei database da copiare
: >"$LIST"; : >"$DBLIST"

# ---- nomi che non devono mai finire nell'archivio (come su dev-vps, più i portachiavi di macOS) -------
SENSITIVE_RE='(^|/)(\.credentials\.json|auth\.json(\.lock)?|service\.env|\.env(\.[a-z]+)?|[^/]*oauth[-_]?tokens?(\.json)?|tokens?\.json|[^/]*secrets?\.(json|env|ya?ml|toml)|[^/]*\.key|[^/]*\.pem|id_(rsa|ed25519|ecdsa)|credentials(\.json)?|credential-user-scope|rclone\.conf|service-account-token|[^/]*\.keychain(-db)?)$|(^|/)(secrets|mcp-oauth-locks)/'

is_db_name() { case "$1" in *.db|*.sqlite|*.vscdb) return 0 ;; esac; return 1; }

add_tree() {  # $1 = percorso relativo a $H (file o cartella); i database e i loro -wal/-shm/-journal restano fuori
  [ -e "$H/$1" ] || return 0
  (cd "$H" && find "$1" -type f \
      ! -name '*.db' ! -name '*.db-wal' ! -name '*.db-shm' ! -name '*.db-journal' \
      ! -name '*.sqlite' ! -name '*.sqlite-wal' ! -name '*.sqlite-shm' ! -name '*.sqlite-journal' \
      ! -name '*.vscdb' ! -name '*.vscdb-wal' ! -name '*.vscdb-shm' ! -name '*.vscdb-journal' ! -name '*.vscdb.backup' \
      -print) | sed 's|^|home/|' >>"$LIST"
}
add_dbs() {  # $1 = cartella o file relativo a $H: ogni SQLite dentro viene copiato in modo coerente
  [ -e "$H/$1" ] || return 0
  (cd "$H" && find "$1" -type f \( -name '*.db' -o -name '*.sqlite' -o -name '*.vscdb' \) -print) >>"$DBLIST"
}
add_dir_glob() {  # $1 = pattern assoluto; stampa i percorsi relativi a $H delle cartelle che esistono
  local p
  for p in $1; do [ -d "$p" ] && printf '%s\n' "${p#"$H"/}"; done
  return 0
}

# ---- Claude Code ------------------------------------------------------------------------------
add_dir_glob "$H/.claude*" | while IFS= read -r d; do
  for sub in projects history.jsonl todos plans tasks file-history; do add_tree "$d/$sub"; done
done
# ---- Codex ------------------------------------------------------------------------------------
for sub in sessions archived_sessions history.jsonl session_index.jsonl; do add_tree ".codex/$sub"; done
for pat in 'state_*.sqlite' 'thread_history_*.sqlite' 'memories_*.sqlite' 'goals_*.sqlite'; do
  for f in "$H"/.codex/$pat; do [ -f "$f" ] && add_dbs "${f#"$H"/}"; done
done
# ---- T3 Code ----------------------------------------------------------------------------------
for base in "$H/.t3" "$H/Library/Application Support"/t3code* "$H/Library/Application Support"/T3*; do
  [ -d "$base" ] || continue
  (cd "$H" && find "${base#"$H"/}" -maxdepth 4 -type f -name 'statev2.sqlite' -print) >>"$DBLIST"
done
# ---- Antigravity / Gemini -----------------------------------------------------------------------
{ add_dir_glob "$H/.t3/userdata/providers/antigravity/*/antigravity-acp"
  add_dir_glob "$H/.t3/*/userdata/providers/antigravity/*/antigravity-acp"
  add_dir_glob "$H/.t3/userdata/providers/antigravity/*/usage-home/.gemini/antigravity-cli"
  add_dir_glob "$H/.gemini/antigravity*"; } | while IFS= read -r rel; do
  for sub in conversations brain annotations implicit jetbox_summaries_proto.pb; do add_tree "$rel/$sub"; done
  add_dbs "$rel/conversations"; add_dbs "$rel/conversation_summaries.db"
done
for sub in tmp history; do add_tree ".gemini/$sub"; done   # Gemini CLI
# ---- editor basati su VS Code: chat di Cursor e Antigravity nei loro state.vscdb ---------------------
for app in Cursor Antigravity; do
  U="Library/Application Support/$app/User"
  [ -d "$H/$U" ] || continue
  [ -f "$H/$U/globalStorage/state.vscdb" ] && add_dbs "$U/globalStorage/state.vscdb"
  [ -d "$H/$U/workspaceStorage" ] && (cd "$H" && find "$U/workspaceStorage" -maxdepth 2 -type f -name 'state.vscdb' -print) >>"$DBLIST"
  [ -d "$H/$U/workspaceStorage" ] && (cd "$H" && find "$U/workspaceStorage" -maxdepth 2 -type f -name 'workspace.json' -print) | sed 's|^|home/|' >>"$LIST"
done
for sub in projects chats; do add_tree ".cursor/$sub"; add_dbs ".cursor/$sub"; done
# ---- OpenCode e Pi --------------------------------------------------------------------------------
add_tree ".local/share/opencode/storage"
for f in "$H"/.local/share/opencode/*.db; do [ -f "$f" ] && add_dbs "${f#"$H"/}"; done
add_tree ".pi/agent/sessions"

# ---- filtro di sicurezza sui nomi -----------------------------------------------------------------
for L in "$LIST" "$DBLIST"; do
  BLOCKED="$(grep -Eic "$SENSITIVE_RE" "$L" || true)"
  if [ "$BLOCKED" -gt 0 ]; then
    log "esclusi $BLOCKED file con nome sensibile:"; grep -Ei "$SENSITIVE_RE" "$L" | sed 's/^/  - /'
    grep -Eiv "$SENSITIVE_RE" "$L" >"$L.tmp" || true; mv "$L.tmp" "$L"
  fi
done
sort -u "$DBLIST" -o "$DBLIST"
log "file di sessione da archiviare: $(wc -l <"$LIST" | tr -d ' '); database da copiare: $(wc -l <"$DBLIST" | tr -d ' ')"

# ---- spazio libero: copie dei database (più un archivio non compresso, solo con --dry-run) e 2 GB ------
sum_kb() { tr '\n' '\0' <"$1" | (cd "$2" || exit; xargs -0 du -skL 2>/dev/null || true) | awk '{s+=$1} END {printf "%d", s}'; }
FILES_KB=0; DBS_KB=0
[ -s "$LIST" ] && FILES_KB="$(sum_kb "$LIST" "$STAGE")"
[ -s "$DBLIST" ] && DBS_KB="$(sum_kb "$DBLIST" "$H")"
NEED_KB=$((DBS_KB + 2097152))
[ "$DRY_RUN" -eq 1 ] && NEED_KB=$((NEED_KB + DBS_KB + FILES_KB))
FREE_KB="$(df -Pk "$OUT" | awk 'NR==2 {print $4}')"
if [ "$FREE_KB" -lt "$NEED_KB" ]; then
  log "ERRORE: spazio insufficiente: servono $((NEED_KB / 1048576)) GB, liberi $((FREE_KB / 1048576)) GB"; exit 1
fi

# ---- copie coerenti dei database ----------------------------------------------------------------
# tabelle con credenziali o sessioni di login, svuotate solo nella copia
T3_SCRUB="auth_sessions auth_pairing_links auth_connect_devices peer_environment_links issue_tracker_accounts scheduled_task_webhook_pending scheduled_task_webhook_replay_keys scheduled_task_webhook_deliveries scheduled_task_webhook_relay_deliveries"
CODEX_SCRUB="remote_control_enrollments"
VSCDB_WHERE="lower(key) LIKE '%token%' OR lower(key) LIKE '%auth%' OR lower(key) LIKE '%secret%' OR lower(key) LIKE '%password%' OR lower(key) LIKE '%apikey%' OR lower(key) LIKE '%api_key%' OR lower(key) LIKE '%credential%' OR lower(key) LIKE '%session_key%' OR lower(key) LIKE 'secret://%'"
sig() { local f; for f in "$1" "$1-wal"; do if [ "$BSD_STAT" -eq 1 ]; then stat -f '%i %z %Fm' "$f"; else stat -c '%i %s %y' "$f"; fi 2>/dev/null || echo assente; done; }
copy_db() {  # $1 = database, $2 = copia. Non scrive mai accanto all'originale
  local before count
  for _ in 1 2 3; do
    rm -f -- "$2" "$2-wal" "$2-shm" "$2-journal"
    # dentro una transazione di lettura: altrimenti .backup riparte da capo a ogni scrittura altrui e su T3 non finisce mai
    # la copia vale solo se ha lo stesso numero di tabelle e indici letto nella transazione
    if count="$(sqlite3 -readonly -cmd ".timeout 60000" -cmd "BEGIN; SELECT count(*) FROM sqlite_master;" "$1" ".backup \"$2\"" 2>"$STAGE/sqlite.err")"; then
      if [ -s "$2" ] && [ "$count" = "$(sqlite3 "$2" "SELECT count(*) FROM sqlite_master;" 2>>"$STAGE/sqlite.err")" ]; then return 0; fi
      echo "copia vuota o incompleta" >>"$STAGE/sqlite.err"
    fi
    # app chiusa: l'sqlite3 di Apple non apre in sola lettura un database WAL senza -shm. Si copiano il file e il suo
    # eventuale -wal, e la copia vale solo se nel frattempo nessuno li ha modificati
    if [ ! -e "$1-shm" ] && [ ! -e "$1-journal" ]; then
      before="$(sig "$1")"
      rm -f -- "$2" "$2-wal" "$2-shm" "$2-journal"
      if cp "$1" "$2" 2>>"$STAGE/sqlite.err" && { [ ! -e "$1-wal" ] || cp "$1-wal" "$2-wal" 2>>"$STAGE/sqlite.err"; } \
        && [ "$before" = "$(sig "$1")" ] && [ ! -e "$1-shm" ] && [ ! -e "$1-journal" ]; then return 0; fi
    fi
    sleep 1
  done
  return 1
}
NDB=0
while IFS= read -r rel; do
  [ -n "$rel" ] || continue
  src="$H/$rel"
  if [ "$(head -c 15 "$src" 2>/dev/null)" != "SQLite format 3" ]; then log "  non SQLite, salto: $rel"; continue; fi
  dst="$STAGE/db-snapshots/$rel"
  mkdir -p "$(dirname "$dst")"
  copy_db "$src" "$dst" || { log "ERRORE: non riesco a copiare il database $rel: $(tr '\n' ' ' <"$STAGE/sqlite.err")"; exit 1; }
  tables="$(sqlite3 "$dst" "SELECT name FROM sqlite_master WHERE type='table'")"
  sql=""
  case "$rel" in
    *statev2.sqlite) for t in $T3_SCRUB; do grep -qx "$t" <<<"$tables" && sql="$sql DELETE FROM \"$t\";"; done ;;
    .codex/state_*.sqlite) for t in $CODEX_SCRUB; do grep -qx "$t" <<<"$tables" && sql="$sql DELETE FROM \"$t\";"; done ;;
    *.vscdb) for t in ItemTable cursorDiskKV; do grep -qx "$t" <<<"$tables" && sql="$sql DELETE FROM \"$t\" WHERE $VSCDB_WHERE;"; done ;;
  esac
  if [ -n "$sql" ]; then sqlite3 "$dst" "PRAGMA secure_delete=ON; BEGIN;$sql COMMIT;" >/dev/null; fi
  ok="$(sqlite3 "$dst" "PRAGMA quick_check;")"
  sqlite3 "$dst" "PRAGMA journal_mode=DELETE;" >/dev/null
  [ "$ok" = "ok" ] || { log "ERRORE: quick_check fallito su $rel: $ok"; exit 1; }
  NDB=$((NDB + 1))
done <"$DBLIST"
log "copie coerenti dei database pronte: $NDB ($(du -sh "$STAGE/db-snapshots" | cut -f1))"

# ---- MANIFEST -------------------------------------------------------------------------------------
if [ "$BSD_STAT" -eq 1 ]; then STATFMT=(-f '%z%t%Sm%t%N' -t '%Y-%m-%d %H:%M'); else STATFMT=(-c '%s	%y	%n'); fi
{
  echo "# ai-sessions backup $DATE da $HOST_TAG ($(hostname -s 2>/dev/null || hostname)) — dimensione in byte, mtime, percorso"
  echo "# home/...           = file letti dal posto, relativi a $H"
  echo "# db-snapshots/...   = copie coerenti dei database SQLite"
  if [ -s "$LIST" ]; then (cd "$STAGE" && tr '\n' '\0' <"$LIST" | xargs -0 stat -L "${STATFMT[@]}" 2>/dev/null) || true; fi
  (cd "$STAGE" && find db-snapshots -type f -exec stat "${STATFMT[@]}" {} +)
} >"$STAGE/MANIFEST.tsv"

TAR=tar; command -v bsdtar >/dev/null && TAR=bsdtar
make_tar() {  # l'archivio non compresso su stdout; esce con 1 se un file cambia o sparisce durante la lettura
  (cd "$STAGE" && { printf '%s\n%s\n' MANIFEST.tsv db-snapshots; cat "$LIST"; } | "$TAR" -c -f - -T -)
}
if command -v sha256sum >/dev/null; then SHA256="sha256sum"; else SHA256="shasum -a 256"; fi

# ---- upload diretto e cifrato -----------------------------------------------------------------------
if [ "$DRY_RUN" -eq 0 ]; then
  BAD="$(cut -f3 "$STAGE/MANIFEST.tsv" | grep -Eic "$SENSITIVE_RE" || true)"
  [ "$BAD" -eq 0 ] || { log "ERRORE: $BAD nomi sensibili nel manifest"; exit 1; }
  NAME="$(basename "$ARCHIVE")"; DEST="$REMOTE:$DRIVE_FOLDER/$DATE"
  if [ -n "$(rclone lsf "$DEST/$NAME" 2>/dev/null || true)" ]; then NAME="$PREFIX-$DATE-$(date +%H%M%S).$EXT"; fi
  log "upload cifrato su $DEST/$NAME"
  set +e
  make_tar | $COMPRESS | tee >($SHA256 | cut -d' ' -f1 >"$STAGE/sha") \
    | rclone rcat "$DEST/$NAME.part" --drive-chunk-size 64M --low-level-retries 20 --stats 0 --log-level NOTICE
  rc="${PIPESTATUS[*]}"
  set -e
  case "$rc" in
    "0 0 0 0"|"1 0 0 0") ;;
    *) log "ERRORE: upload fallito (tar, compressore, tee, rclone = $rc)"; rclone deletefile "$DEST/$NAME.part" 2>/dev/null || true; exit 1 ;;
  esac
  log "rileggo l'archivio da Drive e lo confronto"
  while [ ! -s "$STAGE/sha" ]; do sleep 1; done
  SHA="$(cat "$STAGE/sha")"
  REMOTE_SHA="$(rclone cat "$DEST/$NAME.part" --low-level-retries 20 --log-level NOTICE | $SHA256 | cut -d' ' -f1)"
  [ "$SHA" = "$REMOTE_SHA" ] || { log "ERRORE: l'archivio su Drive non coincide con quello inviato"; exit 1; }
  rclone moveto "$DEST/$NAME.part" "$DEST/$NAME"
  rclone copyto "$STAGE/MANIFEST.tsv" "$DEST/${NAME%%.tar.*}.MANIFEST.tsv" --retries 5 --log-level NOTICE
  log "upload verificato: $(rclone size --json "$DEST/$NAME" | sed -n 's/.*"bytes":\([0-9]*\).*/\1/p') byte, sha256 $SHA"
  log "=== fine (ok) ==="; exit 0
fi

# ---- archivio locale (solo --dry-run) ---------------------------------------------------------------
TMPARCH="$ARCHIVE.part"
set +e
make_tar | $COMPRESS >"$TMPARCH"
rc="${PIPESTATUS[0]} ${PIPESTATUS[1]}"
set -e
TAR_RC="${rc% *}"; COMP_RC="${rc#* }"
# tar esce con 1 se un file cambia o sparisce durante la lettura (le sessioni attive crescono): è normale
if [ "$TAR_RC" -gt 1 ] || [ "$COMP_RC" -ne 0 ]; then log "archiviazione fallita (tar=$TAR_RC compressore=$COMP_RC)"; rm -f "$TMPARCH"; exit 1; fi
[ "$TAR_RC" -eq 1 ] && log "avviso: tar ha segnalato file cambiati durante la lettura"
mv "$TMPARCH" "$ARCHIVE"
cp "$STAGE/MANIFEST.tsv" "$MANIFEST_OUT"

# ---- verifica dell'archivio -------------------------------------------------------------------------
$DECOMPRESS "$ARCHIVE" | "$TAR" -t -f - >"$STAGE/listing"
NFILES="$(grep -vc '/$' "$STAGE/listing" || true)"
BAD="$(grep -Eic "$SENSITIVE_RE" "$STAGE/listing" || true)"
if [ "$BAD" -ne 0 ]; then log "ERRORE: l'archivio contiene $BAD file con nome sensibile"; exit 1; fi
log "archivio: $ARCHIVE ($(du -h "$ARCHIVE" | cut -f1), $NFILES file, nessun nome sensibile)"

# ---- rotazione locale (solo gli archivi di questa macchina) -------------------------------------------
# shellcheck disable=SC2012  # nomi generati da questo script, senza spazi
ls -1t "$OUT"/"$PREFIX"-*."$EXT" 2>/dev/null | tail -n +"$((KEEP + 1))" | while IFS= read -r f; do
  log "rotazione: rimuovo $f"; rm -f -- "$f" "${f%%.tar.*}.MANIFEST.tsv"
done

log "dry run: upload saltato"; log "=== fine (ok) ==="
