#!/usr/bin/env python3
"""Fixed-scale companion geometry for Round 5 attack poses; read-only inputs.

From the repo root:
  python3 research/round6/tools/arena_mark_plates.py --repo . --out /tmp/marks/arena
--repo is the clone (read only; pictures are read from its git objects). Do not give
research/round6/marks/arena as --out unless you mean to write over the stored plates.
Needs the DejaVu Sans font installed (DejaVuSans.ttf).
Layouts are legal illustrative orientations, not new encounter anchors.
Colour and beat text encode the proposed stage; JPEGs are not hit masks.
"""
import argparse
import json
import math
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

from mark_paint import PPL, PHONE, Shapes, paint, rgb, floor_source, prepare_floor

W = 1680
C = W // 2
S = W, W
FONT = "DejaVuSans.ttf"
DEG = math.pi / 180


def v(r, a):
    return r * math.cos(a * DEG), r * math.sin(a * DEG)


def plus(a, b):
    return a[0] + b[0], a[1] + b[1]


def lane(a, b, width):
    s = Shapes(*S)
    angle = math.atan2(b[1] - a[1], b[0] - a[0]) / DEG
    n, m = v(width / 2, angle + 90), v(width / 2, angle - 90)
    s.poly([plus(a, n), plus(b, n), plus(b, m), plus(a, m)])
    return s


def disk(x, y, r):
    s = Shapes(*S)
    s.disk(r, x, y)
    return s


def wedge(r1, r2, a, b, center=(0, 0)):
    s = Shapes(*S)
    s.x, s.y = s.xy(center)
    s.sector(r2, a, b, r1)
    return s


def square(x, y, a):
    s = Shapes(*S)
    s.rect(x - a / 2, y - a / 2, x + a / 2, y + a / 2)
    return s


def funnel(angle):
    s = Shapes(*S)
    n, m = v(.45, angle - 90), v(.45, angle + 90)
    tip = v(2.8, angle)
    ap = math.asin(1.2 / 8) / DEG
    s.poly([plus(tip, n)] + [v(8, x) for x in np.linspace(angle - ap, angle + ap, 24)] + [plus(tip, m)])
    return s


