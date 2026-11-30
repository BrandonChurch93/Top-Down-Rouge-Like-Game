#!/usr/bin/env python3
"""Render complete returned PNGs and traceable captions without overwriting JPEGs."""
import argparse
import csv
import io
import math
import re
from collections import Counter
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
OUT = HERE.parent
PILOT = ROOT / "game/references/drafts/round-7/kit/raw"
LAND = ROOT / "r6/kit/land2/raw"
KIT = ROOT / "r6/kit"
LAND_SUPPLEMENT = (
    "look/K09_t2/Rouge lite Game - Round 7 Kit K09 Take 2 Raw - 1602x981.png",
    "raw/Rouge lite Game - Round 7 Kit K13a Take 3 Raw - 2172x724.png",
    "inbox/x_kba_K24_t1/x/Handover/K24_t1/Rouge lite Game - Round 7 Kit K24 Take 1 Raw - 1672x941.png",
    "raw/Rouge lite Game - Round 7 Kit K28 Take 1 Raw - 1536x1024.png",
    "look/K30A_t2/K30A_t2/Rouge lite Game - Round 7 Kit K30A Take 2 Raw - 1602x981.png",
    "look/K30B_t2/K30B_t2/Rouge lite Game - Round 7 Kit K30B Take 2 Raw - 1602x981.png",
)
FONT = Path("/usr/share/fonts/truetype/dejavu")
W, COLS, PAD, GAP = 1648, 3, 30, 22
CW = (W - 2 * PAD - (COLS - 1) * GAP) // COLS
COLORS = {"STANDS": "#8ee6a6", "STANDS WITH FAULT": "#ffdd87", "REPLACED": "#c0cada",
          "FAILED": "#ff9b9b", "OPEN": "#91d4ff", "UNKNOWN": "#e6b5ff"}
HEAD = ("Each picture is shown as returned. Pink or green is cut away later; a few whole pictures have no key colour.",
        "Verdicts come from the cutter's checks, not from taste.",
        "Kept means root's working pick. Nothing on this sheet is approved by Brandon yet.")
LEGEND = (("STANDS", "Kept; the pieces used pass the cutter's checks."),
          ("STANDS WITH FAULT", "Kept as the better take; the tile names the fault."),
          ("REPLACED", "A later take is used."),
          ("FAILED", "Not used."),
          ("OPEN", "Cut and read; the take to use still awaits a ruling."))
REV = ""  # set by --rev; a rebuilt sheet never reuses an earlier export's name (house rule 11)
GROUPS = {
    "pilot": ("Pilot 18 Takes", "pilot, 18 takes", 18),
    "early": ("Landing 18 Takes K01 to K17", "landing 18, K01 to K17B (26 takes)", 26),
    "late": ("Landing 18 Takes K18 to K31", "landing 18, K18A to K31 (25 takes)", 25),
}


