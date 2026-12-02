#!/bin/bash
# The library's one step of the kit switch. Run only at the lead's hour, after the tool and parts/ are in.
#   bash switch_library.sh check   says whether the live files are the ones the copy was built from (changes nothing)
#   bash switch_library.sh go      keeps the live files, moves the copy's in, stamps the README with the clock
#   bash switch_library.sh back    puts the kept files back
LIVE=/home/user/workspace/dk_compose; COPY=/tmp/dkx; KEEP=/tmp/dk_live_before_s16
FILES="dk/chrome.py dk/shapes.py dk/tabs2.py dk/tiles.py dk/widgets.py screens/_example_parts.py"
declare -A BEFORE=( [dk/chrome.py]=585df062cce06a811db87598c193793e [dk/shapes.py]=8967365a4d7d0df84595de708c73ecc9 [dk/tabs2.py]=643c5ff830a63db4e9526e77f57af886
  [dk/tiles.py]=65369d89be11f56e5c556053da82a65d [dk/widgets.py]=ac8fa11a8aff57258a1a54e0fb85e53a
  [screens/_example_parts.py]=e77684fd2d4702fbb64833c1ad7e0e15 [dk/README.md]=25d2684a6e615b7a308c2743735ce1c9 )
m() { md5sum < "$1" | cut -c1-32; }
check() { ok=0; for f in $FILES dk/README.md; do [ "$(m $LIVE/$f)" = "${BEFORE[$f]}" ] || { echo "CHANGED since the copy was cut: $LIVE/$f $(m $LIVE/$f)"; ok=1; }; done; return $ok; }
case "$1" in
  check) check && echo "live files are as the copy was cut from"; for f in $FILES; do echo "$f live $(m $LIVE/$f) copy $(m $COPY/$f)"; done ;;
  go) check || { echo "STOP: nothing moved"; exit 2; }
      [ -e $KEEP ] && { echo "STOP: $KEEP is there already; nothing moved"; exit 2; }
      mkdir -p $KEEP/dk $KEEP/screens || exit 2
      for f in $FILES dk/README.md; do cp -p $LIVE/$f $KEEP/$f || exit 2; done
      T="$(TZ=America/Boise date '+%b %-d, %-I:%M %p MT')"
      nice python3 -B /tmp/readme_stamp.py "$T" || { echo "STOP: the README did not build; nothing moved"; exit 2; }
      for f in $FILES dk/README.md; do cp $COPY/$f $LIVE/$f || { echo "STOP at $f: run back"; exit 2; }; done
      for f in $FILES dk/README.md; do echo "$f before ${BEFORE[$f]} after $(m $LIVE/$f)"; done; echo "moved in at $T" ;;
  back) [ -d $KEEP ] || { echo "STOP: no $KEEP"; exit 2; }
      for f in $FILES dk/README.md; do cp -p $KEEP/$f $LIVE/$f || exit 2; echo "$f back $(m $LIVE/$f)"; done ;;
  *) echo "usage: bash switch_library.sh check | go | back"; exit 2 ;;
esac
