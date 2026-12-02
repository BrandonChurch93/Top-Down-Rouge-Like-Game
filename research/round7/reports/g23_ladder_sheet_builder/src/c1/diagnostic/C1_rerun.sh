#!/bin/bash
# One-command C1 re-run.  Usage:  r6/code/C1_rerun.sh <lands with light companion: "1,2" (LR113) | "1,2,8" | "all"> [out folder] [plate tag]
# Example after a ruling that puts the companion on LA8:  r6/code/C1_rerun.sh 1,2,8 r6/c1rerun ""
set -e
cd /home/user/workspace
L=${1:-1,2}; O=${2:-/home/user/workspace/r6/c1rerun}; T=${3-}
mkdir -p "$O"
C1_LIGHT=$L C1_OUT=$O python3 r6/code/C1_knight_marks.py > "$O/run.log"
C1_LIGHT=$L C1_OUT=$O C1_TAG="$T" python3 r6/code/C1_assemble.py | tail -3
