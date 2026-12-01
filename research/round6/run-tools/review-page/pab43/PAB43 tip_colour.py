#!/usr/bin/env python3
"""PAB43 (c): count red and blue pixels on the cut bodies of Blind Line Packet DZ, cut as build_t5c.py cuts them
(a 1671 px source resized to 1672x941 by LANCZOS, then the 1672x941 mask). Reads sources and masks only, never the strip.
A source under game/ is not opened: the review page's kept copy rr6-deploy/assets6/tell/kept/<moment>.webp is read in its place.
red: HSV hue <20 or >340 deg, sat >0.5, value >0.35; blue: hue 180-250 deg, sat >0.35, value >0.35;
danger: dE76 under 20 from #CD2449 or #E63962 (the window of danger_check.py). Clusters: 8-connected, 3 largest with boxes (x0,y0,x1,y1)."""
import json, sys, numpy as np
from PIL import Image
from scipy import ndimage
KEY = 'r6/state/keys/T5c_Blind_Line_Packet_DZ_key.json'
def lab(rgb):
    c = rgb / 255.0; c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
D = [lab(np.array([[[0xCD, 0x24, 0x49]]], float))[0, 0], lab(np.array([[[0xE6, 0x39, 0x62]]], float))[0, 0]]
out = []
for p in json.load(open(KEY))['places']:
    src = p['src']
    if src.startswith('game/'):
        src = 'rr6-deploy/assets6/tell/kept/' + p['moment'].replace(' ', '_') + '.webp'
    im = Image.open(src).convert('RGB')
    if im.size != (1672, 941): im = im.resize((1672, 941), Image.LANCZOS)
    a = np.asarray(im).astype(float); m = np.asarray(Image.open(p['mask']).convert('L')) > 127
    hsv = np.asarray(im.convert('HSV')).astype(float); h = hsv[..., 0] * 360 / 255; S = hsv[..., 1] / 255; V = hsv[..., 2] / 255
    sets = {'red': m & ((h < 20) | (h > 340)) & (S > 0.5) & (V > 0.35), 'blue': m & (h > 180) & (h < 250) & (S > 0.35) & (V > 0.35)}
    L = lab(a); sets['danger'] = m & ((np.linalg.norm(L - D[0], axis=-1) < 20) | (np.linalg.norm(L - D[1], axis=-1) < 20))
    row = {'place': p['place'], 'moment': p['moment'], 'read_from': src, 'body_px': int(m.sum()), 'box': p['box_on_picture']}
    for name, s in sets.items():
        lb, n = ndimage.label(s, structure=np.ones((3, 3)))
        objs = ndimage.find_objects(lb); sz = ndimage.sum(s, lb, range(1, n + 1)) if n else []
        big = sorted(range(n), key=lambda i: -sz[i])[:3]
        row[name] = int(s.sum())
        row[name + '_clusters'] = [[int(sz[i]), objs[i][1].start, objs[i][0].start, objs[i][1].stop, objs[i][0].stop] for i in big]
        if name in ('red', 'blue') and s.sum():
            row[name + '_mean_rgb'] = [round(float(x), 1) for x in a[s].mean(0)]
    out.append(row)
json.dump(out, open('r6/kit/out/pab43/PAB43-tip-colour.json', 'w'), indent=1)
for r in out: print(json.dumps(r))
