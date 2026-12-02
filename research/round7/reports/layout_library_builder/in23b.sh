#!/bin/bash
# Stamp 23B of the layout library (the lead, Dec 2, 12:24 AM MT): dk/widgets.py alone, and dk/README.md.
#   bash in23b.sh check | go | back     (as in23.sh; stamp 23 is kept in /tmp/dk_live_before_s23b)
LIVE=/home/user/workspace/dk_compose; COPY=/tmp/dkx; KEEP=/tmp/dk_live_before_s23b; NEW=/tmp/layout_library_builder/in23b/README.md
FILES="dk/widgets.py"
declare -A BEFORE=( [dk/widgets.py]=9a971eee0a90fa2b747d5c5453254a2d [dk/README.md]=1bce3fe605debcb774eb4b5a8184d837 )
declare -A AFTER=( [dk/widgets.py]=9537e3225eba1e5a1b035a44063fa649 )
m() { md5sum < "$1" | cut -c1-32; }
check() { ok=0; for f in $FILES dk/README.md; do [ "$(m $LIVE/$f)" = "${BEFORE[$f]}" ] || { echo "CHANGED since the copy was cut: $LIVE/$f $(m $LIVE/$f)"; ok=1; }; done
          for f in $FILES; do [ "$(m $COPY/$f)" = "${AFTER[$f]}" ] || { echo "the copy is not the one counted on: $COPY/$f $(m $COPY/$f)"; ok=1; }; done; return $ok; }
readme() { T="$1" python3 - <<'PY'
import os
T = os.environ['T']; live = open('/home/user/workspace/dk_compose/dk/README.md', encoding='utf-8').read(); sec = open('/tmp/layout_library_builder/README-23B.md', encoding='utf-8').read()
assert sec.count('@@STAMP_TIME@@') == 1; sec = sec.replace('@@STAMP_TIME@@', T).rstrip('\n') + '\n\n'
mark = '## 1. The contract of a screen module'; assert live.count('\n' + mark) == 1
foot = 'Last change: '; assert live.count('\n' + foot) == 1
old = ("- A head's word under its crest (B): the word's box stands half of `S.pad_s`, times the Text size, under the\n"
       "  crest's foot; the top of the rule's diamond a quarter of `S.pad_s` under the word's box.\n")
assert live.count(old) == 1
new = live.replace(old, "- A head's word under its crest (B): replaced by stamp 23B, the section after this one (the capitals' top 0.75 of\n"
                        "  `S.pad_s`, times the Text size, under the crest's foot; the rule's diamond 6 device px clear of the capitals' foot).\n")
new = new.replace('\n' + mark, '\n' + sec + mark)
new = new.replace('\n' + foot, '\n' + foot + T + " (stamp 23B: the head under a crest by its ink, the rule's diamond clear of the word, `dk/widgets.py` alone: section 0b). Before it: ")
assert 'section 0b). Before it: Dec 1, 11:41 PM MT' in new
open('/tmp/layout_library_builder/in23b/README.md', 'w', encoding='utf-8').write(new)
PY
}
case "$1" in
  check) check && echo "live files are as the copy was cut from; the copy is the one counted on" ;;
  go) check || { echo "STOP: nothing moved"; exit 2; }
      [ -e $KEEP ] && { echo "STOP: $KEEP is there already; nothing moved"; exit 2; }
      T="$(TZ=America/Boise date '+%b %-d, %-I:%M %p MT')"
      readme "$T" || { echo "STOP: the README did not build; nothing moved"; exit 2; }
      mkdir -p $KEEP/dk || exit 2
      for f in $FILES dk/README.md; do cp -p $LIVE/$f $KEEP/$f || exit 2; done
      for f in $FILES; do cp $COPY/$f $LIVE/$f || { echo "STOP at $f: run back"; exit 2; }; done
      cp $NEW $LIVE/dk/README.md || { echo "STOP at dk/README.md: run back"; exit 2; }
      for f in $FILES dk/README.md; do echo "$f before ${BEFORE[$f]} after $(m $LIVE/$f)"; done; echo "moved in at $T" ;;
  back) [ -d $KEEP ] || { echo "STOP: no $KEEP"; exit 2; }
      for f in $FILES dk/README.md; do cp -p $KEEP/$f $LIVE/$f || exit 2; echo "$f back $(m $LIVE/$f)"; done ;;
  *) echo "usage: bash in23b.sh check | go | back"; exit 2 ;;
esac
