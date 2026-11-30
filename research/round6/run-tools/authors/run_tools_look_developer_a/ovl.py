#!/usr/bin/env python3
"""Draw a boxes json (controls green, text magenta) on a picture for checking. usage: ovl.py BOXJSON PICTURE OUT [scale]"""
import sys, json
from PIL import Image, ImageDraw
B = json.load(open(sys.argv[1])); im = Image.open(sys.argv[2]).convert("RGB"); d = ImageDraw.Draw(im)
for c in B["controls"]: d.rectangle(c["box"], outline=(0, 255, 0), width=3)
for t in B["text"]: d.rectangle(t["box"], outline=(255, 0, 255), width=2)
s = float(sys.argv[4]) if len(sys.argv) > 4 else 0.6
im.resize((int(im.width * s), int(im.height * s))).save(sys.argv[3])
