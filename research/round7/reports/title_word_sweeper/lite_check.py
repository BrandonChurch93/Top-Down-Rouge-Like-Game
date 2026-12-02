#!/usr/bin/env python3
"""Find where the reader saw the token LITE and cut a context crop, for looking by eye.
Writes one sheet eye/lite_01.jpg and eye/lite_notes.json."""
import os, re, json
os.environ['OMP_THREAD_LIMIT'] = '1'
import numpy as np, cv2
import sweep, eyes
from sweep import short
tg = []
for s in 'AB':
    for l in open(os.path.join(sweep.OUT, f'ocr_{s}.jsonl')):
        r = json.loads(l)
        if 'LITE' in r['flags']:
            tg.append((s, r['path']))
items = []; notes = {}
for s, p in tg:
    bgr = sweep.load(p); h, w = bgr.shape[:2]
    bs = eyes.boxes(bgr, lambda u: 'LITE' in u)
    notes[p] = [(b[0], b[1], int(b[2]), int(b[3]), int(b[4]), int(b[5]), round((b[5]-b[3])/h, 3)) for b in bs]
    used = []
    for b in sorted(bs, key=lambda b: -(b[5]-b[3])):
        cx, cy = (b[2]+b[4])/2, (b[3]+b[5])/2
        if any(abs(cx-ux) < 0.08*w and abs(cy-uy) < 0.04*h for ux, uy in used): continue
        used.append((cx, cy))
        bw, bh = b[4]-b[2], b[5]-b[3]
        x0 = int(max(0, b[2]-2.0*bw-30)); x1 = int(min(w, b[4]+2.0*bw+30))
        y0 = int(max(0, b[3]-1.5*bh-10)); y1 = int(min(h, b[5]+1.5*bh+10))
        items.append((f'{s} {short(p)} {b[1]} h={round(bh/h,3)}', bgr[y0:y1, x0:x1]))
        if len(used) == 2: break
    if not bs:
        notes[p] = 'no LITE box on re-read'
json.dump(notes, open(os.path.join(eyes.OUT, 'lite_notes.json'), 'w'), indent=1)
idx = eyes.tile(items, 'lite', 3, 500, 150, 6)
json.dump(idx, open(os.path.join(eyes.OUT, 'lite_index.json'), 'w'), indent=0)
for k, v in notes.items(): print(short(k), v)