def font(size, bold=False):
    return ImageFont.truetype(str(FONT / ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf")), size)


def label(path):
    s = path.stem.split(" Kit ", 1)[1].rsplit(" - ", 1)[0]
    s = re.sub(r"\s+Raw$", "", s, flags=re.I)
    return s.replace(" Take 2 Crest", " Take 2").replace(" Take 3 Crest", " Take 3").replace(" Take 4 Crest", " Take 4")


def group_rows(group, expected):
    if group == "pilot":
        paths = [p for p in PILOT.glob("*.png") if label(p) in expected]
    else:
        paths = list(LAND.glob("*.png"))
        assert len(paths) == 45
        paths.extend(KIT / name for name in LAND_SUPPLEMENT)
        assert len({label(p) for p in paths}) == 51 and all(p.is_file() for p in paths)
        paths = [p for p in paths if (int(label(p)[1:3]) <= 17) == (group == "early")]
    assert len(paths) == GROUPS[group][2]
    return [(label(p), p) for p in sorted(paths, key=lambda p: label(p).casefold())]


def render(group, data):
    stub, title, count = GROUPS[group]
    rows = group_rows(group, data)
    assert set(data) == {s for s, _ in rows}, (set(data), {s for s, _ in rows})
    hpic = 190 if group != "pilot" else 248
    y0, step = 260, hpic + 149
    height = y0 + math.ceil(count / COLS) * step + 18
    assert 1600 <= W <= 1700 and height <= 3329
    im = Image.new("RGB", (W, height), "#141820")
    d = ImageDraw.Draw(im)
    tall, med, body, bold = font(36, True), font(23, True), font(20), font(20, True)

    def draw(x, y, line, f, fill, width, bottom):
        l, t, r, b = d.textbbox((x, y), line, font=f, anchor="lt")
        assert x-2 <= l <= r <= x + width and y <= t <= b <= bottom, (line, (l,t,r,b), width, bottom)
        d.text((x, y), line, font=f, fill=fill, anchor="lt")

    dark, ink = "#1f2631", "#f1f4f9"
    draw(PAD, 21, "Dusk Knight - Round 7 interface kit: " + title, tall, ink, W-2*PAD, 58)
    for j, line in enumerate(HEAD):
        y = 61+21*j
        draw(PAD, y, line, body, ink, W-2*PAD, y+21)
    for j, (word, gloss) in enumerate(LEGEND):
        y = 128+20*j
        draw(PAD, y, word, bold, COLORS[word], 255, y+20)
        draw(PAD+270, y, gloss, body, ink, W-2*PAD-270, y+20)
    counts = Counter(v[0] for v in data.values())
    assert set(counts) <= set(COLORS) and sum(counts.values()) == count
    assert set(counts) <= {w for w, _ in LEGEND}, counts
    draw(PAD, 233, "  |  ".join(f"{counts[k]} {k.lower()}" for k, _ in LEGEND), body, ink, W-2*PAD, 256)
    for i, (tile, path) in enumerate(rows):
        word, caption, _ = data[tile]
        x, y = PAD + (i % COLS)*(CW+GAP), y0 + (i // COLS)*step
        d.rounded_rectangle((x, y, x+CW, y+step-11), radius=9, fill=dark)
        draw(x+10, y+8, tile, med, ink, CW-20, y+35)
        pic_y = y+37
        with Image.open(path) as src:
            assert src.format == "PNG"
            p = src.convert("RGBA")
            if tile == "K30B Take 2":
                assert p.getchannel("A").getextrema()[0] < 255 and "clear background" in caption.lower()
        p.thumbnail((CW-20, hpic), Image.Resampling.LANCZOS)
        im.paste(p, (x+(CW-p.width)//2, pic_y+(hpic-p.height)//2), p)
        a = pic_y+hpic+7
        draw(x+10, a, word, bold, COLORS[word], CW-20, a+23)
        lines = caption.split("|")
        assert 1 <= len(lines) <= 3 and all(lines)
        for j, line in enumerate(lines):
            draw(x+10, a+26+j*21, line, body, ink, CW-20, y+step-12)
    path = OUT / f"Rouge lite Game - Round 7 Kit {stub} With Verdicts Sheet{REV} Nov 30 - {W}x{height}.jpg"
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=90, subsampling=0)
    with path.open("xb") as f:
        f.write(buf.getvalue())
    with Image.open(path) as check:
        check.load()
        assert check.size == (W, height)
    print(path, dict(counts))


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument("groups", nargs="+", choices=GROUPS)
    cli.add_argument("--rev", type=int, default=0, help="revision number written into the file name")
    args = cli.parse_args()
    global REV
    REV = f" Revision {args.rev}" if args.rev else ""
    with (HERE / "VERDICTS.tsv").open(newline="") as f:
        rows = list(csv.DictReader(f, delimiter="\t"))
    assert len(rows) == len({(r["sheet"], r["tile"]) for r in rows})
    for group in args.groups:
        render(group, {r["tile"]: (r["verdict"], r["caption (lines separated by |)"], r["evidence"])
                       for r in rows if r["sheet"] == group})


if __name__ == "__main__":
    main()
