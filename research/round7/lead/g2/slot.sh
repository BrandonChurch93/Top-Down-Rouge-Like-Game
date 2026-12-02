#!/bin/bash
# Render slots, first come first served. Run a heavy command in one of N slots so the machine is not thrashed.
# Usage:  bash /home/user/workspace/dk_decisions/round7/lead/g2/slot.sh <command and its arguments>
# N is 4 unless DK_SLOTS says otherwise. Each caller takes a numbered ticket; only the lowest ticket still
# waiting may take a free slot, so nobody is passed by a later caller. The slot's lock is held by this shell
# only (the command does not inherit it), so a killed run frees its slot at once; a killed waiter's ticket is
# cleared by the others. Light jobs (no browser) do not need a slot: run them with `nice`.
N=${DK_SLOTS:-4}
D=${DK_SLOT_DIR:-/tmp/dk_slots}
Q="$D/q"
mkdir -p "$Q"
t0=$(date +%s)
exec 8>"$D/ticket.lock"
flock 8
n=$(( $(cat "$D/ticket" 2>/dev/null || echo 0) + 1 ))
echo "$n" > "$D/ticket"
flock -u 8
exec 8>&-
# Priority lane (Dec 1, 2026, lead): DK_PRIORITY=1 puts the caller before every waiting ticket, first come first
# served among priority callers. For the tool builders' release and stamp proofs and the lead's looks only.
if [ -n "$DK_PRIORITY" ]; then
  me="$Q/000000000000.p$(printf '%012d' "$n").$$"
else
  me="$Q/$(printf '%012d' "$n").$$"
fi
echo "$$ $(date +%s) $*" > "$me"
trap 'rm -f "$me"' EXIT
trap 'rm -f "$me"; exit 143' TERM INT HUP
# Hold (Dec 1, 2026, lead): while the file $D/hold exists no ordinary ticket takes a slot; tickets keep their
# place. Priority callers pass the hold. Used round a kit load: touch the file, let the running renders end,
# load, stamp, remove the file.
while true; do
  if [ -e "$D/hold" ] && [ -z "$DK_PRIORITY" ]; then sleep 0.5; continue; fi
  head=$(ls "$Q" 2>/dev/null | head -1)
  if [ "$Q/$head" = "$me" ]; then
    for i in $(seq 1 "$N"); do
      exec 9>"$D/slot_$i.lock"
      if flock -n 9; then
        rm -f "$me"
        w=$(( $(date +%s) - t0 ))
        [ "$w" -gt 5 ] && echo "[slot $i after ${w}s wait, ticket $n]" >&2
        "$@" 9>&-
        exit $?
      fi
      exec 9>&-
    done
  elif [ -n "$head" ]; then
    hp=${head##*.}
    kill -0 "$hp" 2>/dev/null || rm -f "$Q/$head"
  fi
  sleep 0.5
done
