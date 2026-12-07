#!/bin/bash
# The 48 still jobs of the sheet of row O1895 (weapons_palettes_sheet.py), two at once, never beside a tsc or a packer:
# four weapons, two floors, three palettes, each with the weapon's look and with it painted by nothing (the twin).
# The tick and the place of each case are read from weapons-palettes-places.json (made by the sheet's first passes);
# the stand-in mark is a copy of a mark of a ride (weapons-palettes-mark-scan.json: the scan of the dev page the sheet used, a copy of out/work/tf_scan2/tellscan-wide.json)
# Run from the clone's root: bash assets-src/fx-bell/weapons_palettes_stills.sh ; then the sheet's script.
# The same jobs make the AFTER sheet when the mark's lines are drawn over the looks (the lead's ruling of Dec 7, 2026, 1:13 AM MT).
cd "$(dirname "$0")/../.." || exit 1
PLACES=assets-src/fx-bell/weapons-palettes-places.json
LOGS=${WM_LOGS:-/tmp/wm-logs}; mkdir -p "$LOGS"
one() {
  local W=$1 L=$2 P=$3 H=$4 T T0 DX DY MEET CX PF="" HF="" OUT
  read -r T T0 DX DY MEET < <(python3 -c "
import json;p=json.load(open('$PLACES'))['${W}_${L}']
print(p['tick'],p['laidAt'],p['dxL'],p['dyL'],'--meet 900' if p['meet'] else 'none')")
  [ "$MEET" = none ] && MEET=""
  # the mark's middle stands its own radius to the right of the effect's point, so that its rim runs through it
  CX=$(python3 -c "
import json;r=next(c['hazard']['shape']['r'] for c in json.load(open('assets-src/fx-bell/weapons-palettes-mark-scan.json'))['copies'] if c['kind']=='circle')
print(round($DX+r,4))")
  [ "$P" != default ] && PF="--palette $P"
  [ "$H" = hid ] && HF="--hide $W"
  OUT=out/work/wm_${W}_${L}_${P}_$H
  # shellcheck disable=SC2086
  node src/world/effects/dev/still.mjs --windows wide --level "$L" --zoom 0.75 --starter "$W" $MEET --tick $((T0-1)) --more "$T" --marksat "$T0" --marksstand "circle,$CX,$DY,0.5" --marksfrom assets-src/fx-bell/weapons-palettes-mark-scan.json $PF $HF --packed public/assets --out "$OUT" > "$LOGS/p2_${W}_${L}_${P}_$H.log" 2>&1
  echo "$W $L $P $H exit $? $(TZ=America/Boise date +%T)"
  rm -rf "$OUT/assets" "$OUT/.vite" "$OUT"/level-wide-t$((T0-1))-*.png
}
for W in thunder_bell frost_horn fireball rune_stones; do for L in 1.5 1.1; do for P in default red_green blue_yellow; do
  one "$W" "$L" "$P" with & one "$W" "$L" "$P" hid & wait
done; done; done
echo ALL DONE
