#!/bin/bash
# Disk guard for the render scripts (Project Planner, Dec 1, 2026).
# Call it before each make.py call of a render script:
#   bash /home/user/workspace/dk_decisions/round7/lead/g2/disk_ok.sh
# It returns at once while DK_MIN_FREE megabytes (350 unless set) are free on the workspace disk.
# With less it waits, writes one line to /tmp/dk_slots/disk_low (the lead watches that file) and to stderr,
# and returns when room is back. It deletes nothing.
MIN=${DK_MIN_FREE:-350}
D=${DK_SLOT_DIR:-/tmp/dk_slots}
said=
while true; do
  free=$(df -m --output=avail /home/user/workspace 2>/dev/null | tail -1 | tr -d ' ')
  [ -z "$free" ] && exit 0
  if [ "$free" -ge "$MIN" ]; then
    [ -n "$said" ] && echo "[disk_ok: room is back, ${free} MB free, $(TZ=America/Boise date '+%-I:%M %p') MT]" >&2
    exit 0
  fi
  if [ -z "$said" ]; then
    said=1
    line="$(TZ=America/Boise date '+%-I:%M:%S %p') MT: ${free} MB free, under ${MIN}; pid $$ waits; caller: $(ps -o args= -p $PPID 2>/dev/null | cut -c1-160)"
    mkdir -p "$D"; echo "$line" >> "$D/disk_low"
    echo "[disk_ok: $line]" >&2
  fi
  sleep 20
done
