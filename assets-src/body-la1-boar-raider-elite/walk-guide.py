#!/usr/bin/env python3
"""The Boar Raider elite's walk, take 3: a pose diagram made by code and passed in beside the approved pictures.
Seven grey dummies facing right in one row. THE WHITE LEG is the leg nearer the viewer, THE BLACK LEG the farther one.
Dummy 1 stands; 2 to 4 are the stride the near leg leads; 5 to 7 the stride the far leg leads. No picture is generated
here and none of it is drawn in the game. Usage: walk-guide.py <out.png>"""
import sys
from PIL import Image, ImageDraw
W, H, N = 2100, 600, 7
GROUND, HIP, LEG = 500, 300, 200  # px of the diagram, not of the game
im = Image.new('RGB', (W, H), (128, 128, 128))
d = ImageDraw.Draw(im)
# each key: rise of the body (px, up is plus) and, for the near and the far leg, (knee dx, knee dy, foot dx, foot dy, toe tilt)
# dx is forward (right), dy is DOWN from the hip; the foot's dy is clamped to the ground unless lifted.
KEYS = [
    (0,   (10, 100, 25, 200, 0),    (-10, 100, -25, 200, 0)),     # 1 stands
    (-12, (55, 92, 115, 188, -18),  (-45, 96, -105, 188, 22)),    # 2 contact A: near forward, far back
    (-34, (70, 80, 60, 166, 0),     (-35, 90, -95, 166, 26)),     # 3 down A: near knee bent deep in front
    (8,   (4, 104, 0, 208, 0),      (45, 70, 20, 150, 10)),       # 4 passing A: stands on near, far lifted
    (-12, (-45, 96, -105, 188, 22), (55, 92, 115, 188, -18)),     # 5 contact B: far forward, near back
    (-34, (-35, 90, -95, 166, 26),  (70, 80, 60, 166, 0)),        # 6 down B: far knee bent deep in front
    (8,   (60, 62, 40, 140, 10),    (4, 104, 0, 208, 0)),         # 7 passing B: stands on far, near lifted high in front
]
def leg(cx, hy, k, col):
    kx, ky, fx, fy, tilt = k
    pts = [(cx, hy), (cx + kx, hy + ky), (cx + fx, hy + fy)]
    d.line(pts, fill=col, width=34, joint='curve')
    for p in pts[1:]: d.ellipse([p[0] - 17, p[1] - 17, p[0] + 17, p[1] + 17], fill=col)
    x, y = pts[2]
    d.line([(x - 8, y + 8), (x + 62, y + 8 + tilt)], fill=col, width=30)  # the boot points forward
for i, (rise, near, far) in enumerate(KEYS):
    cx = int(W * (i + 0.5) / N) - 10
    hy = HIP - rise
    leg(cx, hy, far, (0, 0, 0))
    leg(cx, hy, near, (255, 255, 255))
    d.ellipse([cx - 70, hy - 190, cx + 70, hy + 30], fill=(90, 90, 90))      # the trunk
    d.ellipse([cx - 5, hy - 250, cx + 95, hy - 160], fill=(90, 90, 90))      # the head, looking right
    d.line([(60, GROUND + 26), (W - 60, GROUND + 26)], fill=(100, 100, 100), width=3)
im.save(sys.argv[1])
