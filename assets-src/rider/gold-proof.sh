#!/bin/bash
# THE GOLD AFTER A RISE, THE PROOF SHEET OF ITS HAND-IN (work/manager/BUILD-43.md, 5, point 6, in the lead's mail
# of Dec 4, 2026, 3:35 AM MT): no aura beside the look, the wide window and the upright phone, the palest and the
# darkest floor, 100 and 300 percent, four stills across the safety, and one with a danger mark under the flecks.
# The look is the game's own (src/world/rider/rig.json, `look`); the page's hand gives three things alone and the
# sheet says each: the rise where the rules gave none (--floor), the ring laid in his own item (the scene's item of
# the form safetyRing, R85, is not listed on this tree), and the ring's width where the data holds no
# revive_aura_across_L yet. Run alone from the repo's root:
#   bash assets-src/rider/gold-proof.sh "<words of the tree>"
set -e
# the ring's width: the data's where this tree holds the name; else the plan's own line (game-plan/LEAD-RULINGS.md,
# LR499, `The aura is <n> L across`), read and not typed
ACROSS=$(python3 - <<'P'
import json, re
s = json.load(open('src/data/settings.json'))
if 'revive_aura_across_L' in s:
    print(s['revive_aura_across_L']['value'])
else:
    hit = [m.group(1) for line in open('game-plan/LEAD-RULINGS.md') if line.startswith('| LR499 ') for m in re.finditer(r'The aura is ([0-9.]+) L across', line)]
    if len(hit) != 1: raise SystemExit('the plan names the aura\'s width not once')
    print(hit[0])
P
)
# the sheet's own picks, no number of the game: the ticks after the rise of the four stills (near its start, the
# breath's least, the breath's most, in the going out); for the still over a danger mark, how many ticks before the
# step the mark is found on the page's rise is said to be, how many ticks after that step the still is taken (the two
# together: the breath's most), and the mark sought: within how many steps of the ride, how near his place its edge
# (L), for how many ticks more it lasts, how wide at the most (L of radius: a lane or a small circle, so that its
# edge crosses the ring)
read TICKS MARK_AGO MARK_AFTER MARK <<<"$(python3 - <<'P'
import json
s = json.load(open('src/data/settings.json')); look = json.load(open('src/world/rider/rig.json'))['look']
hz = s['sim_step_hz']['value']; life = round(s['revive_safety_s']['value'] * hz); breath = round(look['auraBreathS'] * hz); out = round(look['auraOutS'] * hz)
print(f"{breath // 10},{breath // 2},{breath},{life - out // 2} {breath - 2} 2 20000,0.5,3,2")
P
)"
NONE="none=auraGlaze:0,auraHigh:0,ringSlots:0,fleckCount:0"
LOOK="look=ring:1,across:$ACROSS"
RING="ring=ring:1,across:$ACROSS,auraGlaze:0,auraHigh:0,fleckCount:0"
npm run art -- --out out/work/rider/assets > out/work/rider/rim-pack.log 2>&1
git status --short -- public src/world/sheets | grep . && { echo "the proof pack touched the tree"; exit 1; }
P="node src/world/rider/dev/proof.mjs --replay replays/la1-1-none-seed-0.json --floor 2"
for k in wide phoneUpright; do
  w=""; pick=""
  if [ "$k" != wide ]; then w="--window $k"; pick="$k"; fi
  $P $w
  place=$(python3 assets-src/rider/moment-proof.py floor-pick 2 x $pick | sed -n 's/^--place "\(.*\)"$/\1/p')
  $P $w --place "$place" --after "$TICKS" --gold "$NONE;$LOOK;$RING"
done
$P --mark "$MARK" --ago "$MARK_AGO" --after "$MARK_AFTER" --gold "$NONE;$LOOK" --tag mark
python3 assets-src/rider/gold-proof.py "$1" "$ACROSS"
