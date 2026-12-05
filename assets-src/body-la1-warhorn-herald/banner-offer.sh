#!/bin/bash
# THE HERALD'S BANNER, THE OFFERS DRAWN BY THE GAME'S OWN PAGE IN A THROWN-AWAY TREE (banner-offer.py's head).
#   WR=/tmp/wr bash assets-src/body-la1-warhorn-herald/banner-offer.sh
# WR is a worktree of the sha the sheet names, with its own node_modules, NEVER the clone: this script lays an
# offer's keys over the walk's keys THERE, bakes their edges (derive.py), packs (npm run art) and has the game's
# page draw the same two moments of my rides; then it puts the kept keys and their edges back (the tree's pack
# stays the last offer's: the tree is thrown away). Nothing of it is
# committed: the stills go to the clone's out/.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$HERE/../.." && pwd)"
: "${WR:?name the thrown-away tree}"
[ "$(cd "$WR" && pwd)" != "$ROOT" ] || { echo "WR is the clone itself"; exit 1; }
OUT="$ROOT/out/work/bodies-q4/banner"; PART=assets-src/body-la1-warhorn-herald
MOMENTS="${MOMENTS:-wide:4257 phoneUpright:4455}"     # banner-offer-sheet.json's moments
python3 "$HERE/banner-offer.py" keys "$OUT/offers"
mkdir -p "$OUT/kept"; cp "$WR/$PART"/keys/move-[1-4].png "$OUT/kept/"
for offer in kept pole short; do
  cp "$OUT/$( [ $offer = kept ] && echo kept || echo offers/$offer )"/move-[1-4].png "$WR/$PART/keys/"
  (cd "$WR" && python3 $PART/derive.py > "$OUT/derive-$offer.log" 2>&1 && nice npm run art > "$OUT/art-$offer.log" 2>&1)
  for m in $MOMENTS; do
    w="${m%%:*}"; step="${m##*:}"; rm -rf "$OUT/still-$offer-$w"
    (cd "$WR" && npm run view -- --replay "$OUT/herald-$w.json" --tick "$step" --window "$w" --out "$OUT/still-$offer-$w") 2>&1 | grep -E "^view: (PASS|FAIL)" || { echo "no still: $offer $w"; exit 1; }
  done
done
cp "$OUT/kept"/move-[1-4].png "$WR/$PART/keys/"
(cd "$WR" && git checkout -- $PART && git status --short $PART | head -3)
echo "banner-offer: done"
