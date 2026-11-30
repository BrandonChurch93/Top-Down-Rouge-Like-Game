import sys; sys.dont_write_bytecode = True
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
REPO = Path('/home/user/workspace/tdr_r6'); sys.path.insert(0, str(REPO / 'research/round6/tools'))
import mount_proof as mp
cv.setNumThreads(1)
HART = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 MO16-1 - Clean - 1515x1038.webp'
def rigs(codes):
    out = {}
    for c in codes:
        g = mp.transparent_rig(Image.open(HART).convert('RGBA')) if c == 'MO16-1' else mp.load_rig(REPO, c)
        rgb, a = mp.resize_rig(g, 91); out[c] = (rgb, a)
    return out
def grid_picture(rgb, a, z=8, pad=20, boxes=()):
    h, w = a.shape; H, W = h + 2 * pad, w + 2 * pad
    bg = np.full((H, W, 3), (40, 46, 56), np.float32)
    bg[pad:pad + h, pad:pad + w] = bg[pad:pad + h, pad:pad + w] * (1 - a[..., None]) + rgb * a[..., None]
    im = Image.fromarray(bg.astype(np.uint8)).resize((W * z, H * z), Image.NEAREST); d = ImageDraw.Draw(im)
    for x in range(0, w + 1, 10):
        d.line([((x + pad) * z, 0), ((x + pad) * z, H * z)], fill=(255, 255, 255) if x % 50 == 0 else (120, 120, 120), width=1); d.text(((x + pad) * z + 2, 2), str(x), fill=(255, 255, 0))
    for y in range(0, h + 1, 10):
        d.line([(0, (y + pad) * z), (W * z, (y + pad) * z)], fill=(255, 255, 255) if y % 50 == 0 else (120, 120, 120), width=1); d.text((2, (y + pad) * z + 2), str(y), fill=(255, 255, 0))
    for (x0, y0, x1, y1, col, lab) in boxes:
        d.rectangle([(x0 + pad) * z, (y0 + pad) * z, (x1 + pad) * z - 1, (y1 + pad) * z - 1], outline=col, width=2)
        if lab: d.text(((x0 + pad) * z + 3, (y0 + pad) * z + 3), lab, fill=col)
    return im
