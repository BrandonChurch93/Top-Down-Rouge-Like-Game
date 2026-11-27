#!/usr/bin/env python3
"""Cut a generated sprite sheet (transparent background) into aligned frames.

usage:
  slice.py SHEET.png OUTDIR --anim knight --grid 3x2            # animation frames -> knight_0.png ..
  slice.py SHEET.png OUTDIR --names axe,arrow,gem_cyan,gem_violet,coin,chest --grid 3x2   # separate items
  slice.py SHEET.png OUTDIR --anim explosion --grid 3x2 --cells # cut by equal grid cells (soft effects)

Animation frames are written on one shared canvas size, aligned on the upper body
so the figure does not jitter; items are cropped tight with a small margin.
Also writes OUTDIR/_check_<name>.png (frames side by side on grey) and, for
animations, OUTDIR/_check_<name>.gif so the motion can be looked at.
"""
import argparse, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi


def clean_alpha(rgba):
    a = rgba[..., 3].astype(np.float32)
    a = np.clip((a - 12.0) / (236.0 - 12.0), 0, 1)  # generator alpha tops out near 253 and has faint haze
    out = rgba.copy()
    out[..., 3] = (a * 255 + 0.5).astype(np.uint8)
    return out


def components(rgba, cols, rows, min_frac=0.004):
    al = rgba[..., 3] > 40
    lab, n = ndi.label(al, structure=np.ones((3, 3)))
    H, W = al.shape
    if n == 0:
        sys.exit("empty sheet")
    sizes = ndi.sum(al, lab, range(1, n + 1))
    coms = ndi.center_of_mass(al, lab, range(1, n + 1))
    big = [i for i in range(n) if sizes[i] >= min_frac * H * W]
    cells = {}
    for i in range(n):
        if sizes[i] < 6:
            continue
        cy, cx = coms[i]
        c = min(cols - 1, int(cx / (W / cols)))
        r = min(rows - 1, int(cy / (H / rows)))
        cells.setdefault((r, c), []).append(i + 1)
    frames = []
    for r in range(rows):
        for c in range(cols):
            ids = cells.get((r, c), [])
            if not ids:
                print(f"WARNING: grid cell row {r} col {c} is empty")
                continue
            m = np.isin(lab, ids)
            # keep soft edge pixels belonging to these parts
            m = ndi.binary_dilation(m, iterations=3) & (rgba[..., 3] > 0)
            ys, xs = np.where(m)
            y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            f = rgba[y0:y1, x0:x1].copy()
            f[..., 3] = np.where(m[y0:y1, x0:x1], f[..., 3], 0)
            frames.append(f)
    print(f"{len(big)} large parts, {len(frames)} frames from a {cols}x{rows} grid")
    for name_edge, hit in (("left", al[:, :2].any()), ("right", al[:, -2:].any()), ("top", al[:2].any()), ("bottom", al[-2:].any())):
        if hit:
            print(f"WARNING: artwork touches the {name_edge} edge of the sheet (something may be cut off)")
    return frames