def layout(id):
    def beat(shape, n="1", pos=(0, 0), alternate=False):
        return shape, n, pos, alternate

    if id == "AT57-1":
        d = 1.675
        return [
            beat(lane((-8, y), (8, y), 1.25), "1", (-5.1, y)) for y in (-d, d)
        ] + [
            beat(lane((x, -8), (x, 8), 1.25), "2", (x, 5.1), True) for x in (-d, d)
        ], ["1: 0.00-0.45 s  |  Harmless pivot: 0.45-1.10 s  |  2: 1.10-1.70 s",
            "1.25 L lanes; both clear corridors 2.10 L. Cross in the intersection."]
    if id == "AT61-1":
        return [beat(lane((-2.5, 0), (2.5, 0), 1.60), "1", (-.7, 0)),
                beat(wedge(0, 1.65, 125, 235, (2.5, 0)), "2", (1.52, .45), True)], [
                "1: 5.00 L maximum lane, 1.60 L wide; clip travel at the legal stop.",
                "2: 110-degree, 1.65 L rear fan from actual stop, live for 0.22 s."]
    if id == "AT61-3":
        return [beat(wedge(4.50, 6.00, 0, 360), "1", (0, -5.25)),
                beat(wedge(1.00, 2.20, 0, 360), "2", (0, -1.60), True)], [
                "Complete 360-degree bands: 6.00 to 4.50 L, then 2.20 to 1.00 L.",
                "0.60 L moving fronts. 1: 0.00-0.45 s; 2: 0.65-1.10 s. Middle belt stays empty."]
    if id == "AT62-1":
        return [beat(lane((-.8, .1), (1.2, .1), .70), "A4", (.2, .1)),
                beat(disk(-.45, -1.7, .95), "A5*", (-.45, -1.7), True)], [
                "A4: 2.00 x 0.70 L fixed strip; 0.65 L active head; no damage trail.",
                "A5*: example carry-over disk iff A5 leads into A4. Positions depend on both locks."]
    if id == "AT62-2":
        return [beat(disk(x, y, .95), k, (x, y), other) for x, y, k, other in
                ((0, 0, "1", False), (2.3, 0, "1", False), (0, -2.3, "2*", True),
                 (0, 2.3, "2", True))], [
                 "0.95 L radius; 2.30 L offsets. 1: 0.00-0.30 s; 2: 0.75-1.05 s.",
                 "2*: first legal second-group disk only; retains damage to end + 1.32 s iff A4 follows."]
    if id == "AT62-3":
        return [beat(disk(1.65, 0, 1.4), "1", (1.65, 0)),
                beat(wedge(0, 3.1, 130, 230), "2", (-1.6, -.35), True)], [
                "1: disk radius 1.40 L, 0.00-0.40 s. 2: reverse fan radius 3.10 L, 100 degrees.",
                "Fan starts at 0.85 s and cuts at 1.35 s. Neither paints the side path."]
    if id == "AT63-1":
        return [beat(funnel(a), str(i + 1), v(5.50, a), bool(i))
                for i, a in enumerate((-40, 85))], [
                "Axes 125 degrees apart; both 5.20 L long; 2.40 L rim to 0.90 L tip width.",
                "0.80 L deep moving front. 1: 0.00-0.85 s; 2: 0.95-1.80 s. Hub stays dry."]
    if id == "AT67-1":
        return [beat(lane((-2.6, 0), (2.6, 0), 1.1), "1", (0, 0))], [
                "1.10 x 5.20 L from the locked front foot. Only the moving head hurts (0.45 s).",
                "Body step is at most 0.65 L; do not parent the locked floor mark to that movement."]
    if id == "AT67-2":
        result = []
        for label, offset in (("I/II", 0), ("III", 45)):
            for axis in range(0, 360, 90):
                a = axis + offset
                result.append(beat(lane((0, 0), v(8.04, a), .85), label,
                                   v(5.4, a), bool(offset)))
        return result, [
                "Compare alternatives: I/II gate cross or III +45-degree cross, never both live.",
                "All four 0.85 L rays in the selected cross reach the 8 L rim. Live 0.25-0.50 s."]
    if id == "AT67-3":
        return [beat(lane((-8, -2), (8, -2), 1.25), ">", (0, -2)),
                beat(lane((8, 2), (-8, 2), 1.25), "<", (0, 2), True)], [
                "Two 1.25 L lanes, each 2 L off the selected axis; clip ends to 8 L rim.",
                "Opposite 0.80 L moving fronts during 0.00-1.00 s; 2.75 L middle aisle."]
    if id == "AT67-4":
        a = 1.125
        return [beat(square(x, y, 2.25), "2" if x * y < 0 else "1", (x, y), x * y < 0)
                for x in (-a, a) for y in (-a, a)], [
                "Four 2.25 L checkerboard slabs; opposing pairs. 1: 0.00-0.65 s; 2: 0.78-1.45 s.",
                "Keep a legal dry exterior route. Off-beat slabs are not simultaneous hits."]
    if id == "AT68-1":
        pts = [v(4.8, a) for a in (-90, 30, 150)]
        return [beat(lane(pts[i], pts[(i + 1) % 3], .85), str(i + 1), v(2.4, -30 + 120 * i), bool(i % 2))
                for i in range(3)], [
                "Three 0.85 L sides, vertices at 4.80 L; sides are 8.31 L. No paint inside/outside the lines.",
                "Live: 1 0.00-0.25 s; 2 0.45-0.70 s; 3 0.90-1.15 s. Actual segments stop at the vertices."]
    if id == "AT68-2":
        return [beat(wedge(1.5, 8, a, a + 90), "1" if k % 2 == 0 else "2",
                     v(5, a + 45), bool(k % 2)) for k, a in enumerate((-45, 45, 135, 225))], [
                     "Four alternating 90-degree sectors; radius 1.50 L refuge and 8.00 L rim.",
                     "1: 0.00-0.35 s. Harmless for at least 2.00 s. Dashed 2: starts 2.35 s or later after route check."]
    if id == "AT68-3":
        return [beat(wedge(2.1, 7.8, 142.5, 217.5), "R8*", (-5.0, 0), True),
                beat(lane((-1.6, -1.5), (2.8, -1.5), .70), "R7", (.6, -1.5))], [
                "R7 locks at a floor hinge: 4.40 x 0.70 L max, 0.60 L moving front.",
                "R8*: only named carry-over sector; validate a clear side using both actual locks."]
    if id == "AT69-1":
        return [beat(wedge(2.1, 7.8, a, a + 75), "1*" if k else "1", v(5, a + 37.5), bool(k))
                for k, a in enumerate((-37.5, 142.5))], [
                "Opposed 75-degree sectors from 2.10 to 7.80 L; connecting spaces stay open.",
                "Both 0.00-1.45 s; dotted 1* retains danger for 1.24 s iff R7 follows."]
    raise KeyError(id)


LAND = {
    "AT57-1": "LA4", "AT61-1": "LA6", "AT61-3": "LA6", "AT62-1": "LA6",
    "AT62-2": "LA6", "AT62-3": "LA6", "AT63-1": "LA6", "AT67-1": "LA8",
    "AT67-2": "LA8", "AT67-3": "LA8", "AT67-4": "LA8", "AT68-1": "LA8",
    "AT68-2": "LA8", "AT68-3": "LA8", "AT69-1": "LA8",
}


