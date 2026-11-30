#!/usr/bin/env python3
"""One moment of a Land 1 run, upright phone 1179 x 2556 at 96.4 px/L: where every body, pickup and prop stands.
Screen places are fixed and shared by D1 (flat) and D2 (tilted). Writes r6/ground/work/layout.json.
Run from the workspace root: python3 -B r6/ground/layout.py
Bodies: Round 3 cut-outs in r5/refs/cut3 (the passed Land 1 tiles; EN1 is take 2, STATED ENEMIES-rosters.md).
Sizes: drawn length by class, BALANCE-feel.md section 4 (regular row by roster Size, LR200); 'h' = cut-out height,
'long' = long side (four-legged or winged bodies), as r6/preview/tools/build.py does."""
import json, numpy as np
PPL = 96.4; W, H = 1179, 2556
KNIGHT = dict(code='KN1-1', file='r5/refs/cut3/KN1-1.png', name='Dusk Knight on the Destrier', h_px=91, gx=.55, gy=.945,
              x=590, y=1201)   # camera rest: x 0.50, y 0.47 of the screen (BALANCE-feel.md section 3)
ROSTER = {  # code: (name, class, drawn length L, measure, count)
 'EN1-1': ('Boar Raider', 'Fodder', 0.55, 'h', 21),
 'EN1-2': ('Gargoyle Hound', 'Light', 0.70, 'long', 5),
 'EN1-3': ('Ogre-Knight', 'Heavy (1.4x)', 1.05, 'h', 2),
 'EN1-4': ('Brigand Crossbowman', 'Light', 0.70, 'h', 3),
 'EN1-5': ('Siege Sapper', 'Light', 0.70, 'h', 2),
 'EN2-1': ('Warhorn Herald', 'Medium', 0.78, 'h', 1),
 'EN2-2': ('Battering Rammer', 'Heavy (1.4x)', 1.05, 'h', 1),
 'EN2-3': ('Rookery Gargoyle', 'Light (flier)', 0.70, 'long', 2),
 'EN3-2': ('named elite, EN3-2', 'Elite (1.8x)', 1.35, 'h', 1),
}
# 3 L radius round mark, rim through the knight's ground anchor; centre up and left of him at 130 degrees (clear of the ruins on the right)
R_L = 3.0; R = R_L * PPL; ANG = np.deg2rad(130)
MARK = dict(r_px=R, flat_centre=[KNIGHT['x'] + R * np.cos(ANG), KNIGHT['y'] - R * np.sin(ANG)],
            tilt_centre=[KNIGHT['x'] + R * np.cos(ANG), KNIGHT['y'] - 0.44 * R * np.sin(ANG)], squash=0.44, tell=0.6)
# ground kept clear of bodies: the painted ruins of the D2 floor and the props of D1 (screen px boxes)
BLOCK = [(0, 0, W, 430),            # top HUD strip (16% of 2556 = 409 px) and a margin
         (840, 640, W, 1080),       # bridge and stream (D2)
         (930, 1290, W, 1500),      # rubble at right (D2) / wall PR1-1 (D1)
         (0, 1760, 450, 2040)]      # pillar and broken tower (D2) / PR1-2, PR1-3 (D1)
PROP_PPL = 150.0   # props stand at LA1's painted scale (150 px per L, root 1:08 AM MT), like the D2 ruins they stand for
PROPS = [  # D1 only: upright Land 1 prop cut-outs at the screen places of the D2 floor's painted ruins (sizes: props table)
 dict(code='PR1-3', name='broken round tower', stands_for='half round tower, lower left', file='r5/refs/cut3/PR1-3.png', width_L=2.0, x=305, y=2025),
 dict(code='PR1-2', name='pillar', stands_for='pillar and blocks, left edge', file='r5/refs/cut3/PR1-2.png', width_L=0.6, x=55, y=1955),
 dict(code='PR1-1', name='ruined wall', stands_for='rubble pile, right edge', file='r5/refs/cut3/PR1-1.png', width_L=2.6, x=1075, y=1495),
 dict(code='PR1-5', name='shrub with stones', stands_for='bridge and stream, right (no PR tile for a bridge)', file='r5/refs/cut3/PR1-5.png', width_L=1.6, x=1030, y=1000),
 dict(code='PR1-4', name='tattered banner', stands_for='bridge abutment, right', file='r5/refs/cut3/PR1-4.png', width_L=0.9, x=900, y=840),
 dict(code='PR1-1', name='ruined wall (second copy)', stands_for='arched ruin, top, behind the HUD', file='r5/refs/cut3/PR1-1.png', width_L=2.6, x=700, y=185),
]
for _p in PROPS: _p['width_px'] = round(_p['width_L'] * PROP_PPL)
PICKUPS = {  # PA3 (GAME-PLAN-systems.md: experience gems by tier, gold); sizes are PROPOSAL, no plan number (UNKNOWN)
 'PA3-1': ('small experience gem', 0.17, 14), 'PA3-3': ('middle experience gem', 0.24, 3), 'PA3-4': ('gold coins', 0.30, 3)}

