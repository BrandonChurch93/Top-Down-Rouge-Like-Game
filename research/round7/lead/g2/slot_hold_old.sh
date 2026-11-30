#!/bin/bash
# One-off, by the lead, 1:55 PM MT Nov 30, 2026. Holds the ticket queue of slot.sh back until every wrapper
# that started under the old slot.sh (before 1:43:50 PM MT; they hold no ticket and poll the locks once a second)
# has been given a slot, so that the wrappers that have waited longest go first. It places a ticket that sorts
# before every other ticket and carries this script's pid; ticket holders see a live head that is not theirs and
# wait. When no old waiter is left it removes the ticket and ends. If this script dies, the ticket holders clear
# its ticket themselves (slot.sh, the elif branch).
D=/tmp/dk_slots; Q="$D/q"
OLD="5153 10529 12377 13865 18181 20655 24577"
me="$Q/000000000000.$$"
echo "$$ $(date +%s) lead: wrappers that started before the ticket queue go first" > "$me"
trap 'rm -f "$me"' EXIT
trap 'rm -f "$me"; exit 143' TERM INT HUP
while true; do
  waiting=""
  for p in $OLD; do
    hit=0
    for k in 1 2 3 4; do
      if ps --ppid "$p" -o args= 2>/dev/null | grep -qx 'sleep 1'; then hit=1; break; fi
      sleep 0.3
    done
    [ "$hit" = 1 ] && waiting="$waiting $p"
  done
  echo "$(TZ=America/Boise date '+%H:%M:%S') still waiting the old way:${waiting:- none}"
  [ -z "$waiting" ] && break
  sleep 5
done
rm -f "$me"
echo "$(TZ=America/Boise date '+%H:%M:%S') released: the ticket queue moves"
