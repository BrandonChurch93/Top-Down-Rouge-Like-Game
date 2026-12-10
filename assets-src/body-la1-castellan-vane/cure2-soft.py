#!/usr/bin/env python3
"""Castellan Vane, cure 2's trial: DOES THE LARGER CUT SOFTEN HIM? A measure on the frames the game draws.

The lead's word of Dec 5, 2026, 7:06 PM MT: `Since these are cuts LARGER on factors already 1.2 to 1.4: say by a
measure of your choosing whether the larger cut softens him`. A probe of mine; its figures are STATED, no test
holds them.

WHAT IS MEASURED. The game draws a key from the pack's frame (pipeline/art/pack.mjs makes it of the key, at the px
a L of the sharpest window, and the camera never draws it larger: the packer's own word). So the frame is asked,
not the key: the same key's frame from the pack made of the keys AS THEY ARE and from the pack made of the keys CUT
LARGER (cure2-trial.py lay).
  the measure   the mean change of brightness from a px to its neighbour (the length of the gradient of the grey
                value, 0 to 255) over the frame's px that are wholly paint and stand `INSIDE` px or more inside the
                paint, so that the outline against clear ground is not counted;
  cut           that of the cut key's frame over that of the frame as it is. ONE: px for px as crisp as he is today;
  stretched     the same for the frame as it is BLOWN UP by code to the cut frame's size (Lanczos): what the cut
                would be if it only stretched what the game holds. The lower mark of the scale;
  kept          where the cut stands between the two: (cut - stretched) / (1 - stretched). One: nothing lost;
                nought: a mere stretch.
And beside them, plain arithmetic of the records: how many px of the tool's own take one px of the frame is made of
(one over (the key's factor times the pack's px a L over the key's)). Over one, the frame is still a reduction of
the take and the cut has paint to draw on; under one, the game would show the take enlarged.

    python3 assets-src/body-la1-castellan-vane/cure2-soft.py keep asis|cut|final    the frames of the pack that lies in out/work/bodies/pack, kept under out/work/bodies-q4/vane-cure2/frames-<row>/
    python3 assets-src/body-la1-castellan-vane/cure2-soft.py                  the measure: prints it and writes proof/cure2-soft.json
"""
import json, os, shutil, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
PACK = os.path.join(ROOT, 'out/work/bodies/pack/la1')
KEPT = os.path.join(ROOT, 'out/work/bodies-q4/vane-cure2')
PART = 'body-la1-castellan-vane'
INSIDE = 3          # PICK (mine): px inside the paint from which a px is counted


def trial():
    t = json.load(open(os.path.join(HERE, 'cure2.json'), encoding='utf8'))
    table = {r['sheet']: r for r in json.load(open(os.path.join(HERE, 'proof', 'helm-table.json'), encoding='utf8'))['rows']}
    cut = [k for s in t['sheets'] for k in table[s]['keys']] + [k for ks in t['keys'].values() for k in ks]
    shown = []
    for c in t['clips']:
        for k in [c['guard']] + c['keys'] + c.get('maybe', []):
            if k not in shown: shown.append(k)
    return cut, shown


def keep(row):
    pack = json.load(open(os.path.join(PACK, 'pack.json'), encoding='utf8'))
    out = os.path.join(KEPT, 'frames-' + row); os.makedirs(out, exist_ok=True)
    cut, shown = trial()
    sheets = {}
    for k in shown:
        f = pack['frames'][f'{PART}/{k}']
        im = sheets.setdefault(f['sheet'], Image.open(os.path.join(PACK, pack['sheets'][f['sheet']]['file'] if isinstance(pack['sheets'][f['sheet']], dict) else pack['sheets'][f['sheet']])).convert('RGBA'))
        im.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])).save(os.path.join(out, k + '.png'))
    json.dump({'pxPerL': pack['parts'][PART]['pxPerL'], 'frames': {k: pack['frames'][f'{PART}/{k}'] for k in shown}}, open(os.path.join(out, 'frames.json'), 'w'), indent=1)
    shutil.copy(os.path.join(HERE, 'keys', 'index.json'), os.path.join(out, 'index.json'))
    print(f'kept {len(shown)} frames of the pack and the keys\' index under {os.path.relpath(out, ROOT)}')


