#!/usr/bin/env python3
"""Print the measures of the composed screens: layout boxes (pt), the same boxes found on the pixels of a
metal-only render, gaps, text sizes, safe area, picture shape."""
import json, sys
import numpy as np
from PIL import Image
NEED = {'RESUME (primary)': {'upright': 56, 'sideways': 52}, 'SETTINGS': 52, 'RESTART': 52, 'LEAVE': 52, 'tab BUILD': 52, 'tab STATS': 52, 'Pause box': 48}
out = []
def P(*a):
    s = ' '.join(str(x) for x in a); print(s); out.append(s)
for shape in ['sideways', 'upright']:
    m = json.load(open(f'out/measure_{shape}.json')); W, H = m['pt']; sf = m['safe']
    a = np.asarray(Image.open(f'out/_metal_{shape}.png').convert('RGB')).astype(int)
    notmag = ~((a[..., 0] > 200) & (a[..., 1] < 80) & (a[..., 2] > 200))
    P(f'\n## {shape} phone: {W} x {H} pt; picture {m["px"][0]} x {m["px"][1]} px = {m["px"][0]/W:.3f} px per pt; width/height {m["px"][0]/m["px"][1]:.4f}')
    P(f'safe area: x {sf["left"]} to {W-sf["right"]}, y {sf["top"]} to {H-sf["bottom"]} pt')
    P('| control | layout box x, y, w, h (pt) | drawn metal on the pixels w x h (pt) | asked height | nearest control, gap (pt) | in safe area | ok |')
    P('|---|---|---|---|---|---|---|')
    cs = [c for c in m['controls'] if 'read only' not in c['name']]; ok_all = True
    for c in m['controls']:
        x, y, w, h = c['box']
        reg = notmag[int(round(y*3))-6:int(round((y+h)*3))+6, int(round(x*3))-6:int(round((x+w)*3))+6]
        ys, xs = np.nonzero(reg); dw, dh = (xs.max()-xs.min()+1)/3, (ys.max()-ys.min()+1)/3
        need = NEED.get(c['name']); need = need[shape] if isinstance(need, dict) else need
        best = None
        if 'read only' not in c['name']:
            for o in cs:
                if o is c: continue
                ox, oy, ow, oh = o['box']
                gx = max(ox-(x+w), x-(ox+ow)); gy = max(oy-(y+h), y-(oy+oh)); g = max(gx, gy)   # separation of two boxes
                if best is None or g < best[1]: best = (o['name'], round(g, 2))
        safe = x >= sf['left'] and x+w <= W-sf['right'] and y >= sf['top'] and y+h <= H-sf['bottom']
        ok = (need is None or (dh >= need-0.34 and (c['name'] != 'Pause box' or dw >= 48-0.34))) and (best is None or best[1] >= 8) and (safe or 'read only' in c['name'])
        ok_all &= ok
        P(f'| {c["name"]} | {x:g}, {y:g}, {w:g}, {h:g} | {dw:.2f} x {dh:.2f} | {need or "none (not a control)"} | {(best[0]+", "+str(best[1])) if best else "-"} | {"yes" if safe else "NO"} | {"yes" if ok else "NO"} |')
    P('\n| text | size (pt) | typeface |'); P('|---|---|---|')
    seen = {}
    for t in m['texts']:
        k = t['name'].replace('row2', 'row1').replace('row3', 'row1').replace('row4', 'row1')
        if k in seen: continue
        seen[k] = t['pt']; P(f'| {k.replace("row1", "rows 1 to 4")} | {t["pt"]:g} | {t["family"].split(",")[0]} (Alegreya) |')
    smallest = min(t['pt'] for t in m['texts']); labels = [t['pt'] for t in m['texts'] if t['name'].endswith('label') and 'stat' not in t['name']]
    P(f'\nsmallest text {smallest:g} pt (asked 11 or more): {"yes" if smallest >= 11 else "NO"}; smallest button or tab label {min(labels):g} pt (asked 15 or more): {"yes" if min(labels) >= 15 else "NO"}; all controls ok: {"yes" if ok_all else "NO"}')
open('out/measures.md', 'w').write('\n'.join(out) + '\n')
