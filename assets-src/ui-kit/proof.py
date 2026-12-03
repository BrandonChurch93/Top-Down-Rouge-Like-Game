#!/usr/bin/env python3
"""The proof of the interface kit's slices: each part as it ships beside its source in the kit, at 100%.

    python3 assets-src/ui-kit/proof.py        (after `node pipeline/art/ui_kit.mjs`)

Left of each pair: the kit's own file (references/kit/parts/..., the `source` of assets-src/ui-kit/kit.json;
where that folder is not checked out, the byte copy under original/). Right: the file that ships
(public/assets/ui/kit/...), with the register's slice drawn over it: the four lines of a frame, the two caps
of a plate, nothing on a piece. Under each pair: the name, how it is laid, the numbers of the register, the
record's status, and how many pixels differ between the two (MEASURED here, every channel).
Nothing is scaled. The sheets are written to assets-src/ui-kit/proof/, named by what they hold and their size.
Needs Pillow. Reads no clock and no random number.
"""
import glob, json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'assets-src/ui-kit')
OUT = os.path.join(ROOT, 'public/assets/ui')
PROOF = os.path.join(SRC, 'proof')
GROUND = (58, 60, 66, 255)        # the sheet's ground: a mid grey on which the dark iron and the pale parchment both read
PAPER = (24, 25, 28, 255)
INK = (236, 232, 220, 255)
FAINT = (160, 160, 150, 255)
LINE = (64, 255, 160, 255)        # the slice lines: a green no part of the kit holds
GAP, PADDING, WIDE, TALL = 24, 28, 4300, 2500

kit = json.load(open(os.path.join(SRC, 'kit.json')))
register = json.load(open(os.path.join(OUT, 'kit/register.json')))
face = os.path.join(SRC, kit['fonts']['display']['file'])
font = ImageFont.truetype(face, 22)
small = ImageFont.truetype(face, 18)
title = ImageFont.truetype(face, 34)


def cell(name, row):
    """One pair with its words: an image."""
    rec = kit['rows'][name]
    source = os.path.join(ROOT, rec['source'])
    where = rec['source'] if os.path.exists(source) else f"assets-src/ui-kit/{rec['original']} (the byte copy)"
    a = Image.open(source if os.path.exists(source) else os.path.join(SRC, rec['original'])).convert('RGBA')
    b = Image.open(os.path.join(OUT, row['file'])).convert('RGBA')
    if a.size != b.size: differ = 'sizes differ'
    else:
        raw = ImageChops.difference(a, b).tobytes()
        differ = sum(1 for i in range(0, len(raw), 4) if raw[i:i + 4] != b'\x00\x00\x00\x00')
    w, h = b.size
    over = b.copy()
    d = ImageDraw.Draw(over)
    how = row['kind'] + (f" ({row['kit_kind']})" if 'kit_kind' in row else '')
    if row['kind'] == 'frame':
        s = row['slice']
        for x in (s['left'], w - s['right']): d.line([(x, 0), (x, h)], fill=LINE, width=1)
        for y in (s['top'], h - s['bottom']): d.line([(0, y), (w, y)], fill=LINE, width=1)
        how += f": slice left {s['left']}, top {s['top']}, right {s['right']}, bottom {s['bottom']} px; slice_pt {row['slice_pt']}"
        if 'floor' in row: how += f"; floor {row['floor']}"
    elif row['kind'] == 'plate':
        l, r = row['caps']
        for x in (l, w - r): d.line([(x, 0), (x, h)], fill=LINE, width=1)
        how += f": caps left {l}, right {r} px"
    words = [name, f"{w} x {h} px; {how}", f"status in the record: {row.get('status', 'none')}" + (f" ({rec['fault'].split('. ')[0].split('; ')[0][:150]})" if 'fault' in rec else ''), f"pixels that differ from the source: {differ}", where]
    probe = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
    lines = []
    for i, t in enumerate(words):
        f = font if i == 0 else small
        # wrap to the pair's width (at least 520 px)
        limit = max(2 * w + GAP, 520)
        cur = ''
        for word in t.split(' '):
            if probe.textlength((cur + ' ' + word).strip(), font=f) > limit and cur:
                lines.append((cur, f, i)); cur = word
            else: cur = (cur + ' ' + word).strip()
        lines.append((cur, f, i))
    text_h = sum(28 if f is font else 23 for _, f, _ in lines) + 8
    cw = max(2 * w + GAP, 520)
    im = Image.new('RGBA', (cw, h + text_h), PAPER)
    for k, pic in enumerate((a, over)):
        tile = Image.new('RGBA', pic.size, GROUND)
        tile.alpha_composite(pic)
        im.paste(tile, (k * (w + GAP), 0))
    d = ImageDraw.Draw(im)
    y = h + 6
    for t, f, i in lines:
        d.text((0, y), t, font=f, fill=INK if i < 4 else FAINT)
        y += 28 if f is font else 23
    return im


