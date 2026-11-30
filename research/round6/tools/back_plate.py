#!/usr/bin/env python3
"""Render lossless native-pixel greyscale phone crops from clean RGBA art.

Examples (run from repository root):
  python3 research/round6/tools/back_plate.py rounds --git-repo . --out /tmp/backs
  python3 research/round6/tools/back_plate.py files rear.png knight.png floor.jpg plate.png \
      --name 'LB1-3 retake' --body 64 1232
(research/round6/backs holds the ten stored plates; give it as --out only to write over them.
The second --body number may not be more than the rear cut-out's height: 1232 on LB1-3.)
Labels use the DejaVu Sans font (DejaVuSans.ttf) when it is installed, and Pillow's built-in
font when it is not.

In files mode, body coordinates are row boundaries on the full, original
rear cutout canvas: top included, bottom excluded. Ground contact is the
second boundary. The front/rear height audit is separate from rendering:
fitting each cutout to the nominal display height cannot test height drift.
"""
import argparse
import io
import subprocess
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps
from PIL.PngImagePlugin import PngInfo
from scipy import ndimage

LORD_PX = 2.20 * 96.4
KNIGHT_SIZE = (165, 91)
LANCZOS = Image.Resampling.LANCZOS
FONT = "DejaVuSans.ttf"
FRONTS = {
    1: [(3, "EN6 take 2")] * 3,
    2: [(3, "EN22"), (5, "EN59-1"), (5, "EN59-2")],
    3: [(3, "EN23"), (5, "EN60-1"), (5, "EN60-2")],
    4: [(3, "EN24"), (5, "EN61-1"), (5, "EN61-2")],
    5: [(3, "EN25"), (5, "EN62-1"), (5, "EN62-2")],
    6: [(3, "EN26 take 2"), (5, "EN63-1"), (5, "EN63-2")],
    7: [(5, "EN35-1"), (5, "EN35-2"), (5, "EN35-3")],
    8: [(5, "EN41-1"), (5, "EN41-2"), (5, "EN41-3")],
}
NAMES = (
    "Castellan Vane", "The Horned Warden", "The Drowned Baron", "Pharaoh of Dust",
    "The Winter Sovereign", "The Ashen Monarch", "The Gloaming Queen", "The Dawn Archon",
)
OLD_FRONT = {
    1: ["EN6-1", "EN6-2", "EN6-3"], 2: ["EN22-4", "EN59-1", "EN59-2"],
    3: ["EN23-4", "EN60-1", "EN60-2"], 4: ["EN24-4", "EN61-1", "EN61-2"],
    5: ["EN25-4", "EN62-1", "EN62-2"], 6: ["EN26-4", "EN63-1", "EN63-2"],
    7: ["EN35-1", "EN35-2", "EN35-3"], 8: ["EN41-1", "EN41-2", "EN41-3"],
}
REPRESENTATIVE_PHASE = (3, 2, 1, 1, 2, 3, 2, 1)
# The placement ruler is a manually marked body box in units of 1/1000
# of the extracted alpha box. Equipment, halos and separate effects are
# not the ruler. The ruler proof in height_audit.py documents the endpoints.
BODY = (
    (((130, 1000), (35, 1000), (0, 1000)), ((148, 1000), (23, 1000), (0, 1000))),
    (((0, 1000), (0, 1000), (0, 1000)), ((0, 1000), (0, 892), (0, 1000))),
    (((60, 1000), (8, 1000), (0, 1000)), ((155, 1000), (50, 985), (0, 985))),
    (((0, 1000), (0, 1000), (0, 1000)), ((0, 1000), (0, 1000), (0, 1000))),
    (((0, 1000), (0, 1000), (0, 1000)), ((0, 1000), (0, 1000), (0, 1000))),
    (((0, 1000), (120, 1000), (0, 1000)), ((0, 1000), (93, 1000), (5, 1000))),
    (((0, 1000), (0, 965), (0, 1000)), ((0, 1000), (0, 953), (0, 1000))),
    (((138, 1000), (100, 1000), (245, 1000)), ((140, 1000), (110, 1000), (240, 1000))),
)
TRIAL_BODY = ((168, 1000), (0, 1000))


def rear_code(lord, phase):
    return f"LB{lord}-{phase}" + (" take 2" if (lord, phase) == (7, 2) else "")


def font(size):
    try:
        return ImageFont.truetype(FONT, size)
    except OSError:
        return ImageFont.load_default(size=size)


