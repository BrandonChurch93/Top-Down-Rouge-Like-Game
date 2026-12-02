#!/usr/bin/env python3
"""Makes contact-sheet-<n>.jpg from APPROVED.tsv. Pictures are read through a
pipe from the repo at 5cf695e2 and held in memory only."""
import csv, io, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
REPO, REV = "/tmp/dk_integrate", "5cf695e2"
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
rows = list(csv.DictReader(open(os.path.join(HERE, "APPROVED.tsv"), encoding="utf-8"), delimiter="\t",
                           quoting=csv.QUOTE_NONE))


def grp(k):
    if k.startswith(("KN", "MO")): return "Knight and mounts"
    if k.startswith("EN"): return "Enemies"
    if k.startswith("LA"): return "Lands"
    if k.startswith("SC"): return "Finished game views"
    if k.startswith("CO"): return "Armour looks and dyes"
    if k.startswith("FX"): return "Effects and danger marks"
    if k.startswith("MU"): return "Mutations"
    if k.startswith(("UI9", "UI17")): return "Icon and interface kit"
    if k.startswith("UI"): return "Screens"
    raise SystemExit(k)


PAGES = [
    ("1", ["Knight and mounts", "Armour looks and dyes"], 4),
    ("2", ["Enemies"], 4),
    ("3", ["Lands", "Finished game views"], 4),
    ("4", ["Effects and danger marks"], 6),
    ("5", ["Mutations"], 6),
    ("6", ["Screens", "Icon and interface kit"], 5),
]
TOTAL_W = 1800
PAD = 10
seen = set()
for page, groups, cols in PAGES:
    cw = (TOTAL_W - PAD * (cols + 1)) // cols
    fk = ImageFont.truetype(FB, 20 if cols <= 5 else 17)
    fw = ImageFont.truetype(FR, 13 if cols <= 5 else 12)
    fh = ImageFont.truetype(FB, 28)
    cells = []  # ("head", text) or ("row", [(row, thumb)])
    for g in groups:
        items = [r for r in rows if grp(r["key"]) == g]
        cells.append(("head", f"{g} ({len(items)})"))
        line = []
        for r in items:
            data = subprocess.run(["git", "-C", REPO, "show", f"{REV}:{r['source_path']}"], check=True,
                                  stdout=subprocess.PIPE).stdout
            im = Image.open(io.BytesIO(data))
            if im.mode in ("RGBA", "LA", "P"):
                im = im.convert("RGBA")
                bg = Image.new("RGBA", im.size, (112, 110, 104, 255))
                bg.alpha_composite(im)
                im = bg
            im = im.convert("RGB")
            th = int(round(cw * im.height / im.width))
            maxh = int(cw * 0.78)
            if th > maxh:
                tw = int(round(maxh * im.width / im.height)); th = maxh
            else:
                tw = cw
            im = im.resize((tw, th), Image.LANCZOS)
            line.append((r, im)); seen.add(r["key"])
            if len(line) == cols:
                cells.append(("row", line)); line = []
        if line:
            cells.append(("row", line))
    LABEL_H = 60
    height = PAD
    for kind, v in cells:
        height += 48 if kind == "head" else max(im.height for _, im in v) + LABEL_H + PAD
    sheet = Image.new("RGB", (TOTAL_W, height + 30), (245, 244, 240))
    d = ImageDraw.Draw(sheet)
    y = PAD
    for kind, v in cells:
        if kind == "head":
            d.text((PAD, y + 8), v, fill=(20, 20, 20), font=fh); y += 48; continue
        rh = max(im.height for _, im in v)
        for i, (r, im) in enumerate(v):
            x = PAD + i * (cw + PAD)
            d.rectangle([x, y, x + cw - 1, y + rh - 1], fill=(112, 110, 104))
            sheet.paste(im, (x + (cw - im.width) // 2, y + (rh - im.height) // 2))
            d.text((x + 2, y + rh + 2), r["key"], fill=(0, 0, 0), font=fk)
            words, lines, cur = r["what"].split(" "), [], ""
            for w_ in words:
                t = (cur + " " + w_).strip()
                if d.textlength(t, font=fw) > cw - 4 and cur:
                    lines.append(cur); cur = w_
                else:
                    cur = t
            lines.append(cur)
            assert len(lines) <= 2, r["what"]
            for li, t in enumerate(lines):
                d.text((x + 2, y + rh + 25 + li * 15), t, fill=(60, 60, 60), font=fw)
        y += rh + LABEL_H + PAD
    d.text((PAD, y + 4), f"Dusk Knight, approved reference pictures, contact sheet {page} of {len(PAGES)}. "
           f"Thumbnails made from the clean files at 5cf695e2. The key is under each picture.",
           fill=(60, 60, 60), font=fw)
    out = os.path.join(HERE, f"contact-sheet-{page}.jpg")
    q = 82
    while True:
        sheet.save(out, "JPEG", quality=q, optimize=True)
        if os.path.getsize(out) < 2_900_000 or q <= 50:
            break
        q -= 6
    print(os.path.basename(out), sheet.size, os.path.getsize(out), "quality", q)
missing = [r["key"] for r in rows if r["key"] not in seen]
print("pictures on the sheets:", len(seen), "of", len(rows), "missing:", missing)