def sheets(cells, what):
    """Flow the cells into sheets no wider than WIDE and about TALL high."""
    out, rows, row, x = [], [], [], 0
    for c in cells:
        if row and x + c.width > WIDE - 2 * PADDING:
            rows.append(row); row, x = [], 0
        row.append(c); x += c.width + 2 * GAP
    if row: rows.append(row)
    page, height = [], 0
    pages = []
    for r in rows:
        rh = max(c.height for c in r)
        if page and height + rh > TALL:
            pages.append(page); page, height = [], 0
        page.append(r); height += rh + GAP
    if page: pages.append(page)
    for n, page in enumerate(pages):
        width = max(sum(c.width for c in r) + 2 * GAP * (len(r) - 1) for r in page) + 2 * PADDING
        head = 34 + 23 + 30
        height = head + sum(max(c.height for c in r) + GAP for r in page) + PADDING
        im = Image.new('RGBA', (width, height), PAPER)
        d = ImageDraw.Draw(im)
        label = what + (f', sheet {n + 1} of {len(pages)}' if len(pages) > 1 else '')
        d.text((PADDING, 14), f'Dusk Knight, the interface kit sliced: {label}', font=title, fill=INK)
        d.text((PADDING, 58), 'Each pair at 100%: left the source in the kit, right the file that ships with the slice of the register drawn in green.', font=small, fill=FAINT)
        y = head
        for r in page:
            x = PADDING
            for c in r:
                im.paste(c, (x, y)); x += c.width + 2 * GAP
            y += max(c.height for c in r) + GAP
        out.append((label, im))
    return out


def main():
    for old in glob.glob(os.path.join(PROOF, 'Dusk Knight - kit sliced, *.png')): os.remove(old)
    seen, groups = set(), {'frames': [], 'plates': [], 'pieces': [], 'floors': []}
    for name, row in register['parts'].items():
        if row['file'] in seen: continue           # a row of states or a copy in another ink shows its picture once
        base = os.path.splitext(os.path.basename(row['file']))[0]
        seen.add(row['file'])
        key = 'floors' if row.get('kit_kind') == 'floor' else row['kind'] + 's'
        groups[key].append((base, register['parts'][base]))
    made = []
    for what, items in groups.items():
        cells = [cell(n, r) for n, r in sorted(items, key=lambda t: (-t[1]['size'][1] if what == 'pieces' else 0, t[0]))]
        for label, im in sheets(cells, what):
            path = os.path.join(PROOF, f'Dusk Knight - kit sliced, {label} - {im.width}x{im.height}.png')
            im.convert('RGB').save(path, optimize=True)
            made.append(path)
            print(os.path.relpath(path, ROOT), os.path.getsize(path))
    print(len(seen), 'pictures on', len(made), 'sheets')


if __name__ == '__main__':
    sys.exit(main())
