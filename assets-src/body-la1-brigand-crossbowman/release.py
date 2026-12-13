#!/usr/bin/env python3
"""THE RELEASE POINT AND THE SIGHT'S PLACE of the Brigand Crossbowman, measured on his kept keys.

  python3 assets-src/body-la1-brigand-crossbowman/release.py        writes release.json beside part.json
  python3 assets-src/body-la1-brigand-crossbowman/release.py body-la1-brigand-crossbowman-tougher
                                                                    the same measure on the keys of the part folder
                                                                    named (a folder of assets-src/), written beside
                                                                    ITS part.json (Dec 10, 2026: the tougher form's
                                                                    keys are its own pictures, so its places are
                                                                    measured on them and not copied)

The lead's row (Dec 5, 2026, 2:15 AM MT), from game-plan/ENEMIES-behaviours.md, Single Bolt, Skirmisher ("W3 holds
the straight aiming silhouette, sight glint at the origin"; "Shoot at height visually but use a small ground shadow
as the centre of the collision disk"): the release point in L from his ground point, a key and a facing, so the
scene draws the glint on W3 and the quarrel from the bow and not from his feet. No take: a measure of the keys.

WHAT IS MEASURED, on the key at its cut size (keys/<name>.png, the canvas and the ground point of part.json):
  a key that carries the quarrel (keys.json, quarrel.on): THE QUARREL'S TIP, the last column of the head's
      crimson (the danger colour, by the plan's own tool as quarrel.py reads it) and the middle row of its last
      columns; and THE HEAD'S MIDDLE, the middle of the crimson's box;
  a key of the strike (part.json, the look's `strike` set; the bow is empty on each, keys.json, quarrel.off; S1,
      the string snapped, is the first): THE BOW'S FRONT END, the last painted column of the key and the middle
      row of its last columns. It is taken only where it is the stock's end: the script stops where the last
      columns are taller than a stock. The other keys with an empty bow (he lowers it, he falls) are not measured.
IN L: px of the key by part.json's own size (size.L over size.px), forward along his facing from the ground point's
column, up from the ground point's row. The keys are painted FACING RIGHT (facing 1); the bodies' painter mirrors a
key about its ground point at facing -1 and never turns it with the aim (src/world/bodies/regular.ts: the width
times item.facing), so at facing -1 the forward measure is laid to his left. The painter also scales a body by its
size and leans it by the plan's tilt: a reader that wants the point to the pixel takes both from the painter.
THE FOUR NAMES at the top of release.json (the effects' painter's, 2:29 AM MT): release_forward_L, release_up_L of
S1 (strike-1); sight_forward_L, sight_up_L of W3 (windup-3). THE SIGHT IS A PICK OF THE PAINTER: his bow has no
sight painted; the plan sets the glint "at the origin", so it stands on the middle of the quarrel's head on W3.
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
def load(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
LS, Q = load('look_sheet', 'look-sheet.py'), load('quarrel', 'quarrel.py')
LAST = 3            # the last columns whose middle row is the point's row
STOCK = 0.06        # the stock's end is at most this share of his reference height tall
SOLID = 127         # a painted pixel's alpha is over this
RELEASE_KEY, SIGHT_KEY = 'strike-1', 'windup-3'


def stop(why):
    print('NOT MEASURED: ' + why, file=sys.stderr); sys.exit(1)


def main():
    DIR = os.path.join(os.path.dirname(HERE), sys.argv[1]) if len(sys.argv) > 1 else HERE
    if not os.path.isfile(os.path.join(DIR, 'part.json')): stop(f'{DIR} holds no part.json')
    part = json.load(open(os.path.join(DIR, 'part.json')))
    keys = json.load(open(os.path.join(DIR, 'keys.json')))
    per_l = part['size']['px'] / part['size']['L']
    ax, ay = part['anchor']
    tool = LS.danger_tool()
    L = lambda px: round(float(px) / per_l, 4)
    place = lambda x, y: dict(px=[round(float(x), 1), round(float(y), 1)], forward_L=L(x - ax), up_L=L(ay - y))
    out = {}
    for name in keys['quarrel']['on']:
        im = Image.open(os.path.join(DIR, 'keys', name + '.png')).convert('RGBA')
        got = Q.crimson(tool, im)
        if got is None: stop(f'{name}: no crimson on a key that carries the quarrel')
        m = got[0]
        ys, xs = np.where(m)
        x1 = int(xs.max())
        tip = place(x1 + 0.5, ys[xs > x1 - LAST].mean() + 0.5)
        mid = place((xs.min() + x1 + 1) / 2, (ys.min() + ys.max() + 1) / 2)
        out[name] = dict(quarrel='on', what="the quarrel's tip", tip=tip, head=mid)
    strike = part['looks'][0]['sets']['strike']
    for name in strike:
        if name not in keys['quarrel']['off']: stop(f'{name}: a key of the strike that carries the quarrel')
        im = np.asarray(Image.open(os.path.join(DIR, 'keys', name + '.png')).convert('RGBA'))
        solid = im[..., 3] > SOLID
        ys, xs = np.where(solid)
        x1 = int(xs.max())
        last = ys[xs > x1 - LAST]
        tall = int(last.max() - last.min() + 1)
        if tall > STOCK * part['size']['px']: stop(f'{name}: the last columns are {tall} px tall, more than a stock')
        out[name] = dict(quarrel='off', what="the bow's front end, the quarrel gone", front=place(x1 + 0.5, last.mean() + 0.5))
    rel, sight = out.get(RELEASE_KEY, {}).get('front'), out.get(SIGHT_KEY, {}).get('head')
    if not rel: stop(f'{RELEASE_KEY}: its bow\'s front end is not measured')
    if not sight: stop(f'{SIGHT_KEY}: its quarrel is not measured')
    rec = dict(
        part=part['part'], facing=1,
        note="Made by release.py from the kept keys, never typed. L from his ground point: forward along his facing (the keys face right; mirrored at facing -1, never turned with the aim), up from the ground. release_* is the bow's front end on S1 (strike-1), the quarrel gone; sight_* the middle of the quarrel's head on W3 (windup-3), a pick of the painter (no sight is painted; the plan sets the glint 'at the origin'). keys: every key's own point.",
        release_key=RELEASE_KEY, release_forward_L=rel['forward_L'], release_up_L=rel['up_L'],
        sight_key=SIGHT_KEY, sight_forward_L=sight['forward_L'], sight_up_L=sight['up_L'],
        tip_forward_L=out[SIGHT_KEY]['tip']['forward_L'], tip_up_L=out[SIGHT_KEY]['tip']['up_L'],
        pxPerL=round(per_l, 4), groundPx=[ax, ay], keys=out)
    with open(os.path.join(DIR, 'release.json'), 'w') as f:
        json.dump(rec, f, indent=1); f.write('\n')
    for k in ('release_forward_L', 'release_up_L', 'sight_forward_L', 'sight_up_L', 'tip_forward_L', 'tip_up_L'):
        print(k, rec[k])
    for n, v in out.items():
        print(n, v['quarrel'], v.get('tip') or v.get('front') or v['what'])


if __name__ == '__main__':
    main()