class Sources:
    def __init__(self, path):
        self.path = str(path)
        # -z preserves non-ASCII in filenames and whitespace exactly.
        self.files = self.git("ls-tree", "-rz", "--name-only", "HEAD", "references/drafts").decode().split("\0")

    def git(self, *args):
        return subprocess.check_output(["git", "-C", self.path, *args])

    @lru_cache(maxsize=6)
    def clean(self, round_number, tile):
        prefix = f"references/drafts/round-{round_number}/clean/"
        filename = f"Round {round_number} {tile} - Clean - "
        matches = [p for p in self.files if p.startswith(prefix) and filename in p]
        if len(matches) != 1:
            raise ValueError(f"{tile}: expected exactly one clean file at HEAD, found {matches}")
        p = matches[0]
        with Image.open(io.BytesIO(self.git("show", f"HEAD:{p}"))) as im:
            return im.copy(), p

    def asset(self, round_number, tile, phase=0):
        im, src = self.clean(round_number, tile)
        selector = tile if round_number == 3 else None
        cut, box = cutout(im, selector, phase)
        return cut, box, im.size, src

    def pair(self, lord, phase):
        return (
            self.asset(*FRONTS[lord][phase - 1], phase if lord == 1 else 0),
            self.asset(5, rear_code(lord, phase)),
        )


def cutout(im, selector=None, phase=0):
    if "A" not in im.getbands() and "transparency" not in im.info:
        raise ValueError("Use a genuinely transparent clean sprite, not stamped JPEG art")
    raw = np.array(im.convert("RGBA"))
    mask = raw[:, :, 3] >= 128
    labels, n = ndimage.label(mask, np.ones((3, 3), dtype=bool))
    if not n or mask.all():
        raise ValueError("Sprite must have both transparent and opaque pixels")
    counts = np.bincount(labels.ravel(), minlength=n+1)
    counts[0] = 0
    main = np.argmax(counts)
    keep = counts >= max(24, counts[main] * .00015)
    if selector == "EN6 take 2":
        boxes = ndimage.find_objects(labels)
        largest = np.argsort(counts)[-3:]
        left_to_right = sorted(largest, key=lambda i: boxes[i-1][1].start)
        keep = np.arange(n+1) == left_to_right[phase-1]
    elif selector == "KN1":
        keep = np.arange(n+1) == main
    elif selector is not None:
        # The five Round 3 predecessors put Phase I in the lower-right cell.
        ycut = {"EN22": 365, "EN23": 471, "EN24": 414, "EN25": 456,
                "EN26 take 2": 438}[selector]
        ids = np.flatnonzero(keep)
        centroids = ndimage.center_of_mass(mask, labels, ids)
        keep[ids] &= np.array([x > 835 and y > ycut for y, x in centroids])
    chosen = keep[labels]
    y, x = np.where(chosen)
    box = (int(x.min()), int(y.min()), int(x.max())+1, int(y.max())+1)
    # Pad inside the source so resize kernels cannot hard-cut the soft edge.
    x0, y0, x1, y1 = box
    x0, y0 = max(0, x0-4), max(0, y0-4)
    x1, y1 = min(im.width, x1+4), min(im.height, y1+4)
    rgba = raw[y0:y1, x0:x1].copy()
    rgba[:, :, 3] *= ndimage.maximum_filter(chosen[y0:y1, x0:x1], size=9)
    return Image.fromarray(rgba), ((x0, y0, x1, y1), box)


def body_pixels(bounds, ruler):
    inner_y = bounds[1][1] - bounds[0][1]
    h = bounds[1][3] - bounds[1][1]
    return tuple(inner_y + round(h * t / 1000) for t in ruler)


