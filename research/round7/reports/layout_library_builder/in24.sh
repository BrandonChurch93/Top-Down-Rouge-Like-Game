#!/bin/bash
# Stamp 24 of the layout library (the lead's lists of Dec 2, 12:53, 12:54, 1:52, 1:58 and 3:05 AM MT, his ruling of 4:10 AM MT): dk/widgets.py, dk/chrome.py, dk/tabs2.py, dk/el.py and dk/README.md.
#   bash in24.sh check | go | back     (as in23b.sh; stamp 23B is kept in /tmp/dk_live_before_s24)
# NOT RUN before the lead's word (after round 3 is received, with release 6 of the tool).
LIVE=/home/user/workspace/dk_compose; COPY=/tmp/layout_library_builder/s24; KEEP=/tmp/dk_live_before_s24; NEW=/tmp/layout_library_builder/in24/README.md
FILES="dk/widgets.py dk/chrome.py dk/tabs2.py dk/el.py"
declare -A BEFORE=( [dk/widgets.py]=9537e3225eba1e5a1b035a44063fa649 [dk/chrome.py]=6919f4f9e24d318d54e45ff090b9765b [dk/tabs2.py]=766c2aa07861becf95389989f52a7447 [dk/el.py]=31cbfbcfc2dd1c4eee98ef0b486a6fad [dk/README.md]=5c7867027639513254d87411d68e3f7d )
declare -A AFTER=( [dk/widgets.py]=92213d8061c6501ae21d49c24aeb9a4c [dk/chrome.py]=ca094fc3f7962f129a3a3ac9c85eb809 [dk/tabs2.py]=5bf4b25b6a820116b1abeac40fbb092c [dk/el.py]=ac509cc2ea77b79bb11115c293ae0716 )
m() { md5sum < "$1" | cut -c1-32; }
check() { ok=0; for f in $FILES dk/README.md; do [ "$(m $LIVE/$f)" = "${BEFORE[$f]}" ] || { echo "CHANGED since the copy was cut: $LIVE/$f $(m $LIVE/$f)"; ok=1; }; done
          for f in $FILES; do [ "$(m $COPY/$f)" = "${AFTER[$f]}" ] || { echo "the copy is not the one counted on: $COPY/$f $(m $COPY/$f)"; ok=1; }; done; return $ok; }
case "$1" in
  check) check && echo "live files are as the copy was cut from; the copy is the one counted on" ;;
  go) check || { echo "STOP: nothing moved"; exit 2; }
      [ -e $KEEP ] && { echo "STOP: $KEEP is there already; nothing moved"; exit 2; }
      T="$(TZ=America/Boise date '+%b %-d, %-I:%M %p MT')"; mkdir -p $(dirname $NEW)
      python3 $COPY/readme24.py "$T" $NEW || { echo "STOP: the README did not build; nothing moved"; exit 2; }
      mkdir -p $KEEP/dk || exit 2
      for f in $FILES dk/README.md; do cp -p $LIVE/$f $KEEP/$f || exit 2; done
      for f in $FILES; do cp $COPY/$f $LIVE/$f || { echo "STOP at $f: run back"; exit 2; }; done
      cp $NEW $LIVE/dk/README.md || { echo "STOP at dk/README.md: run back"; exit 2; }
      for f in $FILES dk/README.md; do echo "$f before ${BEFORE[$f]} after $(m $LIVE/$f)"; done; echo "moved in at $T" ;;
  back) [ -d $KEEP ] || { echo "STOP: no $KEEP"; exit 2; }
      for f in $FILES dk/README.md; do cp -p $KEEP/$f $LIVE/$f || exit 2; echo "$f back $(m $LIVE/$f)"; done ;;
  *) echo "usage: bash in24.sh check | go | back"; exit 2 ;;
esac
