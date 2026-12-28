#!/usr/bin/env bash
# Tests for bin/.local/bin/heavy. Everything lives in a temporary folder: its own
# home, queue, log, projects and commands. `systemd-run` and `systemctl` are
# stand-ins, so the real queue and the real systemd are never touched.
#
#   tests/heavy.sh                    run every part, side by side
#   tests/heavy.sh line               run one part: commands, line or tools
#   HEAVY_BIN=<file> tests/heavy.sh   test another copy
set -u

heavy=$(realpath "${HEAVY_BIN:-$(dirname "$0")/../bin/.local/bin/heavy}")
if grep -q '/app-heavy\.slice/' /proc/self/cgroup; then
  echo "run this outside heavy: jobs started inside a job never queue" >&2; exit 2
fi

# Each part has its own folder and queue, so they cannot disturb each other, and
# a minute, so that a broken queue fails instead of hanging.
if [ "${1:-}" != --part ]; then
  [ $# -gt 0 ] || set -- commands line tools
  out=$(mktemp -d); trap 'rm -rf "$out"' EXIT
  failed=0 pids=()
  for part in "$@"; do timeout -k 5 60 "$0" --part "$part" >"$out/$part" 2>&1 & pids+=($!); done
  for part in "$@"; do
    wait "${pids[0]}"; rc=$?; pids=("${pids[@]:1}")
    cat "$out/$part"
    [ "$rc" = 0 ] || { failed=1; echo "FAILED: $part (exit $rc)"; }
  done
  [ "$failed" = 0 ] && echo "all passed"
  exit "$failed"
fi
case "$2" in commands | line | tools) ;; *) echo "no part called $2" >&2; exit 2 ;; esac

tmp=$(mktemp -d)
trap 'kill $(jobs -p) 2>/dev/null; wait 2>/dev/null; rm -rf "$tmp"' EXIT
unset "${!HEAVY_@}" "${!GIT_@}" FAKE_SYSTEMD BASH_ENV CDPATH
export HOME=$tmp/home HEAVY_DIR=$tmp/queue HEAVY_CONFIG=$tmp/config XDG_RUNTIME_DIR=$tmp/run
export HEAVY_SLOTS=1 HEAVY_IDLE=101 # 101% idle never happens: no job goes past the slots
wrappers=$HOME/.local/bin project=$tmp/project
bin=$project/node_modules/.bin
mkdir -p "$wrappers" "$HEAVY_DIR" "$HEAVY_CONFIG" "$XDG_RUNTIME_DIR" "$tmp/stubs" "$bin" "$tmp/other"
ln -s "$heavy" "$wrappers/heavy"

