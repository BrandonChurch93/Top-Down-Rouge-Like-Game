#!/usr/bin/env python3
"""Read placed art straight out of the plan repo's git objects (read only: nothing is checked out,
fetched or written in the repo). The repo's working tree is a sparse checkout, so most pictures are
not on disk; they are all in the object store.

  from artlib import load, piece
  im = load('references/drafts/round-3/clean/Rouge lite Game - Round 3 PA1 - Clean - 1672x941.png')
  im = piece('whetstone')            # the cropped (and, where the index says so, keyed) piece as RGBA
                                     # an entry with `matte` (a grey picture in art/, as large as its box) is cut by it

CLI:  python3 artlib.py <id> [<id> ...] [--max 512]   writes art/cache/<id>.webp for a layout to place
"""
import io, json, os, subprocess, sys, functools
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = '/home/user/workspace/tdr_r6'
REV = '0163011230bdc61429fdf94de8baa99c0f0ca3e6'   # origin/main, Nov 30 2026 1:12 AM MT

def blob(path, rev=REV):
    return subprocess.check_output(['git', '-C', REPO, 'cat-file', 'blob', f'{rev}:{path}'])

def load(path, rev=REV):
    im = Image.open(io.BytesIO(blob(path, rev))); im.load(); return im

@functools.lru_cache(maxsize=1)
def index():
    with open(os.path.join(HERE, 'art_index.json')) as f:
        d = json.load(f)
    return {p['id']: p for p in d['pieces']}

def piece(pid, isolate=True):
    """The piece as a picture. For a cell of a sheet with a clear ground, paint of a neighbouring
    cell that reaches into the box is cleared (isolate=True)."""
    p = index()[pid]
    im = load(p['path'])
    if p.get('box'):
        x, y, w, h = p['box']
        if isolate and p.get('alpha') and im.mode == 'RGBA':
            import numpy as np
            from scipy import ndimage as ndi
            a = np.array(im.getchannel('A')); g = a > 8; j = p.get('join', 6)
            lab, k = ndi.label(ndi.binary_dilation(g, iterations=j) if j > 0 else g)
            keep = np.zeros(g.shape, bool)
            for i, sl in enumerate(ndi.find_objects(lab), 1):
                m = (lab[sl] == i) & g[sl]
                if not m.any(): continue
                ys, xs = np.where(m)
                x0 = sl[1].start + xs.min(); x1 = sl[1].start + xs.max(); y0 = sl[0].start + ys.min(); y1 = sl[0].start + ys.max()
                if x0 >= x and y0 >= y and x1 < x + w and y1 < y + h: keep[sl] |= (lab[sl] == i)
            im = im.copy(); im.putalpha(Image.fromarray(np.where(keep, a, 0).astype('uint8')))
        im = im.crop((x, y, x + w, y + h))
    if p.get('matte'):          # a cut of a painting with no clear ground: the alpha is a grey picture in art/, as large as the box
        m = Image.open(os.path.join(HERE, p['matte'])).convert('L')
        if m.size != im.size: raise ValueError(f'{pid}: the matte is {m.size}, the piece {im.size}')
        im = im.convert('RGBA'); im.putalpha(m)
    return im

if __name__ == '__main__':
    args = sys.argv[1:]; mx = None
    if '--max' in args:
        i = args.index('--max'); mx = int(args[i + 1]); del args[i:i + 2]
    os.makedirs(os.path.join(HERE, 'cache'), exist_ok=True)
    for pid in args:
        im = piece(pid)
        if mx and max(im.size) > mx:
            im.thumbnail((mx, mx), Image.LANCZOS)
        out = os.path.join(HERE, 'cache', pid + '.webp')
        im.save(out, quality=90, method=4); print(out, im.size, im.mode)
