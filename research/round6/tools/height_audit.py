#!/usr/bin/env python3
"""Round 6 front/rear vertical span, at a shared projected body length.

From the repo root:
  python3 research/round6/tools/height_audit.py --git-repo . --data research/round6/backs/height-landmarks.csv
  python3 research/round6/tools/height_audit.py --git-repo . --probes /tmp/probes

Run with --probes DIR to generate eight annotated sheets for reading, or
with --data FILE to reproduce the height table. See the CSV for selected
centreline marks. The output is an audit of projected proportions, not a
recovery of the artist's actual camera or scale.
"""
import argparse
import csv
import itertools
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw

from back_plate import (
    BODY, LANCZOS, LORD_PX, OLD_FRONT, Sources, body_pixels, font, rear_code,
)

LIMIT = 5.0
SLIP = 10  # each manually set X/Y can drift ±1% of its alpha-box axis


def probes(src, out, annotations=None):
    out.mkdir(parents=True, exist_ok=True)
    for lord in range(1, 9):
        panel_w, panel_h = 485, 430
        page = Image.new("RGB", (panel_w*3, panel_h*2), (34, 38, 42))
        d = ImageDraw.Draw(page)
        for phase in range(1,4):
            for side, (im, bounds, _, _) in enumerate(src.pair(lord, phase)):
                ox, oy = (phase-1)*panel_w, side*panel_h
                outside, inside = bounds
                im = im.crop(tuple(inside[i]-outside[i%2] for i in range(4)))
                f = min((panel_w-97)/im.width, (panel_h-61)/im.height)
                im = im.resize((round(im.width*f), round(im.height*f)), LANCZOS)
                x = ox+40+(panel_w-50-im.width)//2
                y = oy+36
                d.rectangle((ox+37, y, ox+panel_w-8, y+im.height), fill=(150,154,158))
                page.paste(im, (x,y), im)
                title = (rear_code(lord, phase) if side else OLD_FRONT[lord][phase-1])
                d.text((ox+6,oy+8), title, font=font(17), fill="white")
                for value in range(0,1001,25):
                    py = y+round(im.height*value/1000)
                    d.line((ox+36,py,ox+42,py),fill="white")
                    if value % (25 if value <= 400 else 100) == 0:
                        d.text((ox+3,py-6), str(value), font=font(9), fill="white")
                    # Sparse guide dashes; do not hide painted endpoints.
                    for gx in range(x,x+im.width,14):
                        d.line((gx,py,gx+3,py),fill=(134,181,176))
                for value in range(0,1001,100):
                    px = x+round(im.width*value/1000)
                    for gy in range(y, y+im.height, 14):
                        d.line((px,gy,px,gy+2),fill=(230,192,110))
                    d.text((px-6,y+im.height+4), str(value),font=font(8),fill="white")
                for value in BODY[lord-1][side][phase-1]:
                    py = y+round(im.height*value/1000)
                    d.line((ox+panel_w-24,py,ox+panel_w-8,py),fill=(250,181,140),width=2)
                if annotations:
                    key = rear_code(lord,phase)
                    field = "rear_path" if side else "front_path"
                    pts = [(x+round(ax*im.width/1000), y+round(ay*im.height/1000))
                           for ax,ay in read_marks(annotations[key][field])]
                    d.line(pts, fill=(22,30,30), width=5)
                    d.line(pts, fill=(113,242,212), width=2)
                    for px,py in pts:
                        d.ellipse((px-4,py-4,px+4,py+4), fill=(113,242,212), outline=(0,0,0))
        page.save(out / f"marks-LB{lord}.jpg", quality=92)


def read_marks(field):
    return [tuple(map(int, mark.split(":"))) for mark in field.split()]


def measure(im, ruler, marks):
    _, bounds, _, _ = im
    x0, y0, x1, y1 = bounds[1]
    w, h = x1-x0, y1-y0
    body = body_pixels(bounds, ruler)
    if not 3 <= len(marks) <= 4 or any(not 0 <= k <= 1000 for mark in marks for k in mark):
        raise ValueError(f"Invalid centreline: {marks}")
    if [y for _, y in marks] != sorted(y for _, y in marks):
        raise ValueError(f"Expected centreline markers in top to bottom order: {marks}")
    if (marks[0][1], marks[-1][1]) != ruler:
        raise ValueError(f"Centreline endpoints do not match measured height: {marks}, {ruler}")
    def path_properties(points):
        pts = [(x*w/1000, y*h/1000) for x, y in points]
        length = sum(math.dist(a,b) for a,b in zip(pts,pts[1:]))
        return length, (pts[-1][1] - pts[0][1]) / length

    length, projected = path_properties(marks)
    low = high = projected
    # Check all 0/+1%/-1% Cartesian offsets together. Keep shifts clipped
    # to the measured box. This is a stress test, not a statistical
    # interval or a model of hidden joints and changed poses.
    axes = [tuple(sorted({min(1000, max(0, v+d)) for d in (-SLIP, 0, SLIP)}))
            for mark in marks for v in mark]
    for case in itertools.product(*axes):
        _, ratio = path_properties(zip(case[::2],case[1::2]))
        low, high = min(low, ratio), max(high, ratio)
    return body[1]-body[0], length, projected, low, high


def calculate(src, data):
    with data.open() as f:
        records = list(csv.DictReader(f))
    if len(records) != 24:
        raise ValueError("Expected 24 landmark records")
    w = csv.writer(sys.stdout, lineterminator="\n")
    w.writerow(["front","rear","native front body px","native rear body px",
                "front centreline px","rear centreline px",
                "front phone body px","rear phone body px","rear height delta %",
                "low %","high %","projection result","exact frame","exact frame delta %",
                "front source","rear source"])
    for i, rec in enumerate(records):
        lord, phase = i//3+1, i%3+1
        fa, ra = src.pair(lord, phase)
        if rec["rear"] != rear_code(lord,phase):
            raise ValueError(f"Out of order row {rec}")
        hf, lf, pf, fl, fh = measure(fa, BODY[lord-1][0][phase-1], read_marks(rec["front_path"]))
        hb, lb, pb, bl, bh = measure(ra, BODY[lord-1][1][phase-1], read_marks(rec["rear_path"]))
        ratio = pb/pf
        low, high = bl/fh, bh/fl
        status = "pass" if abs(ratio-1)*100 <= LIMIT else "fix"
        exact = fa[2] == ra[2]
        w.writerow([OLD_FRONT[lord][phase-1],rec["rear"],hf,hb,f"{lf:.2f}",f"{lb:.2f}",f"{LORD_PX:.2f}",
                    f"{ratio*LORD_PX:.2f}",f"{100*(ratio-1):+.2f}",
                    f"{100*(low-1):+.2f}",f"{100*(high-1):+.2f}",status,
                    str(exact).lower(), f"{100*(hb/hf-1):+.2f}" if exact else "",
                    fa[3], ra[3]])


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--git-repo", type=Path, default=Path("."))
    group = p.add_mutually_exclusive_group(required=True)
    group.add_argument("--probes", type=Path)
    group.add_argument("--data", type=Path)
    p.add_argument("--overlay", type=Path, help="plot landmark CSV over --probes")
    args = p.parse_args()
    src = Sources(args.git_repo)
    if args.probes:
        annotations = None
        if args.overlay:
            with args.overlay.open() as f:
                annotations = {r["rear"]: r for r in csv.DictReader(f)}
        probes(src, args.probes, annotations)
    else:
        if args.overlay:
            p.error("--overlay requires --probes")
        calculate(src, args.data)


if __name__ == "__main__":
    main()
