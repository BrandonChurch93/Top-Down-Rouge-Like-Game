#!/bin/bash
# The turn as it was beside the turn as it is (BUILD-38), ONE CLIP of the window of the rider's proof clip (steps 331 to 630 of
# replays/la1-1-none-seed-0.json), at play size: the middle 960 px of the wide window of each, side by side, not scaled.
#   was: node src/world/rider/dev/proof.mjs --base /assets/ --replay replays/la1-1-none-seed-0.json --movie 331 --ticks 300 --words "turn was" --out out/work/rider/turn-was
#        on a tree whose facing_flip_s is 0.10
#   is:  the same with --words "turn is" --out out/work/rider/turn-is, on a tree whose facing_flip_s is 0
# The clip goes to out/work/rider/film/ and is never committed (no film in the tree: the lead's rule of Dec 3, 2026, 8:41 PM MT).
set -e
cd "$(dirname "$0")/../.."
FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf
OUT="out/work/rider/film/Dusk Knight - Rider turn as it was, the squash flip, beside as it is, the plain mirror, own ride of la1-1-none-seed-0 steps 331 to 630 - 1920x1080.mp4"
mkdir -p out/work/rider/film
ffmpeg -y -loglevel error \
  -i "out/work/rider/turn-was/Dusk Knight - turn was - 1920x1080.mp4" \
  -i "out/work/rider/turn-is/Dusk Knight - turn is - 1920x1080.mp4" \
  -filter_complex "[0:v]crop=958:1040:481:20,pad=960:1080:0:40:color=0x121410,drawtext=fontfile=$FONT:fontsize=20:fontcolor=0xE8E6DE:x=12:y=10:text='AS IT WAS\: the squash flip over facing_flip_s 0.10'[a];[1:v]crop=958:1040:481:20,pad=960:1080:2:40:color=0x121410,drawtext=fontfile=$FONT:fontsize=20:fontcolor=0xE8E6DE:x=14:y=10:text='AS IT IS (BUILD-38)\: the plain mirror, facing_flip_s 0'[b];[a][b]hstack=inputs=2[v]" \
  -map "[v]" -r 60 -c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p -movflags +faststart "$OUT"
ls -l "$OUT"