def grid_cells(rgba, cols, rows):
    H, W = rgba.shape[:2]
    out = []
    for r in range(rows):
        for c in range(cols):
            out.append(rgba[r * H // rows:(r + 1) * H // rows, c * W // cols:(c + 1) * W // cols].copy())
    return out


def place(frame, size, cx, cy):
    """paste frame on a transparent canvas so that frame point (cx, cy) lands on the canvas centre"""
    W, H = size
    canvas = np.zeros((H, W, 4), np.uint8)
    ox, oy = int(round(W / 2 - cx)), int(round(H / 2 - cy))
    h, w = frame.shape[:2]
    x0, y0 = max(0, ox), max(0, oy)
    x1, y1 = min(W, ox + w), min(H, oy + h)
    canvas[y0:y1, x0:x1] = frame[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
    return canvas


def align(frames, upper=0.62, search=28):
    """align on the upper part of the figure (torso/rider), which stays put while legs move"""
    coms = []
    for f in frames:
        a = f[..., 3].astype(np.float32)
        top = a[: max(4, int(a.shape[0] * upper))]
        cy, cx = ndi.center_of_mass(top)
        coms.append((cx, cy))
    pad = 2 * search + 8
    W = int(max(2 * max(c[0], f.shape[1] - c[0]) for f, c in zip(frames, coms))) + pad
    H = int(max(2 * max(c[1], f.shape[0] - c[1]) for f, c in zip(frames, coms))) + pad
    placed = [place(f, (W, H), cx, cy) for f, (cx, cy) in zip(frames, coms)]
    # refine against frame 0 with a small search on a blurred grey+alpha image of the upper region
    def feat(p):
        g = p[..., :3].astype(np.float32).mean(axis=2) * (p[..., 3] / 255.0)
        g = g[: H // 2 + int(H * 0.08)]
        return ndi.gaussian_filter(g, 2.0)[::2, ::2]
    ref = feat(placed[0])
    out = [placed[0]]
    for p in placed[1:]:
        ft = feat(p)
        best, bd = (0, 0), None
        s2 = search // 2
        for dy in range(-s2, s2 + 1):
            for dx in range(-s2, s2 + 1):
                sh = np.roll(np.roll(ft, dy, 0), dx, 1)
                d = np.abs(sh - ref).mean()
                if bd is None or d < bd:
                    bd, best = d, (dx, dy)
        dx, dy = best[0] * 2, best[1] * 2
        out.append(np.roll(np.roll(p, dy, 0), dx, 1))
    # crop all frames to the shared bounding box, keep them the same size, 6 px margin
    union = np.zeros((H, W), bool)
    for p in out:
        union |= p[..., 3] > 0
    ys, xs = np.where(union)
    y0, y1 = max(0, ys.min() - 6), min(H, ys.max() + 7)
    x0, x1 = max(0, xs.min() - 6), min(W, xs.max() + 7)
    # keep the figure centred horizontally on its upper-body centre
    half = max(W // 2 - x0, x1 - W // 2)
    x0, x1 = W // 2 - half, W // 2 + half
    return [p[y0:y1, x0:x1] for p in out]


def crop(frame, margin=4):
    ys, xs = np.where(frame[..., 3] > 0)
    f = frame[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return np.pad(f, ((margin, margin), (margin, margin), (0, 0)))


def check_sheet(frames, path):
    h = max(f.shape[0] for f in frames)
    w = sum(f.shape[1] for f in frames) + 10 * (len(frames) + 1)
    bg = Image.new("RGBA", (w, h + 20), (120, 132, 110, 255))
    x = 10
    for f in frames:
        im = Image.fromarray(f)
        bg.alpha_composite(im, (x, 10))
        x += f.shape[1] + 10
    bg.convert("RGB").save(path)


def check_gif(frames, path, ms=90):
    ims = []
    for f in frames:
        bg = Image.new("RGBA", (f.shape[1], f.shape[0]), (120, 132, 110, 255))
        bg.alpha_composite(Image.fromarray(f))
        ims.append(bg.convert("P", palette=Image.ADAPTIVE))
    ims[0].save(path, save_all=True, append_images=ims[1:], duration=ms, loop=0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("sheet"); ap.add_argument("outdir")
    ap.add_argument("--anim"); ap.add_argument("--names")
    ap.add_argument("--grid", default="3x2")
    ap.add_argument("--cells", action="store_true", help="cut by equal grid cells instead of by separate parts")
    ap.add_argument("--order", help="comma list of frame indices to keep, in playback order, e.g. 0,1,2,4,5")
    a = ap.parse_args()
    cols, rows = (int(v) for v in a.grid.lower().split("x"))
    os.makedirs(a.outdir, exist_ok=True)
    rgba = clean_alpha(np.array(Image.open(a.sheet).convert("RGBA")))
    if rgba[..., 3].min() > 0:
        sys.exit("this sheet has no transparency; regenerate it with a transparent background")
    frames = grid_cells(rgba, cols, rows) if a.cells else components(rgba, cols, rows)
    if a.order:
        frames = [frames[int(i)] for i in a.order.split(",")]
    if a.anim:
        for old in [f for f in os.listdir(a.outdir) if f.startswith(a.anim + "_") and f.endswith(".png")]:
            os.remove(os.path.join(a.outdir, old))
        out = frames if a.cells else align(frames)
        for i, f in enumerate(out):
            Image.fromarray(f).save(os.path.join(a.outdir, f"{a.anim}_{i}.png"))
        check_sheet(out, os.path.join(a.outdir, f"_check_{a.anim}.png"))
        check_gif(out, os.path.join(a.outdir, f"_check_{a.anim}.gif"))
        print(f"wrote {len(out)} frames of {out[0].shape[1]}x{out[0].shape[0]} as {a.anim}_N.png")
    else:
        names = a.names.split(",")
        if len(names) != len(frames):
            sys.exit(f"expected {len(names)} items, found {len(frames)}")
        out = [crop(f) for f in frames]
        for n, f in zip(names, out):
            Image.fromarray(f).save(os.path.join(a.outdir, n + ".png"))
            print(n, f"{f.shape[1]}x{f.shape[0]}")
        check_sheet(out, os.path.join(a.outdir, "_check_items.png"))


if __name__ == "__main__":
    main()
