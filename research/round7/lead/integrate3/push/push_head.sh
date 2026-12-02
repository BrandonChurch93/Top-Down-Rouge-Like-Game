#!/bin/bash
# Pushes the worktree's HEAD to origin main. Prints clock reads before and after.
cd /tmp/dk_integrate || exit 9
echo "START $(TZ=America/Boise date '+%-I:%M:%S %p') MT HEAD $(git rev-parse HEAD)"
git push origin HEAD:main 2>&1 | tr '\r' '\n' | tail -n 15
echo "EXIT ${PIPESTATUS[0]}"
git fetch origin main 2>&1 | tail -n 1
echo "END $(TZ=America/Boise date '+%-I:%M:%S %p') MT origin/main $(git rev-parse origin/main) FETCH_HEAD $(git rev-parse FETCH_HEAD)"
