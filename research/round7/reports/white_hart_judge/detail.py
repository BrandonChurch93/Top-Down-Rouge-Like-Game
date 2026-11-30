import sys
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image
REPO = Path('/home/user/workspace/tdr_r6'); sys.path.insert(0, str(REPO / 'research/round6/tools'))
import mount_proof as mp
HART = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 MO16-1 - Clean - 1515x1038.webp'
r = {'MO15-1': mp.load_rig(REPO, 'MO15-1'), 'MO16-1': mp.transparent_rig(Image.open(HART).convert('RGBA')), 'MO4-1': mp.load_rig(REPO, 'MO4-1')}
for c, g in r.items():
    a = g[..., 3]; part = ((a > 8) & (a < 247)).sum(); solid = (a >= 128).sum()
    grey = cv.cvtColor(g[..., :3], cv.COLOR_RGB2GRAY).astype(np.float32)
    lap = cv.Laplacian(grey, cv.CV_32F)[a > 250]
    print(f'{c}: rig {g.shape[1]}x{g.shape[0]}, solid px {solid}, part-clear px {part} ({part/solid:.3%} of solid), sharpness (Laplacian sd inside) {lap.std():.1f}')
    for h in (91, 76):
        m = mp.centred(g, h); print(f'   {h} px mask area {m.sum()} px, width {np.ptp(np.where(m.any(0))[0])+1}')
# largest empty rectangle above the lance between the antlers, 91 px mask
def largest_rect(empty):
    best = (0, 0, 0, 0, 0); hgt = np.zeros(empty.shape[1], int)
    for y in range(empty.shape[0]):
        hgt = np.where(empty[y], hgt + 1, 0)
        for x in range(len(hgt)):
            mh = hgt[x]
            for x2 in range(x, len(hgt)):
                mh = min(mh, hgt[x2])
                if mh == 0: break
                ar = mh * (x2 - x + 1)
                if ar > best[0]: best = (ar, x2 - x + 1, mh, x, y - mh + 1)
    return best
for c in ('MO15-1', 'MO16-1'):
    rgb, a = mp.resize_rig(r[c], 91); m = a >= .5; h, w = m.shape
    # antler span: columns right of the helm, rows above the lance. find lance row at right edge
    tip_x = w - 1; tip_y = int(np.where(m[:, tip_x - 3])[0].mean())
    win = ~m[:tip_y - 1, int(w * .60):int(w * .93)]
    # only air enclosed between antlers: require ink both left and right in the same row within window
    left = np.maximum.accumulate(m[:tip_y - 1, int(w * .60):int(w * .93)], axis=1)
    right = np.maximum.accumulate(m[:tip_y - 1, int(w * .60):int(w * .93)][:, ::-1], axis=1)[:, ::-1]
    enclosed = win & left & right
    ar, rw, rh, x, y = largest_rect(enclosed)
    print(f'{c} at 91 px: lance row about y={tip_y}; largest clear box between the antlers above the lance: {rw}x{rh} px (need 10x8 for Frost brow at B=71); enclosed clear px {enclosed.sum()}')
    # air directly below lance, forward of forehead: rows tip_y+2..tip_y+12, from forehead column rightwards
    below = ~m[tip_y + 2:tip_y + 14, int(w * .70):]
    ar, rw, rh, x, y = largest_rect(below[:, :])
    print(f'   largest clear box under the lance forward of the brow (12 rows searched): {rw}x{rh} px')
