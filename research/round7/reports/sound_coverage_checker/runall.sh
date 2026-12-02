#!/bin/sh
# runall.sh <build folder> <outdir>: every check of sound_coverage_checker on one build. Nothing of the writer's is run.
set -e
cd "$(dirname "$0")"
B="$1"; O="$2"; mkdir -p "$O"
for s in plan_side boss_attacks sample desc_flags tiers read kinds stated proposals rulings plan_delta packs_check linecites snd19 snd21; do
  echo "== $s"; python3 $s.py "$B" "$O" | head -${3:-25}
done