def crisp(im):
    px = np.asarray(im).astype(np.float64)
    grey = px[..., 0] * 0.299 + px[..., 1] * 0.587 + px[..., 2] * 0.114
    inside = ndimage.binary_erosion(px[..., 3] == 255, iterations=INSIDE)
    gy, gx = np.gradient(grey)
    return float(np.hypot(gx, gy)[inside].mean()), int(inside.sum())


def measure():
    cut, shown = trial()
    part = json.load(open(os.path.join(HERE, 'part.json'), encoding='utf8'))
    key_px_a_l = part['size']['px'] / part['size']['L']
    rows = []
    recs = {r: json.load(open(os.path.join(KEPT, f'frames-{r}', 'frames.json'), encoding='utf8')) for r in ('asis', 'cut')}
    idx = {r: json.load(open(os.path.join(KEPT, f'frames-{r}', 'index.json'), encoding='utf8'))['keys'] for r in ('asis', 'cut')}
    if recs['asis']['pxPerL'] != recs['cut']['pxPerL']: print('NOT PROVEN: the two packs hold him at different px a L'); sys.exit(1)
    k = recs['asis']['pxPerL'] / key_px_a_l
    for name in shown:
        a = Image.open(os.path.join(KEPT, 'frames-asis', name + '.png')).convert('RGBA')
        b = Image.open(os.path.join(KEPT, 'frames-cut', name + '.png')).convert('RGBA')
        ga, na = crisp(a)
        row = dict(key=name, cutLarger=name in cut, frameAsItIs=list(a.size), crispAsItIs=round(ga, 3), takePxAFramePxAsItIs=round(1 / (idx['asis'][name]['factor'] * k), 3))
        if name in cut:
            gb, nb = crisp(b)
            gs, ns = crisp(a.resize(b.size, Image.LANCZOS))
            row.update(frameCut=list(b.size), grown=round(((b.width / a.width) * (b.height / a.height)) ** 0.5, 4), cut=round(gb / ga, 3), stretched=round(gs / ga, 3),
                       kept=round((gb / ga - gs / ga) / (1 - gs / ga), 2), takePxAFramePxCut=round(1 / (idx['cut'][name]['factor'] * k), 3))
        elif a.tobytes() != b.tobytes() or a.size != b.size:
            print(f'NOT PROVEN: {name} is not cut by the trial and its frame differs in the two packs'); sys.exit(1)
        rows.append(row)
    worst = min((r for r in rows if r['cutLarger']), key=lambda r: r['kept'])
    out = dict(madeBy='cure2-soft.py', said='STATED: a probe of the painter, no test holds its figures', packPxPerL=recs['asis']['pxPerL'], keyPxPerL=round(key_px_a_l, 3), inside=INSIDE, worst=worst['key'], rows=rows)
    with open(os.path.join(HERE, 'proof', 'cure2-soft.json'), 'w', encoding='utf8') as f: f.write(json.dumps(out, indent=1, ensure_ascii=False))
    print(f"the pack holds him at {recs['asis']['pxPerL']:.2f} px a L, the keys at {key_px_a_l:.1f}")
    print('key               grown   cut    stretched  kept   take px a frame px: as it is, cut')
    for r in rows:
        if r['cutLarger']: print(f"{r['key']:16s}  {r['grown']:.3f}   {r['cut']:.3f}  {r['stretched']:.3f}      {r['kept']:.2f}   {r['takePxAFramePxAsItIs']:.2f}  {r['takePxAFramePxCut']:.2f}")
        else: print(f"{r['key']:16s}  not cut: the frame is the same px in both packs; crisp {r['crispAsItIs']:.2f}; take px a frame px {r['takePxAFramePxAsItIs']:.2f}")
    print('the worst (least kept):', worst['key'])


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == 'keep' and sys.argv[2] in ('asis', 'cut', 'final'): keep(sys.argv[2])
    elif len(sys.argv) == 1: measure()
    else: print(__doc__)