def blocked(x, y, pad=0):
    return any(x0 - pad <= x <= x1 + pad and y0 - pad <= y <= y1 + pad for x0, y0, x1, y1 in BLOCK)

rng = np.random.default_rng(230)
placed = [(KNIGHT['x'], KNIGHT['y'], 0.9)]
bodies = []
def ok(x, y, rL):
    if not (40 < x < W - 40 and 470 < y < H - 30) or blocked(x, y, 30): return False
    return all(np.hypot((x - a) / PPL, (y - b) / PPL) > 0.9 * (rL + c) + 0.25 for a, b, c in placed)
def put(code, x, y, rL, fly=False):
    placed.append((x, y, rL))
    bodies.append(dict(code=code, x=round(float(x)), y=round(float(y)), face=1 if x < KNIGHT['x'] else -1, fly=fly))
RAD = {'Fodder': 0.20, 'Light': 0.24, 'Medium': 0.24, 'Heavy': 0.34, 'Elite': 0.43}
def rad(code): return RAD[ROSTER[code][1].split(' ')[0]]
# packs close in from every side, thicker above and to the right (where the wave is coming from)
packs = [('EN1-1', 8, (300, 640), 1.3), ('EN1-1', 8, (980, 1700), 1.4), ('EN1-1', 7, (180, 1350), 1.2),
         ('EN1-2', 5, (760, 2150), 1.1)]
for code, n, (cx, cy), spread in packs:
    k = 0; tries = 0
    while k < n and tries < 4000:
        tries += 1
        x, y = cx + rng.normal(0, spread * PPL), cy + rng.normal(0, spread * PPL * 0.8)
        if ok(x, y, rad(code)): put(code, x, y, rad(code)); k += 1
singles = [('EN1-3', (420, 980)), ('EN1-3', (720, 1640)), ('EN1-4', (1000, 610)), ('EN1-4', (110, 2250)),
           ('EN1-4', (1090, 2200)), ('EN1-5', (450, 1560)), ('EN1-5', (900, 1220)), ('EN2-1', (560, 820)),
           ('EN2-2', (230, 1750)), ('EN3-2', (820, 520))]
for code, (x, y) in singles:
    for t in range(2000):
        xx, yy = (x, y) if t == 0 else (x + rng.normal(0, 40), y + rng.normal(0, 40))
        if ok(xx, yy, rad(code)): put(code, xx, yy, rad(code)); break
for code, (x, y) in [('EN2-3', (960, 860)), ('EN2-3', (150, 1060))]:   # fliers may cross ruins (roster: swoops over walls)
    put(code, x, y, rad(code), fly=True)
pickups = []
for code, (name, sL, n) in PICKUPS.items():
    k = 0
    while k < n:
        x, y = rng.uniform(60, W - 60), rng.uniform(480, H - 60)
        if not blocked(x, y, 10) and all(np.hypot(x - b['x'], y - b['y']) > 40 for b in bodies) and np.hypot(x - KNIGHT['x'], y - KNIGHT['y']) > 1.6 * PPL:
            pickups.append(dict(code=code, x=round(x), y=round(y))); k += 1
json.dump(dict(ppl=PPL, size=[W, H], knight=KNIGHT, roster={k: dict(name=v[0], cls=v[1], L=v[2], measure=v[3]) for k, v in ROSTER.items()},
               mark=MARK, block=BLOCK, props=PROPS, pickups_spec={k: dict(name=v[0], L=v[1]) for k, v in PICKUPS.items()},
               bodies=bodies, pickups=pickups), open('r6/ground/work/layout.json', 'w'), indent=1)
from collections import Counter
print(len(bodies), Counter(b['code'] for b in bodies), len(pickups))
