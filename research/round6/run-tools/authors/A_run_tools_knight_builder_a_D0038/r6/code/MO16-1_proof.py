#!/usr/bin/env python3
"""Reproduce official rider-edge boards and independently annotated 91 px rulers."""
import importlib.util
import sys
from math import ceil, hypot
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
REPO = ROOT / "game"
DIR = ROOT / "r6"
spec = importlib.util.spec_from_file_location("mount_proof", REPO / "research/round6/tools/mount_proof.py")
mp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mp)
baseline = ROOT / "r5/clean/MO15-1_t1.webp"
take = DIR / "clean/MO16-1_t1.webp"
out = DIR / "tmp/mount_t1"

# Anatomically marked candidate sites, not accepted fits. Coordinates refer to
# the 91 px cutout (before padding); y increases down, boxes are half open.
# The two hoof traces and rear/breath lanes are measured as line lengths.
zones = [
    ("Fire", "#ffab62", [
        ("near hind trace", (32, 67, 25, 78), (.12,)),
        ("near fore trace", (90, 77, 98, 88), (.12,)),
        ("rear ground", (0, 79, 24, 79), (.35,))]),
    ("Storm", "#79cbfa", [
        ("nape ridge", (77, 39, 86, 42), (.16, .05)),
        ("tail", (32, 49, 36, 49), (.06,))]),
    ("Steel", "#b6c5d4", [
        ("breast", (80, 49, 88, 54), (.15, .09)),
        ("high rump", (35, 51, 41, 56), (.15, .09))]),
    ("Blight", "#89d27f", [
        ("lower flank", (36, 57, 43, 62), (.20, .12))]),
    ("Frost", "#a8eff1", [
        ("muzzle/cheek", (97, 35, 104, 41), (.12,)),
        ("brow air", (102, 30, 112, 35), (.14, .10)),
        ("breath", (105, 43, 123, 44), (.25,))]),
    ("Holy", "#ffe17d", [
        ("shoulder root", (72, 45, 79, 50), (.12, .10)),
        ("outboard air", (77, 32, 86, 38), (.18, .10))]),
]


def ruler(path):
    rgb, a = mp.resize_rig(mp.transparent_rig(Image.open(path)), 91)
    h, w = a.shape
    if path == baseline:  # original bounding box is 2 px narrower
        b0, b1 = 34, 104
    else:
        b0, b1 = 34, 105
    b = b1 - b0
    navy = np.empty_like(rgb)
    navy[:] = [41, 52, 63]
    art = Image.fromarray(mp.over(navy, rgb, a))
    scale, pad = 5, 10
    page = Image.new("RGB", ((w + 2 * pad) * scale, 660), "#202a34")
    page.paste(art.resize((w * scale, h * scale), Image.Resampling.NEAREST), (pad * scale, 46))
    dr = ImageDraw.Draw(page)
    font = ImageFont.truetype("DejaVuSans.ttf", 14)
    dr.text((12, 12), f"WHITE HART   {path.stem}   91 px rig    B = {b} px", font=font, fill="#ffffff")
    def xy(x, y):
        return (pad + x) * scale, 46 + y * scale
    dr.line((xy(b0, 94), xy(b1, 94)), fill="#cbd7ea", width=2)
    for bx in (b0, b1):
        dr.line((xy(bx, 92), xy(bx, 96)), fill="#cbd7ea", width=2)
    for i, (name, col, items) in enumerate(zones):
        rows = []
        for label, (x, y, u, v), limits in items:
            start, end = xy(x, y), xy(u, v)
            if len(limits) == 2:
                measured = (u - x, v - y)
                dr.rectangle((*start, end[0] - 1, end[1] - 1), outline=col, width=2)
            else:
                measured = (hypot(u - x, v - y) if label != "muzzle/cheek" else u - x,)
                dr.line((start, end), fill=col, width=2)
            minpx = tuple(ceil(z * b) for z in limits)
            fmt = lambda vals: "×".join(f"{z:.1f}" if isinstance(z, float) and not z.is_integer() else f"{z:.0f}" for z in vals)
            rows.append(f"{label} {fmt(measured)}/{fmt(minpx)}")
            print(path.stem, name, label, "measured", measured, "minimum", minpx)
        dr.text((12, 532 + 18 * i), f"{name}: " + "; ".join(rows), font=font, fill=col)
    dr.text((12, 642), "Candidate site sizes / minimum px. Materials and forks: desk review.", font=font, fill="#ffffff")
    return page


def montage(paths, output):
    imgs = [Image.open(p).convert("RGB") for p in paths]
    page = Image.new("RGB", (max(im.width for im in imgs), sum(im.height for im in imgs)), "#202a34")
    y = 0
    for im in imgs:
        page.paste(im, ((page.width - im.width) // 2, y))
        y += im.height
    page.save(output)


if __name__ == "__main__":
    if "--accepted-baseline" in sys.argv:
        base_out = DIR / "tmp/mount_baseline"
        mp.board(REPO, base_out, None)
        files = [base_out / f"rider_edge_pale_{t}.jpg" for t in ("colour", "grey")]
        montage(files, DIR / "gen/MO16-1_c_t2.png")
        raise SystemExit(0)
    mp.board(REPO, out, take)
    mp.board(REPO, DIR / "tmp/mount_baseline", None)
    files = [out / f"rider_edge_pale_{t}.jpg" for t in ("colour", "grey")]
    montage(files, DIR / "gen/MO16-1_c_t1.png")
    pair = [ruler(p) for p in (take, baseline)]
    rail = Image.new("RGB", (sum(im.width for im in pair), max(im.height for im in pair)), "#202a34")
    rail.paste(pair[0], (0, 0))
    rail.paste(pair[1], (pair[0].width, 0))
    rail.save(DIR / "gen/MO16-1_plate1_t1.png")
