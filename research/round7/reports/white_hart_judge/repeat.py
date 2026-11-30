#!/usr/bin/env python3
"""Repeatability of mount_proof.py check-shape for MO16-1 vs MO4-1 (and all picks). Read only."""
import sys, itertools
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image
REPO = Path('/home/user/workspace/tdr_r6')
sys.path.insert(0, str(REPO / 'research/round6/tools'))
import mount_proof as mp
cv.setNumThreads(1)
HART = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 MO16-1 - Clean - 1515x1038.webp'
rigs = {c: mp.load_rig(REPO, c) for c in mp.MOUNTS}
src = Image.open(HART).convert('RGBA')
new = mp.transparent_rig(src)
old = rigs['MO15-1']
print('rig sizes (w,h): MO16-1', new.shape[1::-1], 'MO15-1', old.shape[1::-1], 'MO4-1', rigs['MO4-1'].shape[1::-1])

def mask(rig, h, interp=cv.INTER_AREA, thr=.5, dx=0, dy=0):
    w = round(rig.shape[1] * h / rig.shape[0])
    a = cv.resize(rig[..., 3].astype(np.float32) / 255, (w, h), interpolation=interp)
    m = np.zeros((300, 320), np.uint8)
    y, x = round(150 - (h - 1) / 2) + dy, round(160 - (w - 1) / 2) + dx
    m[y:y + h, x:x + w] = a >= thr
    return m

def d(a, b, h):
    iou, ch = mp.outline_distance(a, b, h)
    return 1 - iou, ch

def row(label, hm, h=76, other=None):
    o = other if other is not None else {c: mask(rigs[c], h) for c in mp.PICKS}
    v = {c: d(hm, o[c], h)[0] for c in mp.PICKS}
    lo = min(v, key=v.get)
    print(f'{label:58} MO4-1 {v["MO4-1"]:.4f}  lowest {lo} {v[lo]:.4f}')
    return v['MO4-1']

vals = {}
for rigname, rig in (('MO16-1', new), ('MO15-1', old)):
    print(f'\n===== {rigname} at 76 px (line 0.400) =====')
    r = []
    base = row('as the tool runs it', mask(rig, 76)); 
    a = mask(rig, 76); b = mask(rigs['MO4-1'], 76)
    inter, union = np.count_nonzero(a & b), np.count_nonzero(a | b)
    print(f'   intersection {inter} px, union {union} px, 1-IoU {1 - inter / union:.6f}; one px moved from union-only to intersection changes it by {1/union:.5f}')
    need = int(np.ceil(.4 * union)) - (union - inter)
    print(f'   pixels of difference short of 0.400 (union fixed): {need}')
    print('-- mask shifted one pixel against the other mounts (alignment)')
    for dx, dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)):
        r.append(row(f'shift dx={dx:+d} dy={dy:+d} (76 px grid)', mask(rig, 76, dx=dx, dy=dy)))
    print('-- source picture padded/shifted one source pixel before the tool (bbox crop undoes whole shifts)')
    for name, sl in (('drop 1 source row top', np.s_[1:, :]), ('drop 1 source row bottom', np.s_[:-1, :]),
                     ('drop 1 source col left', np.s_[:, 1:]), ('drop 1 source col right', np.s_[:, :-1])):
        r.append(row(name, mask(rig[sl], 76)))
    print('-- picture scaled plus and minus 1% (PIL Lanczos, premultiplied), then the tool')
    for s in (1.01, .99, 1.02, .98):
        im = Image.fromarray(rig, 'RGBA').convert('RGBa')
        im = im.resize((round(rig.shape[1] * s), round(rig.shape[0] * s)), Image.LANCZOS).convert('RGBA')
        rr = mp.transparent_rig(im)
        r.append(row(f'scaled x{s:.2f} -> {rr.shape[1]}x{rr.shape[0]}', mask(rr, 76)))
    print('-- Hart alone drawn 1 px taller or shorter than the other mounts (75, 77 vs 76 = about 1.3%)')
    for h in (75, 77):
        r.append(row(f'Hart at {h} px, others at 76', mask(rig, h)))
    print('-- all mounts at 75 or 77 px')
    for h in (75, 77):
        r.append(row(f'all at {h} px', mask(rig, h), h=h))
    print('-- another resampling filter (Hart only; then both Hart and other mounts)')
    for nm, ip in (('INTER_LINEAR', cv.INTER_LINEAR), ('INTER_CUBIC', cv.INTER_CUBIC), ('INTER_LANCZOS4', cv.INTER_LANCZOS4), ('INTER_NEAREST', cv.INTER_NEAREST)):
        r.append(row(f'{nm} on Hart only', mask(rig, 76, ip)))
        r.append(row(f'{nm} on all mounts', mask(rig, 76, ip), other={c: mask(rigs[c], 76, ip) for c in mp.PICKS}))
    for nm, ip in (('PIL BOX', Image.BOX), ('PIL BILINEAR', Image.BILINEAR), ('PIL BICUBIC', Image.BICUBIC), ('PIL LANCZOS', Image.LANCZOS)):
        def pm(g, h=76):
            w = round(g.shape[1] * h / g.shape[0])
            a = np.asarray(Image.fromarray(g[..., 3]).resize((w, h), ip), np.float32) / 255
            m = np.zeros((300, 320), np.uint8); y, x = round(150 - (h - 1) / 2), round(160 - (w - 1) / 2)
            m[y:y + h, x:x + w] = a >= .5; return m
        r.append(row(f'{nm} on all mounts', pm(rig), other={c: pm(rigs[c]) for c in mp.PICKS}))
    print('-- coverage threshold (tool uses 0.50)')
    for t in (.45, .48, .52, .55):
        r.append(row(f'threshold {t} on all mounts', mask(rig, 76, thr=t), other={c: mask(rigs[c], 76, thr=t) for c in mp.PICKS}))
    r = np.array(r)
    print(f'SPREAD {rigname}: base {base:.4f}; {len(r)} variants min {r.min():.4f} max {r.max():.4f} mean {r.mean():.4f} sd {r.std():.4f}; at or over 0.400: {(r >= .4).sum()}/{len(r)}')
    vals[rigname] = (base, r)
    print(f'\n===== {rigname} at 91 px =====')
    row('as the tool runs it', mask(rig, 91), h=91)
print('\nMO16-1 minus MO15-1, same variant, 76 px: mean %.4f min %.4f max %.4f' % ((vals['MO16-1'][1]-vals['MO15-1'][1]).mean(), (vals['MO16-1'][1]-vals['MO15-1'][1]).min(), (vals['MO16-1'][1]-vals['MO15-1'][1]).max()))
