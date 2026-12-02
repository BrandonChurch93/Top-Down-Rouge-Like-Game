#!/bin/bash
# Stamp 23 of the layout library: the one step in. Run only at the lead's minute, after the text tools and the tool builder's r5_in.sh.
#   bash in23.sh check   says whether the live files are the ones the copy was built from (changes nothing)
#   bash in23.sh go      keeps the live files in /tmp/dk_live_before_s23, moves the copy's in, puts the stamp's section into dk/README.md with the clock
#   bash in23.sh back    puts the kept files back
LIVE=/home/user/workspace/dk_compose; COPY=/tmp/dkx; KEEP=/tmp/dk_live_before_s23; SEC=/tmp/layout_library_builder/README-23.md; NEW=/tmp/layout_library_builder/in23/README.md
FILES="dk/chrome.py dk/tabs2.py dk/tiles.py dk/widgets.py screens/_example_parts.py"
declare -A BEFORE=( [dk/chrome.py]=e5495d7c9ddee089924e52ff3f39b2e1 [dk/tabs2.py]=4d464b4f018e15f99c081a30bb64c5ac [dk/tiles.py]=3bdb121198aaa7eef1b3136841c132d0
  [dk/widgets.py]=8446f283322e096ca43e3b116dc863fc [screens/_example_parts.py]=64765330112af2eb6305edd3c2f8ff63 [dk/README.md]=3e97b8b9b240c3bfb792b040a5982499 )
declare -A AFTER=( [dk/chrome.py]=6919f4f9e24d318d54e45ff090b9765b [dk/tabs2.py]=766c2aa07861becf95389989f52a7447 [dk/tiles.py]=75b45e05401f3ab2496ab552a79949e8
  [dk/widgets.py]=9a971eee0a90fa2b747d5c5453254a2d [screens/_example_parts.py]=24c4c45370c8dd5c22257ba2488d8e87 )
m() { md5sum < "$1" | cut -c1-32; }
check() { ok=0; for f in $FILES dk/README.md; do [ "$(m $LIVE/$f)" = "${BEFORE[$f]}" ] || { echo "CHANGED since the copy was cut: $LIVE/$f $(m $LIVE/$f)"; ok=1; }; done
          for f in $FILES; do [ "$(m $COPY/$f)" = "${AFTER[$f]}" ] || { echo "the copy is not the one counted on: $COPY/$f $(m $COPY/$f)"; ok=1; }; done; return $ok; }
readme() { T="$1" python3 - <<'PY'
import os
T = os.environ['T']; live = open('/home/user/workspace/dk_compose/dk/README.md', encoding='utf-8').read(); sec = open('/tmp/layout_library_builder/README-23.md', encoding='utf-8').read()
assert sec.count('@@STAMP_TIME@@') == 1; sec = sec.replace('@@STAMP_TIME@@', T).rstrip('\n') + '\n\n'
mark = '## 1. The contract of a screen module'; assert live.count('\n' + mark) == 1
foot = 'Last change: '; assert live.count('\n' + foot) == 1
new = live.replace('\n' + mark, '\n' + sec + mark)
new = new.replace('\n' + foot, '\n' + foot + T + " (the twenty-third stamp, release 5: a word never on a rivet, the card tag, heads under a crest, prompts over the view that opened them, the sliver at a window's foot, a place brought to a row, where the letters stand, the READY frame, the sentence body's line count: section 0b). Before it: ")
assert 'section 0b). Before it: Dec 1, 8:45 PM MT' in new
open('/tmp/layout_library_builder/in23/README.md', 'w', encoding='utf-8').write(new)
PY
}
case "$1" in
  check) check && echo "live files are as the copy was cut from; the copy is the one counted on" ;;
  go) check || { echo "STOP: nothing moved"; exit 2; }
      [ -e $KEEP ] && { echo "STOP: $KEEP is there already; nothing moved"; exit 2; }
      T="$(TZ=America/Boise date '+%b %-d, %-I:%M %p MT')"
      readme "$T" || { echo "STOP: the README did not build; nothing moved"; exit 2; }
      mkdir -p $KEEP/dk $KEEP/screens || exit 2
      for f in $FILES dk/README.md; do cp -p $LIVE/$f $KEEP/$f || exit 2; done
      for f in $FILES; do cp $COPY/$f $LIVE/$f || { echo "STOP at $f: run back"; exit 2; }; done
      cp $NEW $LIVE/dk/README.md || { echo "STOP at dk/README.md: run back"; exit 2; }
      for f in $FILES dk/README.md; do echo "$f before ${BEFORE[$f]} after $(m $LIVE/$f)"; done; echo "moved in at $T" ;;
  back) [ -d $KEEP ] || { echo "STOP: no $KEEP"; exit 2; }
      for f in $FILES dk/README.md; do cp -p $KEEP/$f $LIVE/$f || exit 2; echo "$f back $(m $LIVE/$f)"; done ;;
  *) echo "usage: bash in23.sh check | go | back"; exit 2 ;;
esac
