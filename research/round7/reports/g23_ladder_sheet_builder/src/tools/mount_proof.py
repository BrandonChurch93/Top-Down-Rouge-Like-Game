#!/usr/bin/env python3
"""Dusk Knight: regenerate mounted-rider floor proof or test a new Hart cut-out.

From the repo root:
  python3 research/round6/tools/mount_proof.py --repo . board --out /tmp/plates
  python3 research/round6/tools/mount_proof.py --repo . board --out /tmp/plates --hart hart.png
  python3 research/round6/tools/mount_proof.py --repo . check-shape hart.png
Needs the DejaVu Sans fonts installed (DejaVuSans.ttf and DejaVuSans-Bold.ttf).

The clone is read only. Some clean art is in Git HEAD but not in the working
tree; use git show for those paths. Input art has real RGBA transparency.
"""
from argparse import ArgumentParser
from functools import lru_cache
from io import BytesIO
from itertools import product
from pathlib import Path
import csv
import subprocess
import cv2 as cv
import numpy as np
from PIL import Image, ImageDraw, ImageFont

SCALE = 96.4
DARK = np.array([20, 21, 22], np.uint8)
LIGHT = np.array([231, 230, 225], np.uint8)
SHADOW = np.array([16, 17, 18], np.uint8)
INK_PASS = 3.0
TIE_LOW, TIE_HIGH = .395, .405  # LR225: outline distance inside this band is a tie with the 0.400 line
RADIUS_TWO = np.array([[0, 0, 1, 0, 0], [0, 1, 1, 1, 0], [1, 1, 1, 1, 1],
                       [0, 1, 1, 1, 0], [0, 0, 1, 0, 0]], dtype=np.uint8)
MOUNTS = {
    "MO15-1": ("White Hart", 5, "MO15-1", None, .56),
    "MO1-1": ("Destrier", 3, "MO1", (12, 10, 570, 450), .55),
    "MO7-1": ("Giant Boar", 3, "MO7", (10, 210, 555, 720), .56),
    "MO4-1": ("War Wolf", 3, "MO4", (10, 210, 553, 720), .58),
    "MO2-2": ("Aurochs", 3, "MO2", (560, 10, 1135, 440), .56),
    "MO9-3": ("Sabre Cat", 3, "MO9", (1110, 210, 1671, 720), .55),
    "MO5-3": ("Ivory War Bear", 3, "MO5", (1110, 210, 1671, 720), .55),
    "MO14-2": ("Ember Wingless Drake", 4, "MO14-2", None, .53),
    "MO12-3": ("Pale Grey Gryphon", 3, "MO12", (1100, 210, 1671, 720), .55),
}
PICKS = tuple(MOUNTS)[1:]
PROOF_CODES = ("MO15-1", "MO5-3", "MO12-3")
POSITIONS = list(product((.34, .50, .66), (.38, .52, .66)))
FONT = "DejaVuSans.ttf"
BOLD = "DejaVuSans-Bold.ttf"


def clean(repo, rnd, code):
    directory = f"references/drafts/round-{rnd}/clean"
    p = next((repo / directory).glob(f"Rouge lite Game - Round {rnd} {code} - Clean - *"), None)
    if p:
        return Image.open(p)
    path = next(x for x in files(repo, directory) if f" {code} - Clean - " in x)
    return Image.open(BytesIO(subprocess.check_output(["git", "-C", str(repo), "show", "HEAD:" + path])))


@lru_cache
def files(repo, directory):
    return subprocess.check_output(
        ["git", "-C", str(repo), "ls-tree", "-r", "--name-only", "HEAD", "--", directory],
        text=True,
    ).splitlines()


