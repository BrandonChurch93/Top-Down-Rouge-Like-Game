#!/bin/bash
# Render slots. Run a heavy command in one of N slots so the machine is not thrashed.
# Usage:  bash /home/user/workspace/dk_decisions/round7/lead/g2/slot.sh <command and its arguments>
# N is 4 unless DK_SLOTS says otherwise. The lock is held by this shell only (the command
# does not inherit it), so a killed run frees its slot at once.
N=${DK_SLOTS:-4}
D=/tmp/dk_slots
mkdir -p "$D"
t0=$(date +%s)
while true; do
  for i in $(seq 1 "$N"); do
    exec 9>"$D/slot_$i.lock"
    if flock -n 9; then
      w=$(( $(date +%s) - t0 ))
      [ "$w" -gt 5 ] && echo "[slot $i after ${w}s wait]" >&2
      "$@" 9>&-
      exit $?
    fi
    exec 9>&-
  done
  sleep 1
done
