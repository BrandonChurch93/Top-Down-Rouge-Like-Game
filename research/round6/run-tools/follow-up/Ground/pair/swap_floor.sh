#!/bin/sh
# One command to swap D1's flat floor and rebuild the board:  sh r6/ground/swap_floor.sh "<floor.png>" "<label>"
set -e
python3 -B r6/ground/compose.py flat "$1" r6/ground/work/D1_t1.png --hud r6/ground/work/hud_wave.png
rm -f r6/ground/Rouge\ lite\ Game\ -\ Round\ 6\ Ground\ View\ Pair\ Flat\ and\ Tilted\ -\ *.jpg
python3 -B r6/ground/board.py r6/ground/work/D1_t1.png r6/ground/work/D2_t1.png "$2"
