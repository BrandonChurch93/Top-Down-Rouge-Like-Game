#!/bin/bash
# film2.sh <frames dir> <out.mp4> : true speed, then a quarter (each picture four times), 60 a second; the colours written and named as bt709
W=$(python3 -c "from PIL import Image;import sys;print(Image.open('$1/0000.png').size[0])")
PAD=""; if [ $((W % 2)) -eq 1 ]; then PAD="pad=iw+1:ih:0:0:black,"; fi
nice ffmpeg -y -loglevel error -framerate 60 -i "$1/%04d.png" -filter_complex "[0:v]${PAD}scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p,split[a][b];[b]setpts=4*PTS[s];[a][s]concat=n=2:v=1,fps=60" -c:v libx264 -crf 14 -preset medium -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart "$2"
echo "FILM EXIT $?"
