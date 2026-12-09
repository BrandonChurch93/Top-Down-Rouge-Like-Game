# THE CUT OF THE FIVE STATUS MARKS (the look B), the pixels' half of dev/status-cut.mjs, which calls it:
#   python3 -B src/world/marks/dev/status-cut.py <ask.json> <out folder>
# The lead's order of Dec 7, 2026, 7:03 PM MT: "you cut the five by script from the two references of Dec 3
# (the drop, the flame, the flake and the spore from the bare shapes, the star from its badge), with NO new
# generated picture". Nothing here paints: every pixel of a mark is the reference's own, scaled down, but
# for the star's dark line (below), which the badge does not hold.
#
# The ask (written by status-cut.mjs, no number typed here but this script's own):
#   st1, st2: the two references' files (their sha256 is checked by the caller BEFORE this script runs)
#   boxPx: the largest a mark's box is drawn, in device pixels
#   boxes: for each look the painted box of the mark by code, in shares of the mark's box (x0, y0, x1, y1)
# For each look: its island of the sheet alone (the specks about it dropped), trimmed to its paint, fitted
# into its box of the mark by code with its shape kept (the same sum as status.ts, statusPictureBox) and
# scaled DOWN to that many pixels, each side to the pixel above, Lanczos in premultiplied colour
# (pipeline/art/PACK.md l.89: "down ... Lanczos 3 in premultiplied colour; never up").
#   bleed, burn, chill, rot: the first, second, third and fifth island of ST1 from the left (the fourth is
#     ST1's bent spark, not in use: kit/PROGRESS.md item 198).
#   shock: the fourth badge of ST2. The star is the badge's bright paint within its ring; its dark line is
#     laid by this script about it, in the tone and at the drawn breadth of ST1's own outline (both
#     MEASURED here on ST1), since on its badge the star stands on the badge's ground and has no line.
# Prints one JSON line: for each look its file, pixels, the source's box and what was measured.
import json
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

# This script's own numbers, none of the game's: an island is paint over SEEN of 255 and larger than SPECK
# pixels; paint is kept to GROW pixels about its island (its soft edge); the outline's tone is read where a
# pixel is darker than DARK; the star is the badge's paint brighter than BRIGHT within INNER of the badge's
# half breadth; a cut's alpha under HAZE of 255 is none.
SEEN = 8
SPECK = 500
GROW = 3
DARK = 70
BRIGHT = 95
INNER = 0.8
SOFT = 1.2
HAZE = 4
ST1_ORDER = {'bleed': 0, 'burn': 1, 'chill': 2, 'rot': 4}
ST2_ORDER = {'shock': 3}


def islands(rgba):
    lab, _ = ndi.label(rgba[:, :, 3] > SEEN)
    found = []
    for i, s in enumerate(ndi.find_objects(lab)):
        if (lab[s] == i + 1).sum() > SPECK:
            found.append((s, i + 1))
    found.sort(key=lambda t: t[0][1].start)
    return lab, found


def island(rgba, lab, s, i):
    """One island alone on a clear ground, with GROW pixels of room: (pixels, its box in the sheet)."""
    h, w = lab.shape
    y0, y1 = max(0, s[0].start - GROW), min(h, s[0].stop + GROW)
    x0, x1 = max(0, s[1].start - GROW), min(w, s[1].stop + GROW)
    sub = rgba[y0:y1, x0:x1].copy()
    mine = ndi.binary_dilation(lab[y0:y1, x0:x1] == i, iterations=GROW)
    sub[~mine] = 0
    return sub, (x0, y0, x1 - x0, y1 - y0)


def trim(sub, box):
    ys, xs = np.nonzero(sub[:, :, 3] > 0)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    return sub[y0:y1, x0:x1], (box[0] + int(x0), box[1] + int(y0), int(x1 - x0), int(y1 - y0))


def outline_of(sub):
    """ST1's outline on one mark: its breadth in the sheet's pixels and its tone (the dark band at its edge)."""
    paint = sub[:, :, 3] > SEEN
    dark = (sub[:, :, :3].max(axis=2) < DARK) & paint
    deep = ndi.distance_transform_edt(np.pad(paint, 1))[1:-1, 1:-1]
    lab, _ = ndi.label(dark)
    at_edge = np.unique(lab[(deep <= 1.5) & dark])
    band = np.isin(lab, at_edge[at_edge > 0])
    return float(np.percentile(deep[band], 90)), np.median(sub[band][:, :3], axis=0)


def fit(box, wide, high):
    """The largest box of the shape wide by high in the mark by code's painted box: its two sides, in shares."""
    bw, bh = box['x1'] - box['x0'], box['y1'] - box['y0']
    kx, ky = bw / wide, bh / high
    return (bw, high * kx) if kx <= ky else (wide * ky, bh)


