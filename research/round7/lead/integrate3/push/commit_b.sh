#!/bin/bash
# commit_b.sh : fills {V0-COMMIT}, stages the final plan and commits it. Stops on anything unexpected.
# Usage: bash commit_b.sh [--apply]
set -u
cd /tmp/dk_integrate || exit 9
HERE=/home/user/workspace/dk_decisions/round7/lead/integrate3/push
ME=/home/user/workspace/dk_decisions/round7/plan_assembler
A0=ec5d0c94f53711475fa167742741ca8b45e02ff2
A1=02130a158ad4db075875a3c43fd17ca64f232f30
BASE=6f9caf6e1112793e6d4023deee9e6136d8287dd5
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
echo "START $(now) MT"
[ "$(git rev-parse HEAD)" = "$A1" ] || { echo "STOP: HEAD is not A1"; exit 1; }
[ -z "$(git diff --cached --name-only)" ] || { echo "STOP: something is staged"; exit 1; }
F=game-plan/LEAD-RULINGS.md
N=$(grep -c '{V0-COMMIT}' "$F")
if [ "$N" = "1" ]; then
  [ "${1:-}" = "--apply" ] && sed -i "s/(commit {V0-COMMIT})/(commit ${A0:0:8})/" "$F"
elif [ "$N" != "0" ]; then echo "STOP: $N tokens in $F"; exit 1; fi
echo "token lines left in $F: $(grep -c '{V0-COMMIT}' "$F"); line: $(grep -n "commit ${A0:0:8}" "$F" | cut -c1-12)"
git rev-parse --verify -q "${A0:0:8}^{commit}" >/dev/null || { echo "STOP: short hash not unique"; exit 1; }

# what is changed must be plan paths only
ALIEN=$(git status --porcelain | cut -c4- | rg -v '^(game-plan/.*|PLAN\.md|README\.md|references/[^/]*\.(md|json)|research/round5/audit-scripts/verify_quotes\.py)$' || true)
[ -z "$ALIEN" ] || { echo "STOP: changed outside the plan's paths:"; echo "$ALIEN" | head; exit 1; }

# the tree stage2.patch makes on the base, by a scratch index
export GIT_INDEX_FILE=/tmp/idx_b_check
rm -f "$GIT_INDEX_FILE"
git read-tree "$BASE" && git apply --cached "$ME/stage2.patch" || { echo "STOP: stage2.patch did not apply on the base"; exit 1; }
T2=$(git write-tree)
unset GIT_INDEX_FILE
rm -f /tmp/idx_b_check
echo "tree of stage2.patch on the base: $T2"

if [ "${1:-}" != "--apply" ]; then echo "dry: nothing staged"; exit 0; fi

git add -- PLAN.md README.md game-plan references/REFERENCE-PLAN.md references/ROUND6-ENTRIES.json references/ROUND6-ENTRIES.NOTE.md references/ROUND6-marks.md references/ROUND6-plates.md references/ROUND6-screens-run.md references/SHEETS-PLAN.md research/round5/audit-scripts/verify_quotes.py || { echo "STOP: git add"; exit 1; }
TB=$(git write-tree)
echo "staged tree: $TB; against the patch's tree:"
git diff --stat "$T2" "$TB" | tail -n 3
D=$(git diff --numstat "$T2" "$TB")
[ "$D" = "1	1	game-plan/LEAD-RULINGS.md" ] || { echo "STOP: the staged tree differs from the patch's tree by more than the token line"; echo "$D" | head; exit 1; }
LEFT=$(git status --porcelain | rg -v '^[MA]  ' || true)
[ -z "$LEFT" ] || { echo "STOP: not staged:"; echo "$LEFT" | head; exit 1; }
echo "staged: $(git diff --cached --name-status | cut -c1 | sort | uniq -c | tr '\n' ' ')"
git commit -q -F "$HERE/MSG-B.txt" || { echo "STOP: commit"; exit 1; }
echo "B $(git rev-parse HEAD) $(now) MT"
echo "B $(git rev-parse HEAD)" >> "$HERE/COMMITS-A.txt"
git log -1 --format='%an <%ae>%n%(trailers)' | head -n 3
