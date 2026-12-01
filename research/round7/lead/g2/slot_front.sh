#!/bin/bash
# Front of the render queue, by the lead's word only (one named run at a time). Same slots and locks as slot.sh;
# the ticket sorts before every numbered ticket, so this run takes the next slot that frees.
# Usage:  bash /home/user/workspace/dk_decisions/round7/lead/g2/slot_front.sh <command and its arguments>
N=${DK_SLOTS:-4}
D=${DK_SLOT_DIR:-/tmp/dk_slots}
Q="$D/q"
mkdir -p "$Q"
t0=$(date +%s)
me="$Q/000000000000.$$"
echo "$$ $(date +%s) FRONT $*" > "$me"
trap 'rm -f "$me"' EXIT
trap 'rm -f "$me"; exit 143' TERM INT HUP
while true; do
  head=$(ls "$Q" 2>/dev/null | head -1)
  if [ "$Q/$head" = "$me" ]; then
    for i in $(seq 1 "$N"); do
      exec 9>"$D/slot_$i.lock"
      if flock -n 9; then
        rm -f "$me"
        w=$(( $(date +%s) - t0 ))
        echo "[slot $i after ${w}s wait, front ticket]" >&2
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
