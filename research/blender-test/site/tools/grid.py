#!/usr/bin/env python3
"""Labelled grid of a Blender frame set: eight directions (rows) by every frame (columns).

Usage:  python3 tools/grid.py <set> [out.png] [--width=1800] [--frames=../frames] [--anchor]
- Every cell is the same crop of the source canvas (the union of all opaque areas in the set), so frames line up
  and any jump or slide between frames shows. --anchor marks the anchor (ground point under the saddle) in cyan.
- Background is a mid grey-green (#6e7a62), like the painted ground's average tone.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BG = (110, 122, 98)


def font(size):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf"]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main():
    pos = [a for a in sys.argv[1:] if not a.startswith("--")]
    opt = dict((a[2:].split("=", 1) + [""])[:2] for a in sys.argv[1:] if a.startswith("--"))
    if not pos:
        raise SystemExit(__doc__)
    name = pos[0]
    out = pos[1] if len(pos) > 1 else os.path.join(ROOT, "out", f"grid_{name}.png")
    src = os.path.join(os.path.abspath(opt.get("frames") or os.path.join(ROOT, "..", "frames")), name)
    width = int(opt.get("width") or 1800)
    meta = json.load(open(os.path.join(src, "meta.json")))
    dirs, n = meta["dirs"], meta["frames"]
    ims = {(d, i): Image.open(os.path.join(src, f"{d}_{i:02d}.png")).convert("RGBA") for d in dirs for i in range(n)}
    box = None
    for im in ims.values():
        b = im.getchannel("A").getbbox()
        if b:
            box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
    m = 8
    box = (max(0, box[0] - m), max(0, box[1] - m), box[2] + m, box[3] + m)
    cw, ch = box[2] - box[0], box[3] - box[1]
    label_w = 70
    col_w = (width - label_w) / n
    s = col_w / cw
    cell_w, cell_h = int(col_w), int(round(ch * s))
    head = 34
    sheet = Image.new("RGB", (label_w + cell_w * n, head + cell_h * len(dirs)), BG)
    dr = ImageDraw.Draw(sheet)
    f_big, f_small = font(22), font(15)
    dr.text((8, 8), name, fill=(255, 255, 255), font=f_small)
    for i in range(n):
        dr.text((label_w + i * cell_w + cell_w // 2 - 10, 9), f"{i:02d}", fill=(240, 240, 240), font=f_small)
    ax, ay = meta["anchor_px"]
    for r, d in enumerate(dirs):
        y0 = head + r * cell_h
        dr.text((12, y0 + cell_h // 2 - 12), d, fill=(255, 255, 255), font=f_big)
        if r:
            dr.line([(0, y0), (sheet.size[0], y0)], fill=(90, 100, 80))
        for i in range(n):
            tile = ims[(d, i)].crop(box).resize((cell_w, cell_h), Image.LANCZOS)
            x0 = label_w + i * cell_w
            sheet.paste(tile, (x0, y0), tile)
            if "anchor" in opt:
                px, py = x0 + (ax - box[0]) * s, y0 + (ay - box[1]) * s
                dr.line([(px - 6, py), (px + 6, py)], fill=(0, 255, 255))
                dr.line([(px, py - 6), (px, py + 6)], fill=(0, 255, 255))
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    sheet.save(out)
    print(f"{out}: {sheet.size[0]}x{sheet.size[1]}, {len(dirs)} directions x {n} frames, crop {box}")


if __name__ == "__main__":
    main()
