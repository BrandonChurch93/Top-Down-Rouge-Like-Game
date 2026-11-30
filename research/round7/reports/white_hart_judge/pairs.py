#!/usr/bin/env python3
"""(d) every pair among the eight picked mounts, same measure; (c) plates for the eye."""
import sys
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
REPO = Path('/home/user/workspace/tdr_r6')
sys.path.insert(0, str(REPO / 'research/round6/tools'))
import mount_proof as mp
cv.setNumThreads(1)
HART = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 MO16-1 - Clean - 1515x1038.webp'
rigs = {c: mp.load_rig(REPO, c) for c in mp.MOUNTS}
rigs['MO16-1'] = mp.transparent_rig(Image.open(HART).convert('RGBA'))
names = {c: mp.MOUNTS[c][0] for c in mp.MOUNTS}; names['MO16-1'] = 'White Hart take 2'
codes = list(mp.PICKS)
for h in (91, 76):
    m = {c: mp.centred(rigs[c], h) for c in rigs}
    print(f'\n== {h} px: 1-IoU / contour over H, the eight picked mounts against each other')
    print('        ' + ' '.join(f'{c:>11}' for c in codes))
    pairs = []
    for i, a in enumerate(codes):
        cells = []
        for j, b in enumerate(codes):
            if j <= i: cells.append(' ' * 11); continue
            iou, ch = mp.outline_distance(m[a], m[b], h)
            pairs.append((1 - iou, ch, a, b)); cells.append(f'{1-iou:.3f}/{ch:.3f}')
        print(f'{a:7} ' + ' '.join(cells))
    pairs.sort()
    print('lowest five pairs by 1-IoU:')
    for v, ch, a, b in pairs[:5]: print(f'  {a} {names[a]} vs {b} {names[b]}: 1-IoU {v:.4f}, contour/H {ch:.4f}')
    print(f'pairs under 0.400: {sum(p[0] < .4 for p in pairs)} of {len(pairs)}; under 0.035 contour: {sum(p[1] < .035 for p in pairs)}; median 1-IoU {np.median([p[0] for p in pairs]):.3f}')
    # best alignment (min over +-3 px shifts) for the Hart takes vs wolf
    for hc in ('MO15-1', 'MO16-1'):
        best = min((1 - mp.outline_distance(np.roll(m[hc], (dy, dx), (0, 1)), m['MO4-1'], h)[0], dx, dy) for dx in range(-4, 5) for dy in range(-4, 5))
        print(f'{hc} vs MO4-1 closest alignment within 4 px: 1-IoU {best[0]:.4f} at dx={best[1]} dy={best[2]}')
    allp = []
    for i, a in enumerate(codes):
        for b in codes[i+1:]:
            best = min(1 - mp.outline_distance(np.roll(m[a], (dy, dx), (0, 1)), m[b], h)[0] for dx in range(-4, 5) for dy in range(-4, 5))
            allp.append((best, a, b))
    allp.sort(); print('picked pairs, closest alignment within 4 px, lowest three:', [(round(v, 4), a, b) for v, a, b in allp[:3]])

# plates
def at(rig, h):
    rgb, a = mp.resize_rig(rig, h); return rgb, a
def floor_patch(land, w, h):
    try:
        im = mp.clean(REPO, 4 if land >= 7 else 3, f'LA{land}').convert('RGB')
        # plate about 24 L wide -> scale so 96.4 px/L
        s = 96.4 * 24 / im.width
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        x, y = im.width // 2 - w // 2, im.height // 2 - h // 2
        return np.array(im.crop((x, y, x + w, y + h)))
    except Exception as e:
        print('floor', land, 'not found', e); return np.full((h, w, 3), 96, np.uint8)
order = ['MO15-1', 'MO16-1', 'MO4-1']
W, H = 190, 120
for land in (7, 8, 1):
    fl = floor_patch(land, W * 3, H)
    for k, c in enumerate(order):
        rgb, a = at(rigs[c], 91)
        hh, ww = a.shape; x0 = k * W + (W - ww) // 2; y0 = (H - hh) // 2
        reg = fl[y0:y0+hh, x0:x0+ww]
        fl[y0:y0+hh, x0:x0+ww] = mp.over(reg, rgb.astype(np.float32), a)
    im = Image.fromarray(fl)
    im.save(f'game_size_LA{land}_1x.png')
    im.resize((W * 3 * 4, H * 4), Image.NEAREST).save(f'game_size_LA{land}_4x.png')
# silhouette overlay at 76 px, enlarged: hart red, wolf blue, both white
for hc in ('MO15-1', 'MO16-1'):
    a = mp.centred(rigs[hc], 76).astype(bool); b = mp.centred(rigs['MO4-1'], 76).astype(bool)
    ys, xs = np.where(a | b); sl = np.s_[ys.min()-2:ys.max()+3, xs.min()-2:xs.max()+3]
    o = np.zeros(a.shape + (3,), np.uint8) + 30
    o[a & ~b] = (230, 70, 60); o[b & ~a] = (70, 120, 240); o[a & b] = (235, 235, 235)
    Image.fromarray(o[sl]).resize((o[sl].shape[1] * 6, o[sl].shape[0] * 6), Image.NEAREST).save(f'overlay76_{hc}_vs_MO4-1.png')
# take 2 vs take 1 difference at 76
a = mp.centred(rigs['MO16-1'], 76).astype(bool); b = mp.centred(rigs['MO15-1'], 76).astype(bool)
ys, xs = np.where(a | b); sl = np.s_[ys.min()-2:ys.max()+3, xs.min()-2:xs.max()+3]
o = np.zeros(a.shape + (3,), np.uint8) + 30; o[a & ~b] = (230, 70, 60); o[b & ~a] = (70, 120, 240); o[a & b] = (235, 235, 235)
Image.fromarray(o[sl]).resize((o[sl].shape[1] * 6, o[sl].shape[0] * 6), Image.NEAREST).save('overlay76_MO16-1_vs_MO15-1.png')
print('take 2 only px', (a & ~b).sum(), 'take 1 only px', (b & ~a).sum())
# full size side by side on grey
def full(rig, h=700):
    im = Image.fromarray(rig, 'RGBA'); im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    bg = Image.new('RGBA', im.size, (110, 112, 115, 255)); bg.alpha_composite(im); return bg.convert('RGB')
ims = [full(rigs[c]) for c in order]
sheet = Image.new('RGB', (sum(i.width for i in ims) + 40, 700), (110, 112, 115)); x = 0
for i in ims: sheet.paste(i, (x, 0)); x += i.width + 20
sheet.save('full_size_side_by_side.jpg', quality=90)
# head crops of the two takes at source scale
for c in ('MO15-1', 'MO16-1'):
    r = rigs[c]; hh, ww = r.shape[:2]
    crop = Image.fromarray(r, 'RGBA').crop((int(ww * .5), 0, ww, int(hh * .55)))
    bg = Image.new('RGBA', crop.size, (110, 112, 115, 255)); bg.alpha_composite(crop); bg.convert('RGB').save(f'head_{c}.jpg', quality=90)
