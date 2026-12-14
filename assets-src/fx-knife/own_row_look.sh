#!/bin/bash
# assets-src/fx-knife/own_row_look.sh
# A SMALL SHEET OF WHAT A TOUCH WINDOW'S PLAYER SEES ON THE WINDOW'S OWN CAP ROW: one knife at the end of its line on its last
# tick, beside the same px of the window on the tick after. Row O2569, Dec 14, 2026. A working look. IT PROVES NOTHING OF THE HOLD: no set
# BEFORE and no set NONE exist on a window's own row (line_end_sheet.py, which measures the hold, wants all three sets).
#
# WHAT IT READS, and nothing else: ONE set of two stills made by the stills tool on the window's own row,
#   node src/world/effects/dev/still.mjs --level <level> --windows <word> --caprow window --packed public/assets --out <dir>
#        --bare --keepshots --keys <tick>:knife@<n>+<n+1> --keysshare 1
#   lying, as the set's maker moved it, under out/work/knife-o2569/<word>-ownrow/after/ with the list of its sums
#   out/work/knife-o2569/<word>-ownrow/after.md5 beside the folder (out/ is the clone's ignored folder):
#   the record keys-<word>-bare.json and the two stills it names. Every figure of the game on the sheet (the ticks, the window's
#   size, the seed, the ride's words, the knife's place and its line's end) is READ FROM THAT RECORD; none is typed here.
#   AND, as the caller names them: THE SEARCH'S LIST of the same window on its own row (the stills tool's --shotscan file,
#   shotscan-<word>.json), from which the knife's LAST tick is read; and EITHER the measures file of this window's sheet
#   ridden on the computer's cap row (assets-src/fx-knife/proof/line-end-<word>.measures.json, written by
#   line_end_sheet.py) OR the word none.
# WHAT IT HOLDS BEFORE IT MAKES ANYTHING, each a STOP: the list of sums is at the md5 the caller gives; each of the three files
#   is at its sum in that list; each still is at the sha256 and the size the record gives; the record's rideAs names the
#   window's own cap row; the first still lists the knife of the id given and the second lists no missile; the second still is
#   the next tick; the knife's place lies inside the window and inside the cut; its folder is not there already;
#   the search's list is of this window, its rideAs names the window's own cap row, it lists the knife of the id given
#   once, and that knife's last tick there IS the first still's tick (so the words the knife's last tick are held by a
#   read); where a measures file is named, it is there, it is of this window and it says every record of it rode the
#   computer's cap row. Where the word none is given the sheet says the hold is NOT proved on this row and names no
#   other sheet.
# WHAT THE SAME CUT IS: the same px of the window on both ticks, NOT the same place of the ground: the view moves
#   between the ticks (STATED), so the ground under the cut is not the same ground. The sheet says so on its face.
# WHAT IT PROVES, on the DRAWN stills, BEFORE the sheet is written: THE TWO CUTS DIFFER and the two whole stills differ
#   (`compare -metric AE`, whose exit 1 says two pictures are not one; its own word is written on the sheet and in the
#   facts). Where the two cuts do not differ it is a STOP and no sheet is made. The px that differ are the knife's AND
#   the lanes' AND whatever else a tick moved: with no NONE they are not told apart, and the sheet says so on its face.
# EVERY FILE IT WRITES, all under ONE new folder OUT = out/work/knife-o2569/sheet-<word>-ownrow-whole (with words of a fresh eye's
#   faults) or out/work/knife-o2569/sheet-<word>-ownrow-first (a first making, none said: the sheet that says them is
#   written beside it, never over it), or, for a dry read of the WHOLE text, the folder under /tmp the caller names as its eighth word, nothing written in the tree:
#     OUT/cut-t<the first tick>.png and OUT/cut-t<the next tick>.png   the two cuts at the still's own size, not smoothed
#     OUT/Dusk Knight - The Runners knife at its lines end <the window> on its own cap row tick <t> beside tick <t+1> one knife a working look - <W>x<H>.jpg
#     OUT/line-end-<word>-ownrow.look.json                              the facts of the sheet
#     OUT/parts/: title.png, c1.png, c2.png, cell1.png, cell2.png, gapv.png, gaph.png, rowB.png, s1.png, s2.png, sc1.png,
#       sc2.png, scell1.png, scell2.png, w1.png to w7.png (the words, a paragraph a piece), words.png, rowC.png (the pieces the sheet is laid from; they stay)
#   WHY A PARAGRAPH A PIECE: the picture tool refuses a piece of words where half its pointsize times the count of its letters
#   passes its Width limit (`magick -list resource`; coders/caption.c of ImageMagick 7.1.2-18), whatever the piece's width in
#   px. The script reads that limit and holds every piece of words against it, the caller's words of the faults BEFORE the
#   folder is made: a STOP in plain words, and no piece left half laid.
#   It turns no file of the tree, removes nothing, stages nothing. No git, no node, no python, no browser: ImageMagick (`magick`,
#   `compare`), jq, awk, md5sum, sha256sum.
# Run from the repository's root:
#   bash assets-src/fx-knife/own_row_look.sh <the window's word> <the id of the knife> <the tree's full sha> <the md5 of the set's after.md5> <the search's list> <the measures file | none> ["what a fresh eye would fault"] [the dry read's folder under /tmp]
set -u
stop() { echo "STOP: $*"; exit 3; }
[ $# -ge 6 ] || stop "wanted: <the window's word> <the id of the knife> <the tree's full sha> <the md5 of the set's after.md5> <the search's list> <the measures file | none> [\"what a fresh eye would fault\"] [the dry read's folder under /tmp]"
WORD=$1; ID=$2; TREE=$3; SUMSUM=$4; LIST=$5; MEAS=$6; FAULTS=${7:-}; DRY=${8:-}; case "$DRY" in ""|/tmp/*) ;; *) stop "the eighth word, the dry read's folder, lies under /tmp or is not given: $DRY";; esac
case "$WORD" in
  phoneUpright) WHERE="the upright phone";;
  phoneSideways) WHERE="the sideways phone";;
  ipad) WHERE="the iPad";;
  *) stop "the window's word $WORD: phoneUpright, phoneSideways or ipad, the touch windows, is wanted";;
esac
case "$ID" in ''|*[!0-9]*) stop "the knife's id $ID is no whole number";; esac
case "$FAULTS" in *%*|*\\*|@*) stop "the words of the faults hold a sign the caption would read as its own (a percent sign, a backslash, a first at-sign)";; esac
case "$TREE" in *[!0-9a-f]*) stop "the tree's sha $TREE is no full sha";; esac
[ ${#TREE} = 40 ] || stop "the tree's sha $TREE is no full sha"
# PICK: the plan and the kit are silent on the lay of a look sheet (kit/FAULTS.md l.1 to l.17 name the kinds a fresh eye faults, no
# sheet's sizes). These five are THE SHEET'S OWN, no figure of the game: the side of the cut in px of the still; how many
# times the cut is shown, not smoothed; the part of its size a whole still is shown at; the gap between cells; the font.
# Undo: turn them here; nothing else reads them.
CUT=240
TIMES=4
PART=3
GAP=20
FONT=DejaVu-Sans
W=out/work/knife-o2569
SET=$W/$WORD-ownrow/after
SUMS=$W/$WORD-ownrow/after.md5
REC=$SET/keys-$WORD-bare.json
if [ -n "$DRY" ]; then OUT=$DRY; elif [ -z "$FAULTS" ]; then OUT=$W/sheet-$WORD-ownrow-first; else OUT=$W/sheet-$WORD-ownrow-whole; fi
P=$OUT/parts
for t in magick compare jq awk md5sum sha256sum; do command -v $t > /dev/null || stop "$t is not on this seat"; done
LIMW=$(magick -list resource | awk '/Width:/ { v = $2; sub(/P$/, "", v); print v }')
NOSTAMP="-define png:exclude-chunks=date,time"
case "$LIMW" in ''|*[!0-9]*) stop "the picture tool's Width limit is not read as a whole number of px ($LIMW)";; esac
fits() { [ $(( $(printf '%s' "$1" | wc -c) * $2 / 2 + 1 )) -lt "$LIMW" ]; }
test -f package.json && test -d assets-src/fx-knife || stop "run from the repository's root"
test -f "$SUMS" || stop "$SUMS is not there"
test "$(md5sum < "$SUMS" | cut -c1-32)" = "$SUMSUM" || stop "$SUMS is not at $SUMSUM"
test -f "$REC" || stop "$REC is not there"
test -f "$LIST" || stop "the search's list $LIST is not there"
[ "$MEAS" = none ] || test -f "$MEAS" || stop "the measures file $MEAS is not there (the word none says there is none)"
( cd "$SET" && md5sum --quiet -c ../after.md5 ) || stop "a file of the set is not at its sum in $SUMS"
test ! -e "$OUT" || stop "$OUT is there already"
jq -e --argjson id "$ID" '(.stills | length) == 2 and (.stills[0].shots | any(.id == $id)) and (.stills[1].shots | length) == 0 and .stills[1].tick == .stills[0].tick + 1 and .stills[0].share == .stills[1].share and .stills[0].bare and .stills[1].bare and .stills[0].window == .stills[1].window and .stills[0].width == .stills[1].width and .stills[0].height == .stills[1].height' "$REC" > /dev/null \
  || stop "the record is not two bare stills of one window, the first listing knife $ID, the second the next tick with no missile"
test "$(jq -r '.stills[0].window' "$REC")" = "$WORD" || stop "the record's window is not $WORD"
jq -e '.rideAs | test("cap row (phone|ipad) by the window rule")' "$REC" > /dev/null || stop "the record's rideAs does not name the window's own cap row"
F1=$SET/$(jq -r '.stills[0].file | split("/") | last' "$REC")
F2=$SET/$(jq -r '.stills[1].file | split("/") | last' "$REC")
test -f "$F1" && test -f "$F2" || stop "a still the record names is not in $SET"
test "$(sha256sum < "$F1" | cut -c1-64)" = "$(jq -r '.stills[0].sha256' "$REC")" || stop "$F1 is not at the record's sha256"
test "$(sha256sum < "$F2" | cut -c1-64)" = "$(jq -r '.stills[1].sha256' "$REC")" || stop "$F2 is not at the record's sha256"
T1=$(jq -r '.stills[0].tick' "$REC"); T2=$(jq -r '.stills[1].tick' "$REC")
test "$(jq -r '.window' "$LIST")" = "$WORD" || stop "the search's list is not of the window $WORD"
jq -e '.rideAs | test("cap row (phone|ipad) by the window rule")' "$LIST" > /dev/null || stop "the search's list does not name the window's own cap row"
[ "$(jq -r --argjson id "$ID" '[.begun[] | select(.id == $id)] | length' "$LIST")" = 1 ] || stop "the search's list does not list knife $ID once"
LAST=$(jq -r --argjson id "$ID" '.begun[] | select(.id == $id) | .last' "$LIST")
[ "$LAST" = "$T1" ] || stop "the first still's tick $T1 is not knife $ID's last tick by the search's list ($LAST)"
LISTSUM=$(md5sum < "$LIST" | cut -c1-32)
if [ "$MEAS" = none ]; then
  MEASSUM=none
  HOLDW="Whether the knife is held back at its line's end is NOT PROVED on this row, and this sheet names no other sheet for it."
else
  test "$(jq -r '.theWindowsWord' "$MEAS")" = "$WORD" || stop "the measures file is not of the window $WORD"
  jq -e '.everyRecordSaysTheCapRowIsTheComputers == true' "$MEAS" > /dev/null || stop "the measures file does not say every record of it rode the computer's cap row"
  MEASSUM=$(md5sum < "$MEAS" | cut -c1-32)
  HOLDW="That the knife is held back at its line's end is NOT proved on this row. The caller names the measures of this window's sheet ridden on the COMPUTER'S cap row, where it is measured: $MEAS (md5 $MEASSUM)."
fi
SW=$(jq -r '.stills[0].width' "$REC"); SH=$(jq -r '.stills[0].height' "$REC")
SHARE=$(jq -r '.stills[0].share' "$REC"); SEED=$(jq -r '.seed' "$REC"); RIDEAS=$(jq -r '.rideAs' "$REC")
test "$(magick identify -format '%w %h' "$F1")" = "$SW $SH" || stop "$F1 is not $SW by $SH"
test "$(magick identify -format '%w %h' "$F2")" = "$SW $SH" || stop "$F2 is not $SW by $SH"
BY=$(jq -r --argjson id "$ID" '.stills[0].shots[] | select(.id == $id) | .by' "$REC")
LX=$(jq -r --argjson id "$ID" '.stills[0].shots[] | select(.id == $id) | .lineEndPx[0]' "$REC")
LY=$(jq -r --argjson id "$ID" '.stills[0].shots[] | select(.id == $id) | .lineEndPx[1]' "$REC")
GX=$(jq -r --argjson id "$ID" '.stills[0].shots[] | select(.id == $id) | .groundPx[0]' "$REC")
GY=$(jq -r --argjson id "$ID" '.stills[0].shots[] | select(.id == $id) | .groundPx[1]' "$REC")
NSHOTS=$(jq -r '.stills[0].shots | length' "$REC")
NIN=$(jq -r --argjson w "$SW" --argjson h "$SH" '[.stills[0].shots[] | select(.groundPx[0] >= 0 and .groundPx[0] < $w and .groundPx[1] >= 0 and .groundPx[1] < $h)] | length' "$REC")
ALL=$(jq -r '.stills[0].shots[] | [.id, .groundPx[0], .groundPx[1]] | @tsv' "$REC" | awk -F'\t' '{ printf "%sknife %d at %.2f, %.2f", (NR > 1 ? "; " : ""), $1, $2, $3 }')
set -- $(awk -v lx="$LX" -v ly="$LY" -v gx="$GX" -v gy="$GY" -v c="$CUT" -v w="$SW" -v h="$SH" 'BEGIN {
  x = int(lx + 0.5) - int(c / 2); y = int(ly + 0.5) - int(c / 2); x0 = x; y0 = y
  if (x0 > w - c) x0 = w - c; if (x0 < 0) x0 = 0; if (y0 > h - c) y0 = h - c; if (y0 < 0) y0 = 0
  inwin = (gx >= 0 && gx < w && gy >= 0 && gy < h) ? 1 : 0
  incut = (gx >= x0 && gx < x0 + c && gy >= y0 && gy < y0 + c) ? 1 : 0
  printf "%d %d %d %d %d %d %.2f %.2f %.2f %.2f\n", x0, y0, x0 - x, y0 - y, inwin, incut, lx, ly, gx, gy }')
X0=$1; Y0=$2; MX=$3; MY=$4; INWIN=$5; INCUT=$6; LXR=$7; LYR=$8; GXR=$9; GYR=${10}
[ "$INWIN" = 1 ] || stop "knife $ID lies at $GXR, $GYR, outside the window of $SW by $SH: follow a knife the window shows"
[ "$INCUT" = 1 ] || stop "knife $ID at $GXR, $GYR lies outside the cut of $CUT px at $X0, $Y0"
[ "$SW" -ge "$CUT" ] && [ "$SH" -ge "$CUT" ] || stop "the still is smaller than the cut"
X1=$((X0 + CUT - 1)); Y1=$((Y0 + CUT - 1)); BIG=$((CUT * TIMES)); SWS=$((SW / PART)); TW=$((BIG * 2 + GAP)); WW=$((TW - SWS * 2 - GAP * 2))
[ "$WW" -ge 400 ] || stop "no room for the words beside the whole stills ($WW px)"
if [ -z "$FAULTS" ]; then FWORDS="WHAT A FRESH EYE WOULD FAULT: none said here: this is the sheet's first making, for the eyes of the one who reads it; the sheet that says them is written beside this one."; else FWORDS="WHAT A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number): $FAULTS"; fi
fits "$FWORDS" 20 || stop "the words of the faults are too many for one piece of words at pointsize 20 (the picture tool's Width limit $LIMW): say them shorter"
mkdir -p "$P" || stop "$P is not made"
echo "begun $(TZ=America/Boise date); the set $SET; the list of sums at $SUMSUM; the record $(md5sum < "$REC" | cut -c1-32); the search's list $LIST at $LISTSUM, knife $ID's last tick there $LAST; the measures file $MEAS at $MEASSUM; $(magick -version | sed -n '1p' | cut -c1-60)"
echo "the stills: $F1 (tick $T1) and $F2 (tick $T2), $SW by $SH; knife $ID of $NSHOTS listed, $NIN inside the window; its place $GXR, $GYR; its line's end $LXR, $LYR; the cut ${CUT}x${CUT} at $X0, $Y0 (moved by $MX, $MY px to stand inside the window)"
C1=$OUT/cut-t$T1.png; C2=$OUT/cut-t$T2.png
magick "$F1" -crop "${CUT}x${CUT}+${X0}+${Y0}" +repage $NOSTAMP "$C1" || stop "the cut of tick $T1 is not made"
magick "$F2" -crop "${CUT}x${CUT}+${X0}+${Y0}" +repage $NOSTAMP "$C2" || stop "the cut of tick $T2 is not made"
test "$(magick identify -format '%w %h' "$C1")" = "$CUT $CUT" && test "$(magick identify -format '%w %h' "$C2")" = "$CUT $CUT" || stop "a cut is not $CUT by $CUT"
DC=$(compare -metric AE "$C1" "$C2" null: 2>&1); EC=$?
[ "$EC" = 1 ] || stop "THE TWO CUTS DO NOT DIFFER, or compare failed (its exit $EC, its word: $DC): no sheet"
DW=$(compare -metric AE "$F1" "$F2" null: 2>&1); EW=$?
[ "$EW" = 1 ] || stop "THE TWO WHOLE STILLS DO NOT DIFFER, or compare failed (its exit $EW, its word: $DW): no sheet"
echo "PROVED on the drawn stills: the two cuts differ (compare -metric AE: exit $EC, its word: $DC, of $((CUT * CUT)) px); the two whole stills differ (exit $EW, its word: $DW, of $((SW * SH)) px)"
words() { fits "$3" "$2" || stop "a piece of words passes the picture tool's bound (half the pointsize $2 times its letters against the Width limit $LIMW): $4"; magick -background white -fill black -font "$FONT" -pointsize "$2" -size "${1}x" caption:"$3" -colorspace sRGB $NOSTAMP PNG24:"$4" || stop "a piece of words is not made: $4"; }
words "$TW" 30 "Dusk Knight. A working look. The Runner's knife at its line's end, $WHERE ON ITS OWN CAP ROW: ONE knife of $NSHOTS, tick $T1 beside tick $T2. NOTHING OF THE HOLD IS PROVED HERE." "$P/title.png"
words "$BIG" 22 "TICK $T1, knife $ID's last tick, read from the search's list: the cut of ${CUT}x${CUT} px about its line's end, $TIMES times, not smoothed" "$P/c1.png"
words "$BIG" 22 "TICK $T2, the tick after, no missile listed: the same px of the window (NOT the same place of the ground), $TIMES times, not smoothed" "$P/c2.png"
magick "$P/c1.png" \( "$C1" -filter point -resize "${BIG}x${BIG}" \) -colorspace sRGB -background white -append $NOSTAMP "$P/cell1.png" || stop "cell 1 is not made"
magick "$P/c2.png" \( "$C2" -filter point -resize "${BIG}x${BIG}" \) -colorspace sRGB -background white -append $NOSTAMP "$P/cell2.png" || stop "cell 2 is not made"
magick -size "${GAP}x${GAP}" xc:white -colorspace sRGB $NOSTAMP PNG24:"$P/gapv.png" || stop "the gap is not made"
magick -size "${GAP}x${GAP}" xc:white -colorspace sRGB $NOSTAMP PNG24:"$P/gaph.png" || stop "the gap is not made"
magick "$P/cell1.png" "$P/gapv.png" "$P/cell2.png" -colorspace sRGB -background white -gravity south +append $NOSTAMP "$P/rowB.png" || stop "the row of the cuts is not made"
magick "$F1" -fill none -stroke black -strokewidth 10 -draw "rectangle $X0,$Y0 $X1,$Y1" -stroke white -strokewidth 4 -draw "rectangle $X0,$Y0 $X1,$Y1" -resize "${SWS}x" $NOSTAMP "$P/s1.png" || stop "the whole still 1 is not made"
magick "$F2" -fill none -stroke black -strokewidth 10 -draw "rectangle $X0,$Y0 $X1,$Y1" -stroke white -strokewidth 4 -draw "rectangle $X0,$Y0 $X1,$Y1" -resize "${SWS}x" $NOSTAMP "$P/s2.png" || stop "the whole still 2 is not made"
words "$SWS" 18 "TICK $T1, the whole still at one part in $PART, smoothed; the box is the sheet's mark of the cut" "$P/sc1.png"
words "$SWS" 18 "TICK $T2, the whole still at one part in $PART, smoothed; the box is the sheet's mark of the cut" "$P/sc2.png"
magick "$P/sc1.png" "$P/s1.png" -colorspace sRGB -background white -append $NOSTAMP "$P/scell1.png" || stop "the cell of still 1 is not made"
magick "$P/sc2.png" "$P/s2.png" -colorspace sRGB -background white -append $NOSTAMP "$P/scell2.png" || stop "the cell of still 2 is not made"
words "$WW" 20 "WHAT THIS IS: two stills of the game's own page, the tree as it stands, $WHERE ($SW by $SH), seed $SEED, each drawn at the share $SHARE of its tick, nothing laid by the page. The ride, in the record's own words: $RIDEAS. The tree: $TREE (STATED by the one who ran the script)." "$P/w1.png"
words "$WW" 20 "ONE KNIFE OF $NSHOTS: on tick $T1 the record lists $NSHOTS missiles, thrown by $BY (the record's word): $ALL (px of the still). Inside this window of $SW by $SH: $NIN of the $NSHOTS. The sheet follows knife $ID: its place $GXR, $GYR, the end of its line $LXR, $LYR. By the search's list ($LIST, md5 $LISTSUM) tick $LAST is that knife's last. On tick $T2 the record lists no missile." "$P/w2.png"
words "$WW" 20 "THE CUT: ${CUT}x${CUT} px of the still at $X0, $Y0, about the end of the line, moved whole by $MX, $MY px to stand inside the window; shown $TIMES times, not smoothed. The whole stills are shown at one part in $PART, smoothed. THE SAME CUT IS THE SAME PX OF THE WINDOW ON BOTH TICKS, NOT THE SAME PLACE OF THE GROUND: the view moves between the ticks (STATED), so the ground under the cut is not the same ground." "$P/w3.png"
words "$WW" 20 "MEASURED ON THE DRAWN STILLS (compare -metric AE, its own word): the two cuts differ on $DC of $((CUT * CUT)) px; the two whole stills on $DW of $((SW * SH)) px. Nearly every px differs because the view moves: THE COUNT TELLS NOTHING OF THE KNIFE." "$P/w4.png"
words "$WW" 20 "IT PROVES NOTHING OF THE HOLD. No set BEFORE and no set NONE were made on this window's own cap row, so the px that differ are the knife's AND the lanes' AND whatever else a tick moved, not told apart. $HOLDW What this sheet shows: the same px of the window, on the row this window's players get, on the knife's last tick and on the tick after; what is seen there is for the reader's eyes." "$P/w5.png"
words "$WW" 20 "$FWORDS" "$P/w6.png"
words "$WW" 20 "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing. No sheet already made is made again for the line and nothing already sent is rewritten." "$P/w7.png"
magick "$P/w1.png" "$P/gaph.png" "$P/w2.png" "$P/gaph.png" "$P/w3.png" "$P/gaph.png" "$P/w4.png" "$P/gaph.png" "$P/w5.png" "$P/gaph.png" "$P/w6.png" "$P/gaph.png" "$P/w7.png" -colorspace sRGB -background white -gravity west -append $NOSTAMP PNG24:"$P/words.png" || stop "the words are not set one under the other"
magick "$P/scell1.png" "$P/gapv.png" "$P/scell2.png" "$P/gapv.png" "$P/words.png" -colorspace sRGB -background white -gravity north +append $NOSTAMP "$P/rowC.png" || stop "the row of the whole stills is not made"
magick "$P/title.png" "$P/gaph.png" "$P/rowB.png" "$P/gaph.png" "$P/rowC.png" -colorspace sRGB -background white -gravity west -append -bordercolor white -border "$GAP" -alpha remove -alpha off -sampling-factor 4:4:4 -quality 92 "$P/sheet.jpg" || stop "the sheet is not made"
WH=$(magick identify -format '%wx%h' "$P/sheet.jpg")
NAME="Dusk Knight - The Runners knife at its lines end $WHERE on its own cap row tick $T1 beside tick $T2 one knife a working look - $WH.jpg"
mv "$P/sheet.jpg" "$OUT/$NAME" || stop "the sheet is not named"
B=$(wc -c < "$OUT/$NAME")
FACTS=$OUT/line-end-$WORD-ownrow.look.json
jq -n --arg tree "$TREE" --arg window "$WORD" --arg where "$WHERE" --arg rideAs "$RIDEAS" --arg by "$BY" --arg all "$ALL" --arg faults "$FAULTS" --arg list "$LIST" --arg listSum "$LISTSUM" --arg meas "$MEAS" --arg measSum "$MEASSUM" --argjson last "$LAST" \
  --arg sums "$SUMSUM" --arg s1 "$(md5sum < "$F1" | cut -c1-32)" --arg s2 "$(md5sum < "$F2" | cut -c1-32)" --arg rec "$(md5sum < "$REC" | cut -c1-32)" \
  --arg c1 "$(md5sum < "$C1" | cut -c1-32)" --arg c2 "$(md5sum < "$C2" | cut -c1-32)" --arg sheet "$NAME" --arg sheetMd5 "$(md5sum < "$OUT/$NAME" | cut -c1-32)" \
  --arg dc "$DC" --arg dw "$DW" --argjson id "$ID" --argjson t1 "$T1" --argjson t2 "$T2" --argjson w "$SW" --argjson h "$SH" --argjson seed "$SEED" --argjson share "$SHARE" \
  --argjson shots "$NSHOTS" --argjson inside "$NIN" --argjson cut "$CUT" --argjson times "$TIMES" --argjson x0 "$X0" --argjson y0 "$Y0" --argjson mx "$MX" --argjson my "$MY" \
  --argjson gx "$GXR" --argjson gy "$GYR" --argjson lx "$LXR" --argjson ly "$LYR" --argjson bytes "$B" \
  '{ what: "a working look: one knife at the end of its line on its last tick beside the same px of the window on the tick after, a touch window on its own cap row; NOTHING OF THE HOLD is proved (no set before, no set none on this row)",
     tree: $tree, "the tree is": "STATED by the one who ran the script", window: $window, where: $where, width: $w, height: $h, seed: $seed, share: $share, rideAs: $rideAs,
     "the set": { "md5 of after.md5": $sums, record: $rec, ("still of tick " + ($t1 | tostring)): $s1, ("still of tick " + ($t2 | tostring)): $s2 },
     ticks: [$t1, $t2], "missiles listed on the first tick": $shots, "of them inside the window": $inside, "all of them, px of the still": $all, by: $by,
     followed: { id: $id, placePx: [$gx, $gy], lineEndPx: [$lx, $ly] },
     "the list of the search": { file: $list, md5: $listSum, "the last tick of the followed knife there": $last },
     "the hold": (if $meas == "none" then "NOT PROVED on this row; the caller named no measures file, and this sheet names no other sheet" else { "NOT proved on this row; the caller names the measures of the sheet of this window ridden on the cap row of the computer": $meas, md5: $measSum } end),
     "the same cut is": "the same px of the window on both ticks, NOT the same place of the ground: the view moves between the ticks (STATED)",
     cut: { sidePx: $cut, atPx: [$x0, $y0], "moved to stand inside the window, px": [$mx, $my], shownTimes: $times, files: { ("tick " + ($t1 | tostring)): $c1, ("tick " + ($t2 | tostring)): $c2 } },
     "MEASURED on the drawn stills, compare -metric AE, its own word": { "the two cuts differ on": $dc, "the two whole stills differ on": $dw },
     "what the px that differ are": "the knife AND the lanes AND whatever else a tick moved, the view with it: not told apart without a set none; the count tells nothing of the knife",
     "what a fresh eye would fault": (if $faults == "" then null else $faults end),
     sheet: { name: $sheet, md5: $sheetMd5, bytes: $bytes },
     standing: ["Generated pictures are in the game by Partner'"'"'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon'"'"'s word in writing.", "No sheet already made is made again for the line and nothing already sent is rewritten."] }' > "$FACTS" || stop "the facts are not written"
echo "THE SHEET IS MADE: $OUT/$NAME: $WH, $B B, md5 $(md5sum < "$OUT/$NAME" | cut -c1-32)"
echo "the cuts: $C1 $(md5sum < "$C1" | cut -c1-32), $(wc -c < "$C1") B; $C2 $(md5sum < "$C2" | cut -c1-32), $(wc -c < "$C2") B"
echo "the facts: $FACTS $(md5sum < "$FACTS" | cut -c1-32), $(wc -c < "$FACTS") B, $(wc -l < "$FACTS") lines"
echo "the folder $OUT: $(find "$OUT" -type f | wc -l) files, $(du -sb "$OUT" | cut -f1) B"
[ "$B" -le 3000000 ] || stop "the sheet weighs $B B, over 3,000,000: it stays as it lies and is no proof"
echo "ended $(TZ=America/Boise date)"
echo "END"
