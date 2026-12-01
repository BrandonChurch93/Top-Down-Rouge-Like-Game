#!/usr/bin/env python3
"""PAB42c item 4: count blue on the kept AT22-5 m1 and m2 again, whole picture and in the packet's body mask,
with the PAB43 blue rule (HSV hue 180-250 deg, sat >0.35, value >0.35). Reads the review page's kept copies only."""
import json, numpy as np
from PIL import Image
from scipy import ndimage
KEY = 'r6/state/keys/T5c_Blind_Line_Packet_DZ_key.json'
out = {}
places = {p['moment']: p for p in json.load(open(KEY))['places']}
for mo in ('AT22-5 m1', 'AT22-5 m2'):
    src = 'rr6-deploy/assets6/tell/kept/' + mo.replace(' ', '_') + '.webp'
    im = Image.open(src).convert('RGB'); size0 = im.size
    if im.size != (1672, 941): im = im.resize((1672, 941), Image.LANCZOS)
    hsv = np.asarray(im.convert('HSV')).astype(float); h = hsv[..., 0] * 360 / 255; S = hsv[..., 1] / 255; V = hsv[..., 2] / 255
    blue = (h > 180) & (h < 250) & (S > 0.35) & (V > 0.35)
    m = np.asarray(Image.open(places[mo]['mask']).convert('L')) > 127
    row = {'read_from': src, 'size': size0}
    for name, s in (('whole_picture', blue), ('body_mask', blue & m), ('mask_box_pad40', None)):
        if s is None:
            ys, xs = np.nonzero(m); y0, y1, x0, x1 = max(ys.min() - 40, 0), ys.max() + 40, max(xs.min() - 40, 0), xs.max() + 40
            s = np.zeros_like(blue); s[y0:y1, x0:x1] = blue[y0:y1, x0:x1]
        lb, n = ndimage.label(s, structure=np.ones((3, 3)))
        sz = ndimage.sum(s, lb, range(1, n + 1)) if n else []
        objs = ndimage.find_objects(lb)
        big = sorted(range(n), key=lambda i: -sz[i])[:3]
        row[name] = {'blue_px': int(s.sum()), 'largest': [[int(sz[i]), objs[i][1].start, objs[i][0].start, objs[i][1].stop, objs[i][0].stop] for i in big]}
    out[mo] = row
json.dump(out, open('r6/kit/out/pab42c/PAB42c-tip-m2.json', 'w'), indent=1)
print(json.dumps(out))