# Without $FAKE_SYSTEMD it fails, and heavy falls back to `timeout`.
cat >"$tmp/stubs/systemd-run" <<'STUB'
#!/usr/bin/env bash
[ -n "${FAKE_SYSTEMD:-}" ] || exit 1
echo "$*" >>"$FAKE_SYSTEMD"
while :; do case "$1" in --) shift; break ;; -p) shift 2 ;; -*) shift ;; *) break ;; esac; done
exec "$@"
STUB
printf '#!/bin/sh\nexit 1\n' >"$tmp/stubs/systemctl"
# Every project command only prints the slot it got, or "none".
printf '#!/bin/sh\necho "${HEAVY_SLOT:-none}"\n' >"$bin/vp"
for name in tsrs tsc vitest; do cp "$bin/vp" "$bin/$name"; done
cat >"$tmp/stubs/npx" <<'STUB'
#!/bin/sh
exec "node_modules/.bin/$@"
STUB
# The same as the machine-local wrappers described in the environment skill.
cat >"$wrappers/vp" <<'STUB'
#!/usr/bin/env bash
exec "$HOME/.local/bin/heavy" --if-heavy "$PWD/node_modules/.bin/$(basename "$0")" "$@"
STUB
ln -s vp "$wrappers/tsrs"
ln -s vp "$wrappers/vpr"
chmod +x "$tmp"/stubs/* "$bin"/* "$wrappers/vp"
export PATH=$wrappers:$tmp/stubs:/usr/local/bin:/usr/bin:/bin

git init -q "$project"
git init -q "$tmp/other"
cp -r "$project/node_modules" "$tmp/other/"
heavy --add "$project" >/dev/null
cd "$project" || exit 1

failed=0
is() { # is <what> <expected> <actual>
  if [ "$2" = "$3" ]; then echo "ok    $1"; else failed=1; printf 'FAIL  %s\n      expected: %s\n      actual:   %s\n' "$1" "$2" "$3"; fi
}
has() { case "$3" in *"$2"*) echo "ok    $1" ;; *) failed=1; printf 'FAIL  %s\n      expected to find: %s\n      in: %s\n' "$1" "$2" "$3" ;; esac; }
queues() { is "queues: $*" 0 "$("$@" 2>&1 | cat)"; }
direct() { is "runs at once: $*" none "$("$@" 2>&1 | cat)"; }
until_true() { local i; for ((i = 0; i < 100; i++)); do "$@" && return; sleep 0.1; done; echo "FAIL  gave up on: $*"; exit 1; }
tickets() { local t=("$HEAVY_DIR"/queue/*); [ -e "${t[0]}" ] || t=(); [ "${#t[@]}" = "$1" ]; }
# Occupy the only slot until `release`.
hold() { rm -f "$tmp/go"; heavy bash -c "touch '$tmp/held'; until [ -e '$tmp/go' ]; do sleep 0.05; done" & until_true test -e "$tmp/held"; rm "$tmp/held"; }
release() { touch "$tmp/go"; }

commands() {
echo "# which commands queue"
queues vp check
queues vp test run
queues vp run build
queues vp run --filter app test
queues tsrs --noEmit
queues vp test run a.test.ts b.test.ts c.test.ts d.test.ts
direct vp test run a.test.ts
direct vp test run a.test.ts b.test.ts c.spec.tsx
direct vp check a.ts
direct vp test --watch
direct vp test watch
direct vp run test:watch
direct vp run dev
direct vp run --dry-run build
direct vp run --filter app --dry-run build
queues vp run release:build --dry-run
queues vp run --filter app build --dry-run

echo "# a specific copy of a command"
direct node_modules/.bin/vp check
queues heavy --if-heavy node_modules/.bin/vp check
queues heavy --if-heavy "$bin/vitest" run
queues heavy --if-heavy npx tsc --noEmit
queues heavy --if-heavy env A=b CI=1 node_modules/.bin/vp check
queues heavy --if-heavy timeout -k 5 300 node_modules/.bin/vp test run
direct heavy --if-heavy timeout 300 node_modules/.bin/vp test run a.test.ts
direct heavy --if-heavy npx vitest run a.test.ts
direct heavy --if-heavy npx tsc --watch
direct heavy --if-heavy env node_modules/.bin/vp run dev
direct heavy --if-heavy sh -c 'echo "${HEAVY_SLOT:-none}"'

echo "# projects that did not opt in, and jobs inside a job"
cd "$tmp/other" || exit 1
direct vp check
direct heavy --if-heavy node_modules/.bin/vp check
cd "$project" || exit 1
before=$(wc -l <"$HEAVY_DIR/log.tsv")
is "a nested job shares the slot" 0 "$(timeout 10 heavy bash -c 'vp check')"
is "and is logged once" $(( before + 1 )) "$(wc -l <"$HEAVY_DIR/log.tsv")"
is "HEAVY_SLOTS=0 turns the queue off" none "$(HEAVY_SLOTS=0 vp check)"
heavy bash -c 'exit 7'; is "the exit code passes through" 7 $?

}

line() {
echo "# the line"
# Record how waiters wait: a time limit would depend on how busy the machine is.
cat >"$tmp/stubs/sleep" <<STUB
#!/bin/sh
echo "\$1" >>"$tmp/sleeps"
exec /usr/bin/sleep "\$@"
STUB
cat >"$tmp/stubs/flock" <<STUB
#!/bin/sh
case "\$*" in *-w*) ;; *) exec /usr/bin/flock "\$@" ;; esac
/usr/bin/flock "\$@"; rc=\$?
echo "\$rc" >>"$tmp/wakes"
exit "\$rc"
STUB
chmod +x "$tmp/stubs/sleep" "$tmp/stubs/flock"
touch "$tmp/sleeps" "$tmp/wakes"
hold
for i in 1 2 3 4 5 6 7 8; do
  heavy bash -c "echo $i >>'$tmp/order'" 2>/dev/null &
  until_true tickets "$i"
done
has "--status shows the line" "waiting 8:" "$(heavy --status)"
: >"$tmp/sleeps"; : >"$tmp/wakes" # --status sleeps for a second, too
started=$(date +%s%N)
release; wait
took=$(( ($(date +%s%N) - started) / 1000000 ))
is "8 short jobs run in order" "1 2 3 4 5 6 7 8" "$(paste -sd' ' "$tmp/order")"
# Seven wait behind another; one that finds the job before it just gone needs no waking.
is "woken by the one before (${took}ms in all)" yes "$([ "$(grep -c '^0$' "$tmp/wakes")" -ge 4 ] && echo yes)"
is "and none sleeps for a second or more" 0 "$(grep -c '^[1-9]' "$tmp/sleeps")"

: >"$tmp/order"
hold
heavy bash -c "echo first >>'$tmp/order'" 2>/dev/null & first=$!; until_true tickets 1
heavy bash -c "echo killed >>'$tmp/order'" 2>/dev/null & killed=$!; until_true tickets 2
heavy bash -c "echo stopped >>'$tmp/order'" 2>/dev/null & stopped=$!; until_true tickets 3
heavy bash -c "echo last >>'$tmp/order'" 2>/dev/null & last=$!; until_true tickets 4
pgrep -P "$killed,$stopped" >"$tmp/sleepers"
started=$(date +%s%N)
kill -KILL "$killed"; kill -TERM "$stopped"
wait "$killed" "$stopped" 2>/dev/null
is "a stopped waiter ends at once" yes "$([ $(( ($(date +%s%N) - started) / 1000000 )) -lt 1500 ] && echo yes)"
/usr/bin/sleep 3
is "and leaves no process behind" "" "$(ps -o pid=,args= -p "$(paste -sd, "$tmp/sleepers")")"
until_true tickets 2
is "a waiter that is killed or stopped leaves the line" "" "$(cat "$tmp/order")"
release; wait "$first" "$last"
is "and the others keep their order" "first last" "$(paste -sd' ' "$tmp/order")"
wait
is "the line is empty at the end" yes "$(tickets 0 && echo yes)"

# With room on the machine, a second job starts past the only slot.
hold
touch -d '1 minute ago' "$HEAVY_DIR/started"
is "an idle machine takes one more job" 1 "$(HEAVY_IDLE=0 timeout 20 heavy sh -c 'echo $HEAVY_SLOT' 2>/dev/null)"
release; wait

}

tools() {
echo "# CPU limit"
export FAKE_SYSTEMD=$tmp/systemd.log
heavy true
is "no limit by default" 0 "$(grep -c CPUQuota "$FAKE_SYSTEMD")"
HEAVY_CPUS=4 heavy true
has "HEAVY_CPUS=4 sets the quota of the job" "-p CPUQuota=400% -- true" "$(tail -1 "$FAKE_SYSTEMD")"
echo 8 >"$HEAVY_CONFIG/cpus"; heavy true
has "so does the config file" "-p CPUQuota=800% -- true" "$(tail -1 "$FAKE_SYSTEMD")"
HEAVY_CPUS=0 heavy true
is "0 lifts it" 0 "$(tail -1 "$FAKE_SYSTEMD" | grep -c CPUQuota)"
: >"$FAKE_SYSTEMD"; direct vp check a.ts
is "a command that does not queue has no limit" "" "$(cat "$FAKE_SYSTEMD")"
HEAVY_CPUS=lots heavy true 2>/dev/null; is "a bad value is refused" 2 $?
rm "$HEAVY_CONFIG/cpus"; unset FAKE_SYSTEMD
has "without systemd it says so" "does not apply" "$(HEAVY_CPUS=4 heavy true 2>&1)"

echo "# --doctor"
report=$(heavy --doctor); is "passes with the wrappers first" 0 $?
has "names the wrapper" "vp: ok, $wrappers/vp" "$report"
report=$(PATH=$bin:$PATH heavy --doctor); is "fails with node_modules/.bin first" 1 $?
has "names both files" "vp: SKIPS THE QUEUE, $bin/vp comes before $wrappers/vp" "$report"
has "lists tools that have no wrapper" "tsc: never queues by name, $bin/tsc" "$report"
has "says when a project is not in" "has not opted in" "$(cd "$tmp/other" && heavy --doctor)"

echo "# --report"
row() { printf '%s\t%s\t%s\t%s\t%s\t0\t~/secret-dir\tsecret-command\n' "$(date -d "$1" +%FT%T)" "$2" "$3" 1 "$4"; }
log=$HEAVY_DIR/log.tsv
{
  row '1 hour ago' 0 10 0; row '2 hours ago' 5 20 1; row '3 hours ago' 601 30 124
  row '4 hours ago' 600 40 143; row '5 hours ago' 0 50 0; row '3 days ago' 0 60 2
  row '30 days ago' 9999 9999 1; row '1 day' 9999 9999 1
  echo garbage; echo; printf 'a\tb\tc\td\te\tf\tg\th\n'; row '1 hour ago' -5 10 0; row '1 hour ago' '' 10 0; row '1 hour ago' 99999999999 10 0
} >"$log"
report=$(heavy --report 1)
has "counts the jobs of the period" "last 1 day(s), 5 finished" "$report"
has "adds up the waits" "waiting: 1206s in total, median 5s, longest 601s; 3 waited, 1 for over 10 minutes" "$report"
has "adds up the runs" "running: 150s in total, median 30s, longest 50s" "$report"
has "separates the results" "2 ok, 1 failed, 1 timed out, 1 stopped" "$report"
has "counts bad lines" "6 unreadable or future line(s)" "$report"
is "shows no path or command" 0 "$(grep -c secret <<<"$report")"
report=$(heavy --report)
has "covers 7 days by default" "last 7 day(s), 6 finished" "$report"
has "halves the two middle waits of an even number" "waiting: 1206s in total, median 2.5s" "$report"
has "and the two middle runs" "running: 210s in total, median 35s" "$report"
has "handles a period with no jobs" "0 finished" "$(row '9 days ago' 1 1 0 >"$log"; heavy --report 1)"
heavy --report soon 2>/dev/null; is "refuses a bad number of days" 2 $?
rm "$log"; is "handles a missing log" "heavy: no finished jobs recorded" "$(heavy --report)"
}

"$2"
exit "$failed"