def render(rear, rear_body, knight, floor, name, comparison, out, note, source_scale=None):
    top, bottom = rear_body
    if not 0 <= top < bottom <= rear.height:
        raise ValueError(f"Body bounds {rear_body} exceed cutout height {rear.height}")
    # Default plates use the nearest full physical pixel. A shared scale
    # chosen on the front can be passed through untouched for pair QA.
    f = round(LORD_PX) / (bottom - top) if source_scale is None else source_scale
    if not f > 0 or not np.isfinite(f):
        raise ValueError("Source scale must be finite and positive")
    actor = rear.resize((max(1, round(rear.width * f)), round(rear.height * f)), LANCZOS)
    rider = knight.resize(KNIGHT_SIZE, LANCZOS)
    x = 18
    # Leave a genuine gap; no box overlap, even on wing and lance crops.
    kx = x + actor.width + 26
    w = max(498, kx + rider.width + 18)
    heading = 56
    top_gap = 24
    ground = top_gap + round(bottom * f)
    top_row = top_gap + round(top * f)
    h = max(295, ground + 28, top_gap + actor.height + 16)
    # Crop a display texture, not a physical ruler. Fit preserves aspect.
    scene = ImageOps.fit(floor.convert("RGB"), (max(1179, w), max(663, h)), LANCZOS)
    x0, y0 = (scene.width-w)//2, (scene.height-h)//2
    scene = scene.crop((x0, y0, x0+w, y0+h))
    scene.paste(actor, (x, top_gap), actor)
    scene.paste(rider, (kx, ground-rider.height), rider)
    out_im = Image.new("L", (w, heading+h+34), 24)
    out_im.paste(ImageOps.grayscale(scene), (0, heading))
    draw = ImageDraw.Draw(out_im)
    draw.text((12, 7), name, font=font(16), fill=240)
    draw.text((12, 31), comparison.format(body=ground-top_row), font=font(12), fill=215)
    draw.text((12, heading+h+9), note, font=font(11), fill=225)
    out.parent.mkdir(parents=True, exist_ok=True)
    metadata = PngInfo()
    metadata.add_text("body_top_row", str(heading + top_row))
    metadata.add_text("body_ground_row", str(heading + ground))
    metadata.add_text("knight_size", f"{rider.width}x{rider.height}")
    metadata.add_text("source_scale", format(f, ".12g"))
    metadata.add_text("source_scale_mode", "nominal-body-fit" if source_scale is None else "shared")
    out_im.save(out, optimize=True, pnginfo=metadata)
    return (w, heading+h+34), (x, heading+top_gap, *actor.size), (kx, heading+ground-rider.height, *rider.size)


def make_pilots(repo, out):
    sources = Sources(repo)
    knight, bounds, _, _ = sources.asset(3, "KN1")
    # Tighten just the knight back to its alpha box before setting exact W/H.
    outer, inner = bounds
    knight = knight.crop(tuple(inner[i]-outer[i % 2] for i in range(4)))
    cases = [(1, 1, "EN42-1"), (1, 1, "EN42-2")]
    cases.extend((lord, phase, rear_code(lord, phase))
                 for lord, phase in enumerate(REPRESENTATIVE_PHASE, 1))
    for lord, phase, tile in cases:
        rear, bounds, _, _ = sources.asset(5, tile)
        floor, _ = sources.clean(3 if lord <= 6 else 4, f"LA{lord}")
        ruler = TRIAL_BODY[int(tile[-1])-1] if tile.startswith("EN42") else BODY[lord-1][1][phase-1]
        note = "V2 lane not painted: test on a separate floor layer." if tile == "EN42-2" else (
            "Static body reference, not proof of an attack direction.")
        fname = tile.replace(" ", "-") + "-phone-grey.png"
        dims = render(rear, body_pixels(bounds, ruler), knight, floor, tile + " | " + NAMES[lord-1],
                      f"Upright phone: {{body}} px body | KN1 165 x 91 px | LA{lord} floor", out / fname, note)
        print(f"{fname} canvas {dims[0]}; rear {dims[1]}; KN1 {dims[2]}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_subparsers(dest="mode", required=True)
    rounds = modes.add_parser("rounds", help="render the ten Round 6 plates from Git HEAD")
    rounds.add_argument("--git-repo", type=Path, default=Path("."))
    rounds.add_argument("--out", type=Path, required=True)
    files = modes.add_parser("files", help="render a retake from loose clean image files")
    for k in ("rear", "knight", "floor", "out"):
        files.add_argument(k, type=Path)
    files.add_argument("--body", nargs=2, type=int, required=True, metavar=("TOP", "BOTTOM"))
    files.add_argument("--name", default="Rear body")
    files.add_argument("--source-scale", type=float,
                       help="source pixels to screen pixels, already set from a registered front")
    args = parser.parse_args()
    if args.mode == "rounds":
        make_pilots(args.git_repo, args.out)
        return
    rear, rb = cutout(Image.open(args.rear))
    knight, kb = cutout(Image.open(args.knight))
    outer, inner = kb
    knight = knight.crop(tuple(inner[i]-outer[i % 2] for i in range(4)))
    y = rb[0][1]
    dims = render(rear, tuple(a-y for a in args.body), knight, Image.open(args.floor), args.name,
                  "Upright phone: {body} px body | KN1 165 x 91 px", args.out,
                  "Static body reference, not proof of an attack direction.", args.source_scale)
    print(f"{args.out} canvas {dims[0]}; rear {dims[1]}; KN1 {dims[2]}")


if __name__ == "__main__":
    main()
