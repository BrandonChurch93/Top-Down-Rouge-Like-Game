#!/bin/bash
# load_lead.sh <step> : the lead's part of round 4's load (Project Planner, Dec 2, 2026).
#   hold            : create the hold, say what still runs in a slot
#   pair            : the text tools' round 4 pair and its two test files over the live tree (md5s checked first)
#   lib <dir> <md5 of widgets.py> : stamp 24 from the library builder's folder <dir> (widgets.py chrome.py tiles.py tabs2.py
#                     and whatever else of dk/ he names is copied by hand after); hud.py, measure.py, strings.py are never taken from there
#   md5             : the live md5s
#   release         : remove the hold
set -u
LIVE=/home/user/workspace/dk_compose; H=$(cd "$(dirname "$0")" && pwd); BK=$H/back_live; mkdir -p "$BK"
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
case "${1:-}" in
hold)
  touch /tmp/dk_slots/hold; echo "hold on at $(now) MT"; ls /tmp/dk_slots/q 2>/dev/null | head; pgrep -af "compose.py|make.py|chrom" | grep -v pgrep | cut -c1-160 | head -8; echo "(end of what runs)";;
pair)
  S=/tmp/text_tools_builder/nb/dk
  chk() { m=$(md5sum "$1" | cut -d' ' -f1); [ "$m" = "$2" ] || { echo "STOP: $1 is $m, not $2"; exit 3; }; }
  chk $S/measure.py 934a860806393c29b8ac3b006636653d; chk $S/strings.py dc9c1034570dea68cb40622561c07cd8
  chk $S/tests/test_sentence_break.py 0d117758416bb44fb94bbf79fbe85b0f; chk $S/tests/test_tab_rule.py a5e7b066cb7f027d3a9255f4288a80f1
  for f in measure.py strings.py tests/test_sentence_break.py tests/test_tab_rule.py; do
    mkdir -p "$BK/dk/$(dirname $f)"; cp -p "$LIVE/dk/$f" "$BK/dk/$f.before_r4"; chmod u+w "$LIVE/dk/$f"; cp "$S/$f" "$LIVE/dk/$f" || { echo "STOP: $f not copied"; exit 3; }; done
  chmod 444 "$LIVE/dk/measure.py" "$LIVE/dk/strings.py"   # the live text tools stay read only (frozen since 1:36 AM MT, Dec 2)
  for f in tests/test_line_rule.py tests/test_longest_key.py; do [ -f "$S/$f" ] && cp "$S/$f" "$LIVE/dk/$f"; done
  echo "pair live at $(now) MT"; md5sum $LIVE/dk/measure.py $LIVE/dk/strings.py $LIVE/dk/tests/test_sentence_break.py $LIVE/dk/tests/test_tab_rule.py $LIVE/dk/tests/test_line_rule.py $LIVE/dk/tests/test_longest_key.py 2>&1 | sed "s#$LIVE/##";;
lib)
  D=$2; W=$3
  m=$(md5sum "$D/widgets.py" | cut -d' ' -f1); [ "$m" = "$W" ] || { echo "STOP: $D/widgets.py is $m, not $W"; exit 3; }
  for f in widgets.py chrome.py tiles.py tabs2.py; do
    [ -L "$D/$f" ] && { echo "STOP: $D/$f is a link"; exit 3; }
    cp -p "$LIVE/dk/$f" "$BK/dk/$f.before_r4"; cp "$D/$f" "$LIVE/dk/$f"; done
  echo "library live at $(now) MT"; md5sum $LIVE/dk/widgets.py $LIVE/dk/chrome.py $LIVE/dk/tiles.py $LIVE/dk/tabs2.py $LIVE/dk/hud.py | sed "s#$LIVE/##"
  echo "other files of dk/ that differ from the builder's folder (not copied by this step):"
  for f in $(cd "$D" && ls *.py *.md 2>/dev/null); do [ -L "$D/$f" ] && continue; cmp -s "$D/$f" "$LIVE/dk/$f" || echo "  differs: $f"; done;;
md5)
  echo "live at $(now) MT"; (cd $LIVE && md5sum dk/measure.py dk/strings.py compose.py rules.json parts/parts.json lay.py dk/widgets.py dk/chrome.py dk/tiles.py dk/tabs2.py dk/hud.py)
  python3 -c "import json; print('ids', len(json.load(open('$LIVE/parts/parts.json'))))";;
release)
  rm -f /tmp/dk_slots/hold; echo "hold off at $(now) MT";;
*) echo "usage: load_lead.sh hold|pair|lib <dir> <md5>|md5|release";;
esac