def transparent_rig(image):
    if "A" not in image.getbands():
        raise ValueError("Use a clean transparent cut-out, not a stamped JPG or flat grey background.")
    im = np.array(image.convert("RGBA"))
    _, component, stats, _ = cv.connectedComponentsWithStats((im[:, :, 3] >= 128).astype(np.uint8), connectivity=8)
    if len(stats) == 1:
        raise ValueError("No alpha foreground.")
    core = component == 1 + stats[1:, cv.CC_STAT_AREA].argmax()
    x, y, w, h = cv.boundingRect(core.astype(np.uint8))
    if core.sum() > .95 * core.size:
        raise ValueError("Expected a cut-out, not an opaque scene.")
    keep = cv.dilate(core.astype(np.uint8), cv.getStructuringElement(cv.MORPH_ELLIPSE, (7, 7))) != 0
    im[:, :, 3] *= keep
    return im[y:y + h, x:x + w]


def load_rig(repo, code):
    _, rnd, sheet, crop, _ = MOUNTS[code]
    im = clean(repo, rnd, sheet)
    return transparent_rig(im.crop(crop) if crop else im)


def resize_rig(rig, h):
    w = round(rig.shape[1] * h / rig.shape[0])
    a = rig[..., 3].astype(np.float32) / 255
    b = cv.resize(a, (w, h), interpolation=cv.INTER_AREA)
    premul = cv.resize(rig[..., :3].astype(np.float32) * a[..., None], (w, h), interpolation=cv.INTER_AREA)
    rgb = np.clip(np.rint(premul / np.maximum(b, 1e-7)[..., None]), 0, 255).astype(np.uint8)
    return rgb, b


def over(floor, colour, a):
    return np.uint8(np.round(floor * (1 - a[..., None]) + colour * a[..., None]))


def shift(m, dy, dx):
    t = np.roll(m, (dy, dx), axis=(0, 1))
    if dy > 0: t[:dy] = False
    if dy < 0: t[dy:] = False
    if dx > 0: t[:, :dx] = False
    if dx < 0: t[:, dx:] = False
    return t


def narrow_gap(m, px_per_l):
    # Prevent filling between opposed branches, lance/antler or opposed legs.
    # At 96.4 px/L protect 1–2 px bracketed gaps.
    gap = np.zeros_like(m)
    rx = max(1, round(2 * px_per_l / SCALE))
    for dy, dx in ((1, 0), (0, 1), (1, 1), (1, -1)):
        for i, j in product(range(1, rx + 1), repeat=2):
            if i + j <= rx + 1:
                gap |= shift(m, dy * i, dx * i) & shift(m, -dy * j, -dx * j)
    return gap & ~m


def dt(a):
    return cv.distanceTransform(a.astype(np.uint8), cv.DIST_L2, cv.DIST_MASK_PRECISE)


def luminance(rgb):
    u = rgb.astype(np.float64) / 255
    v = np.where(u <= .04045, u / 12.92, ((u + .055) / 1.055)**2.4)
    return .2126 * v[..., 0] + .7152 * v[..., 1] + .0722 * v[..., 2]


def ratio(a, b):
    return (np.maximum(a, b) + .05) / (np.minimum(a, b) + .05)


def grey(s):
    x = luminance(s)
    a = np.where(x <= .0031308, x * 12.92, 1.055 * np.power(x, 1 / 2.4) - .055)
    return np.tile(np.uint8(np.round(a * 255))[..., None], (1, 1, 3))


