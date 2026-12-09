#!/bin/bash
# O1036, the Censer's curls with a softer line: THE STILLS OF THE SHEET (assets-src/fx-censer/soft_line_sheet.py), from the built game.
# Nothing built, no take (the lead's order of Dec 8, 2026, 10:35 AM MT, (2)).
#
#   python3 assets-src/fx-censer/soft_line_cut.py && python3 assets-src/fx-censer/soft_line_packs.py     (the pieces and the packs' copies)
#   bash assets-src/fx-censer/soft_line_stills.sh [p|d] [wide|phoneUpright] [line, e.g. 066]             (no word: all, ONE RIDE AT A TIME)
#
# One ride a case and a strength of the line: the dev page's rider with the Censer alone (--starter censer --meet 200), stopped at tick TICK,
# BEFORE he rides at the bodies (so that the ring lies on open floor, between two of its beats), the game drawing the game's own pack
# (line 100, today's) or a copy of it with the one frame changed (out/work/soft_line/pack-line<NNN>, soft_line_packs.py). Each still is
# drawn again by the dev page's hand with no ground look, at the scene's cap and at the stronger strength (still.mjs, --groundas).
# The cap is READ BY NAME from src/data/settings.json. PICK 0.45: kit/PROGRESS.md l.1242 (Decision 270).
# Of each still only a CUT about the Censer's middle is kept (CUT_L across, the place read from the still's own facts): out/work/sl_<floor>_<window>/
# line<NNN>-<game|ground0|ground<cap>|ground45>.png and line<NNN>.json; the whole stills and the ride's copy of the pack are removed.
set -u
cd "$(git rev-parse --show-toplevel)"
STRONGER=0.45
TICK=165      # PICK: between two beats of the Censer (it beats every 60 ticks from 0), before the rider's meet at 200
CUT_L=3.4     # PICK: L across the kept cut (the circle is 2.8 L across at the first rank)
CAP=$(node -e "console.log(JSON.parse(require('fs').readFileSync('src/data/settings.json','utf8')).weapon_ground_alpha_max.value)")
CASES="p wide 1.5
p phoneUpright 1.5
d wide 1.1
d phoneUpright 1.1"
echo "$CASES" | while read -r F W LEVEL; do
  [ -n "${1:-}" ] && [ "$1" != "$F" ] && continue
  [ -n "${2:-}" ] && [ "$2" != "$W" ] && continue
  # `built` (asked by name only): the packer's own frame of the built piece in a copy of the pack (soft_line_built_proof.py)
  LINES="100 066 033 000"; [ "${3:-}" = "built" ] && LINES="built"
  for LINE in $LINES; do
    [ -n "${3:-}" ] && [ "$3" != "$LINE" ] && continue
    PACK=public/assets; [ "$LINE" != "100" ] && PACK=out/work/soft_line/pack-line$LINE
    FREE=$(df -m . | awk 'NR==2 {print $4}')
    if [ "$FREE" -lt 1700 ]; then echo "under 1,700 MB free ($FREE): not run"; exit 3; fi
    O=out/work/sl_ride; K=out/work/sl_${F}_${W}
    rm -rf "$O"; mkdir -p "$K"
    node src/world/effects/dev/still.mjs --windows "$W" --level "$LEVEL" --zoom 0.75 --starter censer --meet 200 --tick $((TICK - 1)) --more "$TICK" \
      --groundas "0,$CAP,$STRONGER" --packed "$PACK" --out "$O" > "/tmp/sl_${F}_${W}_${LINE}.log" 2>&1
    X=$?
    rm -rf "$O/assets" "$O/.vite"
    [ "$X" -ne 0 ] && { echo "$F $W line $LINE: exit $X"; exit "$X"; }
    python3 - "$O" "$K" "$LINE" "$TICK" "$CUT_L" "$PACK" <<'P' || exit 4
import json, glob, sys
from PIL import Image
O, K, line, tick, cut_l, pack = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
facts = json.load(open(sorted(glob.glob(O + '/FACTS-*.json'))[0]))
s = [x for x in facts['stills'] if x['tick'] == tick and 'groundAs' in x]
assert len(s) == 1, 'one still with twins wanted'
s = s[0]
cen = [x for x in s['shapes'] if x['look'] == 'censer']
assert len(cen) == 1, 'one Censer shape wanted'
cen = cen[0]
L = s['pxPerL']
half = int(round(cut_l * L / 2))
x0, y0 = int(round(cen['px'])) - half, int(round(cen['py'])) - half
box = (x0, y0, x0 + 2 * half, y0 + 2 * half)
assert x0 >= 0 and y0 >= 0 and box[2] <= s['width'] and box[3] <= s['height'], 'the cut leaves the picture'
files = {'game': s['file']}
for t in s['groundAs']:
    files['ground%d' % round(t['asked'] * 100)] = t['file']
for key, f in files.items():
    Image.open(f).convert('RGB').crop(box).save('%s/line%s-%s.png' % (K, line, key))
said = {'line': line, 'pack': pack, 'tick': s['tick'], 'window': s['window'], 'width': s['width'], 'height': s['height'], 'pxPerL': L, 'box': box,
        'censer': {'px': cen['px'], 'py': cen['py'], 'sizeL': cen['sizeL']}, 'groundShownAt': s['groundShownAt'],
        'groundAs': [{'asked': t['asked'], 'shownAt': t['shownAt']} for t in s['groundAs']], 'riderHurt': s.get('riderHurt'),
        'bodiesInTheCut': sum(1 for b in s['inView'] if box[0] <= b['px'] < box[2] and box[1] <= b['py'] < box[3]),
        'gemsInTheCut': sum(1 for g in s['gems'] if box[0] <= g['px'] < box[2] and box[1] <= g['py'] < box[3]),
        'cuts': {k: 'line%s-%s.png' % (line, k) for k in files}}
json.dump(said, open('%s/line%s.json' % (K, line), 'w'), indent=1)
print('  cut', box, 'bodies in it', said['bodiesInTheCut'], 'hurt', (said['riderHurt'] or {}).get('endAt'))
P
    rm -rf "$O"
    echo "$F $W line $LINE: exit $X; free $(df -m . | awk 'NR==2 {print $4}') MB"
  done
done
