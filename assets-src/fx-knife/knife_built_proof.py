#!/usr/bin/env python3
"""THE KNIFE BUILT: proves on the DRAWN stills that the leg, with no piece named, lays the knife where the pack holds
it and the quarrel where it holds none. No new picture is made: the built stills are set against the stills of the
sheet the lead looked at (FX 42), pixel for pixel.

  python3 -u assets-src/fx-knife/knife_built_proof.py --main <sha8> \
      --built <dir> --sheetknife <dir> --sheetquarrel <dir> --named <dir> --noknife <dir> --noknifenamed <dir>

  built         no piece named, a pack that holds fx-knife/knife
  sheetknife    the sheet's stills of the knife (--legpiece fx-knife/knife), the same pack
  sheetquarrel  the sheet's stills of the quarrel (the leg before this build, no piece named), the same pack
  named         --legpiece fx-quarrel/quarrel on the built leg, the same pack (the stand-in can still be named)
  noknife       no piece named, a pack that holds NO knife
  noknifenamed  --legpiece fx-quarrel/quarrel, that pack
"""
import json, os, sys
from PIL import Image, ImageChops

def args():
    a = {}
    v = sys.argv[1:]
    for i in range(0, len(v), 2): a[v[i].lstrip('-')] = v[i + 1]
    return a

def stills(d):
    return sorted(f for f in os.listdir(d) if f.endswith('.png'))

def unlike(a, b):
    """how many pixels of two stills differ (the whole picture), and the box of them"""
    A, B = Image.open(a).convert('RGBA'), Image.open(b).convert('RGBA')
    if A.size != B.size: raise SystemExit(f'NOT THE SAME SIZE: {a} {A.size} {b} {B.size}')
    m = None
    for ch in ImageChops.difference(A, B).split():
        ch = ch.point(lambda v: 255 if v else 0)
        m = ch if m is None else ImageChops.lighter(m, ch)
    box = m.getbbox()
    return (m.histogram()[255] if box else 0), box

def pair(name, da, db, want_same, only=None):
    fa, fb = stills(da), stills(db)
    if fa != fb: raise SystemExit(f'{name}: NOT THE SAME STILLS: {sorted(set(fa) ^ set(fb))[:6]}')
    rows, worst = [], 0
    for f in fa:
        if only and not only(f): continue
        n, box = unlike(os.path.join(da, f), os.path.join(db, f))
        rows.append({'still': f, 'pxUnlike': n})
        worst = max(worst, n)
        if want_same and n: raise SystemExit(f'{name}: NOT THE SAME PICTURE: {f}: {n} px differ, box {box}')
        if not want_same and not n: raise SystemExit(f'{name}: THE SAME PICTURE, unlike wanted: {f}')
    least = min(r['pxUnlike'] for r in rows)
    print(f'{name}: {len(rows)} stills, {"0 px differ in any" if want_same else f"every one differs, the least by {least} px, the most by {worst} px"}', flush=True)
    return {'what': name, 'stills': len(rows), 'wanted': 'the same picture' if want_same else 'unlike', 'leastPxUnlike': least, 'mostPxUnlike': worst}

def main():
    a = args()
    # the stills that hold a piece: every look but the lanes alone, the streak alone and the bare floor
    piece = lambda f: f.endswith('-both.png') or f.endswith('-pieces.png')
    out = {'main': a['main'], 'proved': [
        pair('the built leg (no piece named, the pack holds the knife) against the sheet\'s knife', a['built'], a['sheetknife'], True),
        pair('the built leg against the leg before this build (the quarrel), the stills with a piece', a['built'], a['sheetquarrel'], False, piece),
        pair('the stand-in named outright on the built leg against the leg before this build', a['named'], a['sheetquarrel'], True),
        pair('a pack with no knife: no piece named against the quarrel named outright', a['noknife'], a['noknifenamed'], True),
    ]}
    # the pack with no knife lays a piece at all (the quarrel, not nothing): each still of the pieces alone against its lanes alone
    least = None
    for f in stills(a['noknife']):
        if not f.endswith('-pieces.png'): continue
        n, _ = unlike(os.path.join(a['noknife'], f), os.path.join(a['noknife'], f.replace('-pieces.png', '-lanes.png')))
        if not n: raise SystemExit(f'A PACK WITH NO KNIFE LAYS NO PIECE: {f}')
        least = n if least is None else min(least, n)
    print(f'a pack with no knife: the pieces alone against the lanes alone: every one differs, the least by {least} px', flush=True)
    out['proved'].append({'what': 'a pack with no knife: the pieces alone against the lanes alone', 'wanted': 'unlike', 'leastPxUnlike': least})
    here = os.path.dirname(os.path.abspath(__file__))
    p = os.path.join(here, 'proof', 'knife-built-measured.json')
    json.dump(out, open(p, 'w'), indent=1)
    print('wrote', p)

main()