def pose(floor, srgb, alpha, ground_x_frac, px_per_l=SCALE, light=False):
    """Return actual before/after RGB, original contour and exactly rendered ink."""
    fh, fw = floor.shape[:2]
    h, w = alpha.shape
    y, x = 12, (fw - w) // 2
    full_c = np.zeros_like(floor)
    full_a = np.zeros((fh, fw), np.float32)
    full_c[y:y + h, x:x + w] = srgb
    full_a[y:y + h, x:x + w] = alpha
    before = over(floor, full_c, full_a)
    m = full_a >= .5
    grow = px_per_l / SCALE
    dist_in, dist_out = dt(m), dt(~m)
    gaps = narrow_gap(m, px_per_l)

    gy, gx = y + .945 * h, x + ground_x_frac * w  # demonstration anchors only
    yy, xx = np.ogrid[:fh, :fw]
    rx, ry = .75 * px_per_l / 2, .24 * px_per_l / 2
    rr = np.sqrt(((xx - gx) / rx)**2 + ((yy - gy) / ry)**2)
    shade = np.clip((1 - rr) * ry / (.052 * px_per_l), 0, 1)
    shade *= .35
    shaded = over(floor, SHADOW, shade)

    inner = m & (dist_in <= max(1.0, grow))
    outer = ~m & ~gaps & (dist_out <= max(1.0, grow))
    # Coverage of the dark stroke is opaque in its one-pixel sampled core.
    # Shape is unchanged inside protected gaps; art alpha remains elsewhere.
    fill_a = full_a.copy()
    fill_c = full_c.copy()
    fill_a[inner | outer] = 1
    fill_c[inner | outer] = DARK
    rim = np.zeros_like(m)
    if light:
        rim = m & ~inner & (dist_in <= max(2, 2 * grow))
        # A one-pixel tine cannot carry dark ink plus an inner light hairline.
        # Move the light companion to the existing outer strip only where the
        # inner one is out of reach. Keep the original inner dark edge.
        near_rim = cv.dilate(rim.astype(np.uint8), RADIUS_TWO) > 0
        rim |= outer & ~near_rim
        fill_a[rim] = 1
        fill_c[rim] = LIGHT
    after = over(shaded, fill_c, fill_a)
    assert not np.any((outer | rim) & gaps), "Outline filled a protected gap"
    return before, after, m, inner, outer, rim, gaps


def values_near_visible_floor(scene, visible):
    # Each pixel resolves to the nearest actually visible floor pixel.
    _, units = cv.distanceTransformWithLabels(
        (~visible).astype(np.uint8), cv.DIST_L2, 5, labelType=cv.DIST_LABEL_PIXEL
    )
    q = np.zeros(units.max() + 1, dtype=np.float64)
    q[units[visible]] = luminance(scene)[visible]
    return q[units]


def edge_score(before, after, m, inner, outer, rim, _):
    core = m & (dt(m) <= 1)
    faint = (~m) & (dt(~m) > 1)
    window = RADIUS_TWO
    y0 = luminance(before)
    base = ratio(y0, values_near_visible_floor(before, faint))
    base = cv.dilate((base * m).astype(np.float32), window)
    y1 = luminance(after)
    # Fully uncovered floor outside the original alpha skirt and all added ink.
    bg1 = values_near_visible_floor(after, ~(m | outer) & (dt(~m) > 1.5))
    ink = ratio(y1, bg1)
    # Both inks must be actually rendered. Seek the best local ink no farther
    # than 2 screen px from each original contour pixel; not a palette lookup.
    nearby = cv.dilate(
        (ink * (inner | outer | rim)).astype(np.float32),
        window,
    )
    p10base, p10, med = np.percentile(base[core], 10), np.percentile(nearby[core], 10), np.median(nearby[core])
    return p10base, p10, med, np.mean(nearby[core] >= INK_PASS), np.count_nonzero(core)


def get_patch(scene, w, h, x, y):
    a, b = round(scene.shape[1] * x - w / 2), round(scene.shape[0] * y - h / 2)
    return scene[b:b + h, a:a + w]


def title(draw, x, y, words, size, bold=False):
    draw.text((x, y), words, font=ImageFont.truetype(BOLD if bold else FONT, size), fill="#f2ecde")