def render(id, floor, out):
    s = disk(0, 0, 8)
    rim = np.asarray(s.mask) > 127
    field = np.full((W, W, 3), (26, 28, 31), np.uint8)
    floor = np.rint(floor.astype(np.float32) * .55 + rgb("#303236") * .45).astype(np.uint8)
    field[rim] = floor[rim]
    layers, notes = layout(id)
    masks = [(np.asarray(layer.mask) > 127) & rim for layer, _, _, _ in layers]
    votes = np.count_nonzero(np.sum(masks, axis=0) > 1)
    gy, gx = np.indices(rim.shape, sparse=True)
    overlay_spill = 0
    for m, (_, label, _, alternate) in zip(masks, layers):
        if alternate and id in ("AT67-2", "AT68-2"):
            # Show a separate alternative/later outline, not a filled
            # simultaneous threat. Keep the geometry beneath it unchanged.
            t = cv2.distanceTransform(np.uint8(m), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
            on = ((gx + gy * .43) % 41) < 28
            field[m & on & (t <= 6)] = rgb("#240812")
            field[m & on & (t > 6) & (t <= 9)] = rgb("#FF9EB5")
            spill = int(np.count_nonzero(m & ~rim))
        else:
            marks = None
            if "*" in label:
                # Only the card's carry-over shape gets a dotted accent.
                t = cv2.distanceTransform(np.uint8(m), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
                marks = (2 * (m & (t > 10) & (t <= 14)
                              & (((gx + gy * .56) % 21) < 6))).astype(np.uint8)
            elif alternate:
                marks = (m & (((gx + gy) % 42) < 5)).astype(np.uint8)
            field, _, _, spill = paint(field, m, progress=.50 if alternate else .36,
                                       markings=marks)
        overlay_spill += spill
        assert spill == 0 and not m[~rim].any()
    field = Image.fromarray(field)
    d = ImageDraw.Draw(field)
    d.ellipse((C - 8 * PPL, C - 8 * PPL, C + 8 * PPL, C + 8 * PPL),
              outline="#f7f0d5", width=2)
    # At this scale the upright view is taller than the arena, so show its
    # two real vertical clip lines and leave the top/bottom extents off plate.
    crop_left = (W - PHONE[0]) // 2
    crop_right = crop_left + PHONE[0]
    for x in (crop_left, crop_right):
        for y in range(68, W - 70, 28):
            d.line([(x, y), (x, y + 11)], fill="#b9cbdc", width=2)
    d.ellipse((C - 4, C - 4, C + 4, C + 4), fill="#f7f0d5")
    label_font = ImageFont.truetype(FONT, 27)
    for _, label, point, alt in layers:
        x, y = s.xy(point)
        bb = d.textbbox((x, y), label, font=label_font, anchor="mm")
        d.rounded_rectangle((bb[0]-6, bb[1]-4, bb[2]+6, bb[3]+4), radius=4,
                            fill="#25272d", outline="#c1bdc6", width=1)
        d.text((x, y), label, font=label_font, anchor="mm", fill="#fff1b9" if alt else "#ffffff")
    x0, y0 = 32, W - 34
    d.line([(x0, y0), (x0 + PPL, y0)], fill="white", width=2)
    for x in (x0, x0 + PPL):
        d.line([(x, y0 - 5), (x, y0 + 5)], fill="white", width=2)
    d.text((x0 + PPL + 9, y0 - 13), "1 L", font=ImageFont.truetype(FONT, 22), fill="white")
    plate = Image.new("RGB", (W, W + 153), "#1a1c1f")
    plate.paste(field, (0, 92))
    title = ImageDraw.Draw(plate)
    title.text((32, 14), f"{id}   |   16.00 L arena mark geometry   |   {LAND[id]}",
               font=ImageFont.truetype(FONT, 33), fill="#f4f0df")
    title.text((32, 58), "96.4 px/L at native size; dashed vertical guides = 1179 px portrait width. Overlays are not all live at once.",
               font=ImageFont.truetype(FONT, 23), fill="#c5c9d2")
    for j, note in enumerate(notes):
        title.text((32, W + 102 + j * 26), note, font=ImageFont.truetype(FONT, 22), fill="#e0e3e9")
    plate.save(out / f"{id}.jpg", quality=80, optimize=True)
    return dict(id=id, land=LAND[id], rim_mask_width_px=int(np.count_nonzero(rim[C])),
                portrait_width_px=crop_right - crop_left, layers=len(layers),
                layer_overlap_px=int(votes), out_of_rim_px=overlay_spill, notes=notes)


def main():
    cv2.setNumThreads(1)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    floors = {k: prepare_floor(floor_source(args.repo, k)[0], S) for k in set(LAND.values())}
    rows = [render(i, floors[k], args.out) for i, k in LAND.items()]
    assert all(abs(row["rim_mask_width_px"] - round(16 * PPL)) <= 2 for row in rows)
    (args.out / "arena-geometry.json").write_text(json.dumps(rows, indent=2) + "\n")
    print(f"{len(rows)} fixed-scale plates; all circular rims within 2 px, no paint outside rim.")


if __name__ == "__main__":
    main()
