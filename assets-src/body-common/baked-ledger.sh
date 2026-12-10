#!/bin/bash
# THE BAKED EDGE'S RECORD OF MEGABYTES, MADE ANEW ON THIS TREE (assets-src/body-common/proof/baked-ledger.json, which
# tests/world/bodies/baked.test.ts holds against the pack). One command, for whoever joins a tree whose pack is laid
# otherwise than the record's (the lead's word of Dec 6, 2026, 8:28 AM MT: "Mail me the command that makes the record
# anew, so the join can make it too"):
#
#   bash assets-src/body-common/baked-ledger.sh
#
# It packs this tree as it is (the baked side), then the same tree with every recorded part's edge a frame of its own
# again (bake.py --undo: the two-layered side), each with the levels and the picture ledger made of that pack
# (baked-proof.py ledger <baked|two>); then it puts the parts' sources back as git holds them and packs once more, so
# the tree's pack is its own again. WHAT IT LEAVES CHANGED: proof/baked-ledger.json (to commit, with its owner's yes),
# and whatever `npm run art`, the levels and the picture ledger write on any tree (public/assets/, src/world/sheets/
# packs.json, pipeline/art/LEVELS.tsv, pipeline/PICTURE-MEMORY.tsv: the sheets builder's to commit, never this
# script's). It STOPS before it starts where a source of a part is not as git holds it: it would be lost in the
# putting back. It runs three packs: alone, never beside a whole run; some 25 minutes with the finer widths.
#
# THE TWO-LAYERED SIDE ALONE MAY STAND AT OR OVER THE PICTURE LEDGER'S DANGER LINE (the lead's yes of Dec 9, 2026,
# 11:14 AM MT): it is no tree of the game, it is the record's other side, and the picture ledger writes its table
# before it says FAIL, so the side can still be read. Let through: that one fault, on that one side, and said aloud in
# the picture ledger's own words (its figure and the plan's line). On the baked side, and for any other fault on
# either side, the picture ledger's exit stops this script as before.
set -u
cd "$(dirname "$0")/../.." || exit 9
if [ -n "$(git status --porcelain -- assets-src | grep -v 'proof/baked-ledger.json')" ]; then
  echo "STOPPED: assets-src/ is not as git holds it (git status --porcelain -- assets-src)"; exit 2
fi
PICTURES=out/work/baked-ledger-pictures.log
over() {  # true where the side is the two-layered one and the picture ledger's every fault is the peak at or over the danger line
  [ "$1" = two ] || return 1
  local faults; faults=$(grep 'picture-ledger: FAIL  ' "$PICTURES")
  [ -n "$faults" ] && [ -z "$(printf '%s\n' "$faults" | grep -v 'stands at or over the danger line')" ] || return 1
  echo "LET THROUGH on the two-layered side, which is no tree of the game: $faults"
}
made() {  # the pack, the levels and the picture ledger of the tree as it stands; then the record's side
  nice npm run art >/dev/null 2>out/work/baked-ledger-art.log || { echo "STOPPED: npm run art ($1): out/work/baked-ledger-art.log"; return 1; }
  nice node pipeline/art/dev/levels.mjs --write >/dev/null || { echo "STOPPED: the levels ($1)"; return 1; }
  nice node src/app/doorways/picture-memory.mjs >"$PICTURES" || over "$1" || { echo "STOPPED: the picture ledger ($1): $PICTURES"; return 1; }
  [ "$1" = again ] || python3 assets-src/body-common/baked-proof.py ledger "$1" || { echo "STOPPED: the record's side $1"; return 1; }
}
mkdir -p out/work
made baked || exit 1
PARTS=$(python3 -c "import json; print(' '.join(sorted(json.load(open('assets-src/body-common/proof/baked-ledger.json'))['parts'])))")
python3 assets-src/body-common/bake.py --undo $PARTS >/dev/null || { echo "STOPPED: bake.py --undo"; exit 1; }
made two; TWO=$?
# the sources back as git holds them, whatever the two-layered side said
for p in $PARTS; do git checkout -q -- "assets-src/$p" && git clean -fdq -- "assets-src/$p"; done
find assets-src -name __pycache__ -prune -exec rm -rf {} +
[ $TWO = 0 ] || exit 1
made again || exit 1
if [ -n "$(git status --porcelain -- assets-src | grep -v 'proof/baked-ledger.json')" ]; then echo "STOPPED: assets-src/ was not put back whole"; exit 3; fi
python3 - <<'PY'
import json
r = json.load(open('assets-src/body-common/proof/baked-ledger.json'))
print(f"the record made anew: {len(r['parts'])} parts; baked on {r['baked']['tree'][:8]}: land 1 {r['baked']['la1Bytes']} B, peak {r['baked']['peakMB']} MB; two-layered: land 1 {r['two']['la1Bytes']} B, peak {r['two']['peakMB']} MB")
PY