def board(repo, out, hart=None):
    out.mkdir(parents=True, exist_ok=True)
    rigs = {c: resize_rig(load_rig(repo, c), 91) for c in MOUNTS}
    if hart:
        rigs["MO15-1"] = resize_rig(transparent_rig(Image.open(hart)), 91)
    print(f"Hart input: {hart.name if hart else 'Round 5 MO15-1 (baseline)'}")
    floors = {}
    for land in range(1, 9):
        im = np.array(clean(repo, 3 if land < 7 else 4, f"LA{land}").convert("RGB"))
        factor = 24 * SCALE / im.shape[1]
        floors[land] = cv.resize(im, (round(im.shape[1] * factor), round(im.shape[0] * factor)))
    rows = []
    tiles = {}
    W, H = 176, 124
    for code, land, mode in product(rigs, floors, ["dark", "dark+light"]):
        srgb, a = rigs[code]
        for i, (x, y) in enumerate(POSITIONS):
            patch = get_patch(floors[land], W, H, x, y)
            r = pose(patch, srgb, a, MOUNTS[code][-1], light=(mode == "dark+light"))
            s = edge_score(*r)
            rows.append((code, land, mode, x, y, *s))
            if i == 4:
                tiles[code, land, mode] = (r[0], r[1], s)
    with (out / "rider_edge_measurements.csv").open("w", newline="") as f:
        wr = csv.writer(f)
        wr.writerow(("mount", "land", "mode", "x_fraction", "y_fraction", "p10_before", "p10_after", "median_after", "fraction_at_least_3", "sampled_contour_px"))
        wr.writerows(rows)

    modes = {}
    for land in floors:
        minima = {mode: min(r[6] for r in rows if r[1:3] == (land, mode)) for mode in ["dark", "dark+light"]}
        modes[land] = "dark" if minima["dark"] >= INK_PASS else "dark+light"
        chosen = modes[land]
        print(f"LA{land}: choose {chosen:10s}; worst p10 dark {minima['dark']:.2f}, dark+light {minima['dark+light']:.2f}; "
              f"chosen pass {sum(r[6]>=INK_PASS for r in rows if r[1:3]==(land,chosen))}/81")
    for code, land in product(PROOF_CODES, (4, 5, 8)):
        s = [r for r in rows if r[:3] == (code, land, "dark")]
        print(f"{code} LA{land} dark: p10 median patch {np.median([r[5] for r in s]):.2f} -> "
              f"{np.median([r[6] for r in s]):.2f}; worst after {min(r[6] for r in s):.2f}; "
              f"min coverage {min(r[8] for r in s):.2%}")

    # Side-by-side pixel-faithful proof grids. Each row is one pale coat.
    for greyscale in [False, True]:
        col_fn = grey if greyscale else lambda x: x
        pitch = 2 * W + 12
        canvas = Image.new("RGB", (3 * pitch + 16, 3 * (H + 35) + 83), "#202222")
        d = ImageDraw.Draw(canvas)
        title(d, 8, 3, f"Mounted rider edge and contact shadow | {'greyscale' if greyscale else 'colour'}", 22, True)
        title(d, 8, 33, "91 px full rig. Before (left) and dark stroke + shadow (right). Values: p10 contour ratio at this patch.", 12)
        for j, land in enumerate((4, 5, 8)):
            title(d, 8 + j * pitch, 58, f"LA{land} | {'sand' if land==4 else 'snow' if land==5 else 'pale stone'}", 15, True)
            for i, code in enumerate(PROOF_CODES):
                x, y = 8 + j * pitch, 81 + i * (H + 35)
                a, b, scores = tiles[code, land, "dark"]
                title(d, x + 1, y, f"{MOUNTS[code][0]}    {scores[0]:.2f}:1  to  {scores[1]:.2f}:1", 12, True)
                canvas.paste(Image.fromarray(col_fn(a)), (x, y + 20))
                canvas.paste(Image.fromarray(col_fn(b)), (x + W + 4, y + 20))
        canvas.save(out / ("rider_edge_pale_grey.jpg" if greyscale else "rider_edge_pale_colour.jpg"), quality=96, subsampling=0)

    # Representative all-floor view, with all nine mounts measured in the CSV.
    outlines = Image.new("RGB", (8 * 176 + 12, 3 * (H + 14) + 74), "#202222")
    d = ImageDraw.Draw(outlines)
    title(d, 8, 5, "Mounted rider edge and contact shadow | all lands", 22, True)
    title(d, 8, 35, "White Hart / Ivory War Bear / Pale Grey Gryphon. Use the light inside companion only on floors that need it.", 13)
    for j, land in enumerate(floors):
        for i, code in enumerate(PROOF_CODES):
            x, y = 8 + j * 176, 70 + i * (H + 14)
            if i == 0:
                title(d, x + 1, 55, f"LA{land} {modes[land]}", 12, True)
            outlines.paste(Image.fromarray(tiles[code, land, modes[land]][1]), (x, y))
    outlines.save(out / "rider_edge_all_floors.jpg", quality=94, subsampling=0)


