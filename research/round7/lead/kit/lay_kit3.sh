#!/bin/bash
# lay_kit3.sh <full sha of the sound commit> [--apply]
# After the sound commit is on origin/main: fills plan.commit in config/showcase.json (token PLAN_COMMIT) and commits.
# No push (push_head.sh does that). Without --apply it only checks and prints.
set -u
WT=/tmp/dk_integrate
HERE=/home/user/workspace/dk_decisions/round7/lead/kit
S=${1:-}
APPLY=${2:-}
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
stop() { echo "STOP: $*"; exit 1; }
cd "$WT" || exit 9
echo "START $(now) MT"
[ ${#S} = 40 ] || stop "give the full sha of the sound commit"
[ -z "$(git status --porcelain)" ] || stop "the worktree is not clean"
git fetch -q origin main || stop "fetch"
BASE=$(git rev-parse origin/main); HEAD0=$(git rev-parse HEAD)
echo "HEAD $HEAD0 origin/main $BASE sound commit $S"
[ "$HEAD0" = "$BASE" ] || stop "HEAD is not origin/main"
git merge-base --is-ancestor "$S" HEAD || stop "the sound commit is not in HEAD"
for p in game-plan/SOUND.md game-plan/sound/cues.tsv game-plan/sound/music.tsv PLAN.md AGENTS.md config/showcase.json; do
  git cat-file -e "$S:$p" 2>/dev/null || stop "$p is not in the sound commit"
done
git diff --quiet 5cf695e2 "$S" -- PLAN.md || stop "PLAN.md at the sound commit is not PLAN.md at 5cf695e2"
echo "PLAN.md at the sound commit equals PLAN.md at 5cf695e2; SOUND.md, sound/cues.tsv and sound/music.tsv are in it"
[ "$(grep -o 'PLAN_COMMIT' config/showcase.json | wc -l)" = "1" ] || stop "PLAN_COMMIT must stand once in the config"
[ -z "$(grep -rn 'PLAN_COMMIT' AGENTS.md kit | head -n 1)" ] || stop "PLAN_COMMIT stands outside the config"
[ -z "$(grep -rn 'KIT_COMMIT' AGENTS.md kit config | head -n 1)" ] || stop "KIT_COMMIT is still there"
# every path the kit names under game-plan/ must be in the sound commit
MISS=$(grep -rhoE 'game-plan/[A-Za-z0-9_./-]+' AGENTS.md kit config | sed -E 's/[.,;:)]+$//' | sort -u | while read -r p; do
  case "$p" in */) git cat-file -e "$S:${p%/}" 2>/dev/null || echo "$p";; *) git cat-file -e "$S:$p" 2>/dev/null || echo "$p";; esac; done)
echo "paths under game-plan/ that the kit names and the sound commit lacks: $(echo -n "$MISS" | grep -c . )"
[ -z "$MISS" ] || echo "$MISS" | head -n 20
if [ "$APPLY" != "--apply" ]; then echo "dry: nothing written. END $(now) MT"; exit 0; fi
[ -z "$MISS" ] || stop "paths missing"
sed -i "s/PLAN_COMMIT/${S:0:8}/" config/showcase.json
python3 - <<'EOF' || exit 1
import json
c=json.load(open('config/showcase.json',encoding='utf-8'))
print('plan.commit:', c['plan']['commit'], '| plan.quotesCheckedAt:', c['plan']['quotesCheckedAt'], '| kit.commit:', c['kit']['commit'])
EOF
git add -- config/showcase.json
[ "$(git diff --cached --name-only | tr '\n' ' ')" = "config/showcase.json " ] || stop "the commit holds other files"
[ "$(git diff --cached --numstat | cut -f1,2 | tr '\t' ' ')" = "1 1" ] || stop "more than one line changed"
git commit -q -F "$HERE/MSG-KIT-3.txt" || stop "commit 3"
K3=$(git rev-parse HEAD)
echo "K3 $K3 $(now) MT"
git log -1 --format='%h %an <%ae> | %s%n%(trailers)' | head -n 3
echo "K3 $K3" >> "$HERE/COMMITS-KIT.txt"
echo "status lines: $(git status --porcelain | wc -l)"
echo "END $(now) MT"
