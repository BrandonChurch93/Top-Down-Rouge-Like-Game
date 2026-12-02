#!/usr/bin/env python3
"""Eye-check sheet for extra set E (kit proofs): python3 eye_e.py <out.jpg> <substring> [<substring> ...]
or  python3 eye_e.py <out.jpg> --flagged   (every picture in ocr_E.jsonl with a flag)"""
import sys, json, cv2, numpy as np, sweep
out = sys.argv[1]
R = [json.loads(l) for l in open('ocr_E.jsonl')]
if sys.argv[2] == '--flagged':
    P = [r['path'] for r in R if r.get('flags')]
    skip = sys.argv[3:]
    P = [p for p in P if not any(s in p for s in skip)]
else:
    P = [r['path'] for r in R if any(s in r['path'] for s in sys.argv[2:])]
cells = []
for p in P:
    im = sweep.load(p); h, w = im.shape[:2]
    s = min(640 / w, 260 / h, 2.0)
    t = cv2.resize(im, (max(1, int(w * s)), max(1, int(h * s))), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    c = np.full((t.shape[0] + 30, 640, 3), 40, np.uint8); c[30:30 + t.shape[0], :t.shape[1]] = t
    name = p.split('Round 7 ')[1].split(' - ')[0]
    cv2.putText(c, name[:95], (2, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.36, (255, 255, 255), 1, cv2.LINE_AA)
    cv2.putText(c, name[95:190], (2, 25), cv2.FONT_HERSHEY_SIMPLEX, 0.36, (255, 255, 255), 1, cv2.LINE_AA)
    cells.append(c)
cols = 2; colsl = [[] for _ in range(cols)]; hs = [0] * cols
for c in cells:
    i = hs.index(min(hs)); colsl[i].append(c); hs[i] += c.shape[0] + 6
sheet = np.full((max(hs + [10]), cols * 646, 3), 20, np.uint8)
for i, col in enumerate(colsl):
    y = 0
    for c in col:
        sheet[y:y + c.shape[0], i * 646:i * 646 + 640] = c; y += c.shape[0] + 6
cv2.imwrite(out, sheet, [cv2.IMWRITE_JPEG_QUALITY, 80])
print(len(P), sheet.shape)
for p in P: print(' ', p.split('Round 7 ')[1][:150])