def centred(rig, height):
    _, a = resize_rig(rig, height)
    h, w = a.shape
    m = np.zeros((300, 320), dtype=np.uint8)
    y, x = round(150 - (h - 1) / 2), round(160 - (w - 1) / 2)
    m[y:y + h, x:x + w] = a >= .5
    return m


def outline_distance(a, b, height):
    aa = a & (cv.erode(a, cv.getStructuringElement(cv.MORPH_CROSS, (3, 3))) == 0)
    bb = b & (cv.erode(b, cv.getStructuringElement(cv.MORPH_CROSS, (3, 3))) == 0)
    iou = np.count_nonzero(a & b) / np.count_nonzero(a | b)
    d = (dt(~aa.astype(bool))[bb.astype(bool)].mean() + dt(~bb.astype(bool))[aa.astype(bool)].mean()) / (2 * height)
    return iou, d


def shape_check(repo, file):
    r = {c: load_rig(repo, c) for c in MOUNTS}
    new = r["MO15-1"] if str(file) == "BASELINE" else transparent_rig(Image.open(file))
    # LR225 (Nov 30, 2026): the outline distance moves by about 0.002 either way when only the resize
    # filter, the coverage threshold or a one-pixel trim changes (0.3959 to 0.4003 on one picture), so a
    # reading from 0.395 up to 0.405 is a TIE with the 0.400 line and is judged by eye at game size.
    # Under 0.395 fails. The other lines keep their plain thresholds.
    failed = tied = False
    for h in (91, 76):
        silhouette = centred(new, h)
        old = centred(r["MO15-1"], h)
        likeness, _ = outline_distance(silhouette, old, h)
        ok = likeness >= .88
        print(f"{h}px: IoU to original Hart {likeness:.4f}; need >= .88: {'PASS' if ok else 'FAIL'}")
        failed |= not ok
        for c in PICKS:
            iou, chamfer = outline_distance(silhouette, centred(r[c], h), h)
            distance = 1 - iou
            if distance < TIE_LOW or chamfer < .035:
                word = "FAIL"
                failed = True
            elif distance < TIE_HIGH:
                word = "TIE"
                tied = True
            else:
                word = "PASS"
            print(f"  {c:6}  1-IoU {distance:.4f}; contour/H {chamfer:.4f}; {word}")
    verdict = "FAIL" if failed else "TIE (judge by eye at game size, LR225)" if tied else "PASS"
    print("Outline only:", verdict, "| Six places: six_place.py in this folder. Antler forks and knight: by eye.")
    return 1 if failed else 2 if tied else 0


if __name__ == "__main__":
    cv.setNumThreads(1)
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--repo", required=True, type=Path, help="Read-only reference source clone.")
    sub = cli.add_subparsers(dest="mode", required=True)
    a = sub.add_parser("board")
    a.add_argument("--out", required=True, type=Path)
    a.add_argument("--hart", type=Path, help="Test the accepted Hart retake instead of the original.")
    a = sub.add_parser("check-shape")
    a.add_argument("file", type=Path)
    args = cli.parse_args()
    if args.mode == "board":
        board(args.repo, args.out, hart=args.hart)
    else:
        raise SystemExit(shape_check(args.repo, args.file))
