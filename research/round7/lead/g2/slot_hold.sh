#!/bin/bash
# PROPOSAL of the compose tool builder (Dec 1, 2026), for the lead's slot.sh: a hold that binds a waiter of any age.
# The hold file is a line the waiter reads, so a waiter that started under an older slot.sh does not see it.
# This keeper takes the ordinary slots' own locks (slot_1.lock to slot_N.lock), which every waiter, old or new,
# must take before it runs. A render that is running keeps its slot until it ends; the keeper then has it.
# The kept slots (N+1, N+2) are not taken: priority callers pass the hold, as now.
#   bash slot_hold.sh on      take the slots as they come free; returns at once; `state` says how many are held
#   bash slot_hold.sh state   prints  held <k> of <N>
#   bash slot_hold.sh wait    returns when all N are held (every ordinary render has ended)
#   bash slot_hold.sh off     lets the slots go
N=${DK_SLOTS:-4}; D=${DK_SLOT_DIR:-/tmp/dk_slots}; K="$D/keeper"; mkdir -p "$D" "$K"
held() { ls "$K" 2>/dev/null | grep -c '^held_'; }
case "$1" in
  on)
    [ -e "$K/pids" ] && { echo "hold is on already: held $(held) of $N"; exit 0; }
    : > "$K/pids"
    for i in $(seq 1 "$N"); do
      # setsid: the keeper outlives the shell that called `on`
      setsid bash -c 'echo $$ >> "$2/pids"; exec 9>"$1/slot_$3.lock"; flock 9; : > "$2/held_$3"; while true; do sleep 1; done' keeper "$D" "$K" "$i" > /dev/null 2>&1 < /dev/null &
    done
    echo "hold on: held $(held) of $N so far";;
  state) echo "held $(held) of $N";;
  wait) while [ "$(held)" -lt "$N" ]; do sleep 0.5; done; echo "held $N of $N";;
  off)
    [ -e "$K/pids" ] && for p in $(cat "$K/pids"); do kill "$p" 2>/dev/null; done
    rm -f "$K"/held_* "$K/pids"; echo "hold off";;
  *) echo "usage: slot_hold.sh on|state|wait|off"; exit 2;;
esac