def scale(sub, w, h):
    """Down to w by h, Lanczos in premultiplied colour; alpha under HAZE is none."""
    if w > sub.shape[1] or h > sub.shape[0]:
        raise SystemExit(f'status cut: a cut of {w}x{h} would enlarge its source of {sub.shape[1]}x{sub.shape[0]}')
    a = sub[:, :, 3:4] / 255.0
    pre = np.concatenate([sub[:, :, :3] * a, sub[:, :, 3:4]], axis=2)
    out = np.stack([np.asarray(Image.fromarray(pre[:, :, c].astype(np.float32), 'F').resize((w, h), Image.LANCZOS)) for c in range(4)], axis=2).astype(np.float64)
    alpha = np.clip(out[:, :, 3], 0, 255)
    alpha[alpha < HAZE] = 0
    rgb = np.where(alpha[:, :, None] > 0, out[:, :, :3] / np.maximum(alpha[:, :, None] / 255.0, 1e-6), 0)
    return np.concatenate([np.clip(np.rint(rgb), 0, 255), np.rint(alpha)[:, :, None]], axis=2).astype(np.uint8)


def star(badge, breadth, tone):
    """The star of a badge with a dark line `breadth` of the badge's pixels about it, on a clear ground."""
    h, w = badge.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    inner = np.hypot(xx - (w - 1) / 2, yy - (h - 1) / 2) < INNER * min(w, h) / 2
    lab, n = ndi.label((badge[:, :, :3].max(axis=2) > BRIGHT) & inner)
    if n == 0:
        raise SystemExit('status cut: no star was found on the badge')
    sizes = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
    body = ndi.binary_fill_holes(lab == int(np.argmax(sizes)) + 1)
    # The star lies clear of the limit it was looked for in: no point of it was cut, and no paint of the ring taken.
    if (body & ~ndi.binary_erosion(inner, iterations=2)).any():
        raise SystemExit('status cut: the star reaches the limit it was looked for in (INNER)')
    far = ndi.distance_transform_edt(~body)
    soft = lambda mask: np.clip(ndi.gaussian_filter(mask.astype(np.float64), SOFT), 0, 1)
    line = soft(far <= breadth)
    own = soft(body)
    out = np.zeros((h, w, 4))
    out[:, :, :3] = tone[None, None, :] * (1 - own[:, :, None]) + badge[:, :, :3] * own[:, :, None]
    out[:, :, 3] = 255 * line
    out[out[:, :, 3] < 1] = 0
    return out


def main():
    ask = json.load(open(sys.argv[1]))
    out_dir = sys.argv[2]
    st1 = np.asarray(Image.open(ask['st1']).convert('RGBA')).astype(np.float64)
    st2 = np.asarray(Image.open(ask['st2']).convert('RGBA')).astype(np.float64)
    lab1, found1 = islands(st1)
    lab2, found2 = islands(st2)
    if len(found1) != 5 or len(found2) != 5:
        raise SystemExit(f'status cut: five marks a sheet were looked for, {len(found1)} and {len(found2)} were found')
    cuts = {}
    facts = {}
    for look, k in ST1_ORDER.items():
        cuts[look] = trim(*island(st1, lab1, *found1[k]))
    measured = [outline_of(cuts[look][0]) for look in ST1_ORDER]
    tone = np.median(np.array([m[1] for m in measured]), axis=0)
    # The outline's breadth as it is DRAWN: of each mark its breadth in the sheet times its own scale down.
    drawn = []
    sizes = {}
    for (look, _), m in zip(ST1_ORDER.items(), measured):
        sub = cuts[look][0]
        fw, fh = fit(ask['boxes'][look], sub.shape[1], sub.shape[0])
        sizes[look] = (fw, fh)
        drawn.append(m[0] * fh * ask['boxPx'] / sub.shape[0])
    line_px = float(np.median(drawn))
    # The star: its own paint first, to know its size; then the line at the breadth that is drawn as ST1's.
    s, i = found2[ST2_ORDER['shock']]
    badge, bbox = island(st2, lab2, s, i)
    bare, _ = trim(star(badge, 0.0, tone), bbox)
    for _ in range(4):
        # The breadth in the badge's pixels depends on the cut's own size, which the line makes larger: a few turns settle it.
        fw, fh = fit(ask['boxes']['shock'], bare.shape[1], bare.shape[0])
        breadth = line_px * bare.shape[0] / (fh * ask['boxPx'])
        bare, sbox = trim(star(badge, breadth, tone), bbox)
    cuts['shock'] = (bare, sbox)
    sizes['shock'] = fit(ask['boxes']['shock'], bare.shape[1], bare.shape[0])
    for look in ['bleed', 'burn', 'chill', 'rot', 'shock']:
        sub, box = cuts[look]
        fw, fh = sizes[look]
        w = int(np.ceil(fw * ask['boxPx'] - 1e-9))
        h = int(np.ceil(fh * ask['boxPx'] - 1e-9))
        small = scale(sub, w, h)
        Image.fromarray(small, 'RGBA').save(f'{out_dir}/{look}.png', optimize=True)
        facts[look] = {'file': f'{look}.png', 'w': w, 'h': h, 'sourceBox': list(box), 'fit': [fw, fh], 'timesSmaller': sub.shape[0] / h}
    print(json.dumps({'cuts': facts, 'outlineDrawnPx': line_px, 'outlineTone': [int(round(c)) for c in tone], 'starLineInBadgePx': breadth}))


main()
