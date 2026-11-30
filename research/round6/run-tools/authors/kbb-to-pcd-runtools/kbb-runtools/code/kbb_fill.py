"""knight_builder_b: fill the removed Round 5 mark with floor copied from a shifted clean part of the same frame
(chunks of 160 px along x; for each, the offset whose copy best matches a 6 px ring round the hole; then a 4 px feather).
Replaces cv2.inpaint TELEA, which left a visible blur band where the old lane ran past the new one.  numpy + scipy + PIL."""
import numpy as np
from scipy import ndimage as ndi

def fill(im, hole, body, chunk=160, rng=(-320, 320), step=4):
    out = im.astype(np.float32).copy(); h, w = hole.shape
    bad = hole | body
    xs = np.where(hole.any(0))[0]
    if not len(xs): return im
    for x0 in range(xs.min(), xs.max() + 1, chunk):
        hc = np.zeros_like(hole); hc[:, x0:x0 + chunk] = hole[:, x0:x0 + chunk]
        if not hc.any(): continue
        ys_, xs_ = np.where(hc)
        ring = ndi.binary_dilation(hc, iterations=6) & ~bad
        ry, rx = np.where(ring)
        best = None
        for dy in range(rng[0], rng[1] + 1, step):
            for dx in range(-160, 161, 16):
                if dy == 0 and dx == 0: continue
                sy, sx = ys_ + dy, xs_ + dx
                if sy.min() < 0 or sy.max() >= h or sx.min() < 0 or sx.max() >= w: continue
                if bad[sy, sx].mean() > 0.002: continue
                qy, qx = ry + dy, rx + dx
                ok = (qy >= 0) & (qy < h) & (qx >= 0) & (qx < w)
                if ok.mean() < 0.9: continue
                c = np.abs(im[ry[ok], rx[ok]].astype(np.float32) - im[qy[ok], qx[ok]].astype(np.float32)).mean()
                if best is None or c < best[0]: best = (c, dy, dx)
        if best is None: continue
        _, dy, dx = best
        out[ys_, xs_] = im[ys_ + dy, xs_ + dx]
    # feather the seam: blend 4 px either side of the hole edge with a blurred copy
    edge = ndi.binary_dilation(hole, iterations=4) & ~ndi.binary_erosion(hole, iterations=4) & ~body
    bl = np.stack([ndi.uniform_filter(out[..., i], 5) for i in range(3)], -1)
    out[edge] = bl[edge]
    return np.clip(out, 0, 255).astype(np.uint8)


def fill_tiles(im, hole, body, tile=(120, 160), dyr=480, dxr=480, step=8, stats=False, seam=0, nosrc=None):
    """Round 6 strips5: tile the hole in both axes (120 x 160 px) so a wide hole (the AT61-1 m2 old cone, ~320 px wide)
    can still find a clean shifted source; offsets up to +-480 px.  Tiles are done in order and a filled tile is not used
    as a source (bad stays = original hole | body).  Returns (image, unfilled mask)."""
    out = im.astype(np.float32).copy(); h, w = hole.shape
    bad = hole | body
    left = hole.copy()
    ys, xs = np.where(hole)
    if not len(xs): return im, left
    done = np.zeros_like(hole)
    sbad = bad if nosrc is None else (bad | nosrc)   # strips5 rev c: named scenery (walls, rubble, banner) is never a source
    for y0 in range(ys.min(), ys.max() + 1, tile[0]):
        for x0 in range(xs.min(), xs.max() + 1, tile[1]):
            hc = np.zeros_like(hole); hc[y0:y0 + tile[0], x0:x0 + tile[1]] = hole[y0:y0 + tile[0], x0:x0 + tile[1]]
            if not hc.any(): continue
            ys_, xs_ = np.where(hc)
            ring = ndi.binary_dilation(hc, iterations=6) & ~bad
            ry, rx = np.where(ring)
            if not len(ry): ring = ndi.binary_dilation(hc, iterations=6) & ~body; ry, rx = np.where(ring)
            if stats:
                wide = ndi.binary_dilation(hc, iterations=60) & ~bad & ~hc
                g_ = im[wide].astype(np.float32).mean(-1) if wide.any() else out[ry, rx].mean(-1)
                rg_m, rg_s = float(g_.mean()), float(g_.std())
            best = None
            for dy in range(-dyr, dyr + 1, step):
                for dx in range(-dxr, dxr + 1, 16):
                    if dy == 0 and dx == 0: continue
                    sy, sx = ys_ + dy, xs_ + dx
                    if sy.min() < 0 or sy.max() >= h or sx.min() < 0 or sx.max() >= w: continue
                    if sbad[sy, sx].mean() > 0.002: continue
                    qy, qx = ry + dy, rx + dx
                    ok = (qy >= 0) & (qy < h) & (qx >= 0) & (qx < w)
                    if ok.mean() < 0.9: continue
                    c = np.abs(out[ry[ok], rx[ok]] - im[qy[ok], qx[ok]].astype(np.float32)).mean()
                    if stats:   # strips5 rev b: the copied tile must also look like the floor round it (mean and spread of grey)
                        src = im[sy, sx].astype(np.float32).mean(-1)
                        c += 0.5 * abs(src.mean() - rg_m) + 0.5 * abs(src.std() - rg_s)
                    if best is None or c < best[0]: best = (c, dy, dx)
            if best is None: continue
            _, dy, dx = best
            out[ys_, xs_] = im[ys_ + dy, xs_ + dx]
            left[ys_, xs_] = False
            done |= hc
    edge = ndi.binary_dilation(hole, iterations=4) & ~ndi.binary_erosion(hole, iterations=4) & ~body
    if seam:   # strips5 rev b: also feather the joins between neighbouring tiles inside the hole
        gy = np.zeros_like(hole); gx = np.zeros_like(hole)
        for y0 in range(ys.min(), ys.max() + 1, tile[0]): gy[max(0, y0 - seam):y0 + seam, :] = True
        for x0 in range(xs.min(), xs.max() + 1, tile[1]): gx[:, max(0, x0 - seam):x0 + seam] = True
        edge |= (gy | gx) & hole & ~body
    bl = np.stack([ndi.uniform_filter(out[..., i], 5) for i in range(3)], -1)
    out[edge] = bl[edge]
    return np.clip(out, 0, 255).astype(np.uint8), left
