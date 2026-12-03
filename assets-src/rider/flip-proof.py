#!/usr/bin/env python3
"""The turn, tick by tick, cut from the proof clip at the clip's own pixels (the wide window, 100 %).

Row 1 and 2: the twelve ticks round the plain turn; row 3 and 4: the twelve ticks round a turn begun inside an
unfinished one (the clip's two turns three ticks apart). Reads the clip and proof/level.json; writes
proof/Dusk Knight - Rider turn tick by tick, own ride of la1-1-none-seed-0 - <W>x<H>.png.
Needs ffmpeg. Run after src/world/rider/dev/proof.mjs.
"""
import glob, json, os, re, subprocess, sys, tempfile
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PROOF = os.path.join(HERE, 'proof')
clip = glob.glob(os.path.join(PROOF, 'Dusk Knight - Rider gallop turn and hit*.mp4'))
if len(clip) != 1:
    sys.exit('one clip is expected in proof/')
first = int(re.search(r'steps (\d+) to', clip[0]).group(1))            # the step of the clip's first frame
turns = [int(a) for a in sys.argv[1:]] or [382, 552]                    # the steps the two rows begin round
BOX_W, BOX_H, COLS, BEFORE = 360, 300, 6, 3
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(['ffmpeg', '-v', 'error', '-i', clip[0], os.path.join(tmp, 'f%04d.png')], check=True)
    frames = sorted(glob.glob(os.path.join(tmp, '*.png')))
    w, h = Image.open(frames[0]).size
    box = ((w - BOX_W) // 2, (h - BOX_H) // 2 - BOX_H // 6)             # the camera keeps the rider near the middle
    sheet = Image.new('RGB', (COLS * BOX_W, 2 * len(turns) * BOX_H))
    for r, turn in enumerate(turns):
        for k in range(2 * COLS):
            step = turn - BEFORE + k
            im = Image.open(frames[step - first]).convert('RGB').crop((box[0], box[1], box[0] + BOX_W, box[1] + BOX_H))
            sheet.paste(im, ((k % COLS) * BOX_W, (2 * r + k // COLS) * BOX_H))
name = f'Dusk Knight - Rider turn tick by tick, own ride of la1-1-none-seed-0 - {sheet.width}x{sheet.height}.png'
for old in glob.glob(os.path.join(PROOF, 'Dusk Knight - Rider turn tick by tick*.png')):
    os.remove(old)
sheet.save(os.path.join(PROOF, name))
print(name)
